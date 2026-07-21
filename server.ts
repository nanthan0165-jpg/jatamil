import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

// NEW CODE (Safe for both Dev & Render Build)
import { fileURLToPath } from "url";

const __filename = typeof import.meta !== 'undefined' && import.meta.url 
  ? fileURLToPath(import.meta.url) 
  : (typeof __filename !== 'undefined' ? __filename : '');

const __dirname = __filename ? path.dirname(__filename) : process.cwd();

interface UserReply {
  user: string;
  avatar: string;
  text: string;
  timestamp: string;
  email?: string;
  role?: "creator" | "moderator" | "student";
}

interface ServerComment {
  id: string;
  user: string;
  avatar: string;
  text: string;
  reply?: string; // traditional teacher reply
  replies: UserReply[];
  timestamp: string;
  email?: string;
  role?: "creator" | "moderator" | "student";
  category?: string;      // Community Category (e.g., General, Question, Help, Feedback)
  likes?: number;         // Upvotes count
  likedBy?: string[];     // Array of user emails who liked this comment
  pinned?: boolean;       // Stuck to top of discussions
}

interface ServerUser {
  id: string;
  email: string;
  name: string;
  avatar: string;
  passwordHash: string;
  jlptLevel: string;
  xp: number;
  streak: number;
  learnedWords: string[];
  completedLessons: string[];
  savedLessons: string[];
}

interface ServerModerator {
  id: string;
  email: string;
  name: string;
  avatar: string;
  passcode: string;
  authorities: {
    clearGrammar: boolean;
    clearVocab: boolean;
    viewStats: boolean;
    deleteComments: boolean;
  };
  addedAt: string;
}

const DB_FILE = path.join(process.cwd(), "src", "data", "comments_db.json");
const USERS_DB_FILE = path.join(process.cwd(), "src", "data", "users_db.json");
const MODERATORS_DB_FILE = path.join(process.cwd(), "src", "data", "moderators_db.json");

// Active Creator OTP cache
let creatorOtpStore: { otp: string; expiresAt: number } | null = null;

// Ensure comments db exists
function ensureDbExists() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({}, null, 2), "utf-8");
  }
}

// Ensure users db exists
function ensureUsersDbExists() {
  const dir = path.dirname(USERS_DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(USERS_DB_FILE)) {
    fs.writeFileSync(USERS_DB_FILE, JSON.stringify({}, null, 2), "utf-8");
  }
}

// Ensure moderators db exists
function ensureModeratorsDbExists() {
  const dir = path.dirname(MODERATORS_DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(MODERATORS_DB_FILE)) {
    fs.writeFileSync(MODERATORS_DB_FILE, JSON.stringify({}, null, 2), "utf-8");
  }
}

// Read database
function readDb(): Record<string, ServerComment[]> {
  try {
    ensureDbExists();
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database:", err);
    return {};
  }
}

// Write database
function writeDb(data: Record<string, ServerComment[]>) {
  try {
    ensureDbExists();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing database:", err);
  }
}

// Read users database
function readUsersDb(): Record<string, ServerUser> {
  try {
    ensureUsersDbExists();
    const data = fs.readFileSync(USERS_DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading users database:", err);
    return {};
  }
}

// Write users database
function writeUsersDb(data: Record<string, ServerUser>) {
  try {
    ensureUsersDbExists();
    fs.writeFileSync(USERS_DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing users database:", err);
  }
}

// Read moderators database
function readModeratorsDb(): Record<string, ServerModerator> {
  try {
    ensureModeratorsDbExists();
    const data = fs.readFileSync(MODERATORS_DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading moderators database:", err);
    return {};
  }
}

// Write moderators database
function writeModeratorsDb(data: Record<string, ServerModerator>) {
  try {
    ensureModeratorsDbExists();
    fs.writeFileSync(MODERATORS_DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing moderators database:", err);
  }
}

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || "3000", 10);

  app.use(express.json());

  // API: User Registration
  app.post("/api/auth/register", (req, res) => {
    const { email, password, name, avatar, jlptLevel } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: "Email, password, and name are required." });
    }

    const emailNorm = email.trim().toLowerCase();
    const users = readUsersDb();

    if (users[emailNorm]) {
      return res.status(400).json({ error: "இந்த மின்னஞ்சல் முகவரியில் ஏற்கனவே ஒரு கணக்கு உள்ளது. (An account with this email already exists.)" });
    }

    const newUser: ServerUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      email: emailNorm,
      name: name.trim(),
      avatar: avatar || "🦊",
      passwordHash: hashPassword(password),
      jlptLevel: jlptLevel || "N5",
      xp: 0,
      streak: 1,
      learnedWords: [],
      completedLessons: [],
      savedLessons: []
    };

    users[emailNorm] = newUser;
    writeUsersDb(users);

    // Return user profile without password hash
    const { passwordHash, ...userResponse } = newUser;
    res.json({ success: true, user: userResponse });
  });

  // API: User Login
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const emailNorm = email.trim().toLowerCase();
    const users = readUsersDb();
    const user = users[emailNorm];

    if (!user || user.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ error: "தவறான மின்னஞ்சல் அல்லது கடவுச்சொல். (Invalid email or password.)" });
    }

    const { passwordHash, ...userResponse } = user;
    res.json({ success: true, user: userResponse });
  });

  // API: Sync Progress
  app.post("/api/auth/sync", (req, res) => {
    const { email, xp, streak, learnedWords, completedLessons, savedLessons, name, avatar, jlptLevel } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required to sync progress." });
    }

    const emailNorm = email.trim().toLowerCase();
    const users = readUsersDb();
    const user = users[emailNorm];

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    // Update fields
    if (xp !== undefined) user.xp = Number(xp);
    if (streak !== undefined) user.streak = Number(streak);
    if (learnedWords !== undefined) user.learnedWords = learnedWords;
    if (completedLessons !== undefined) user.completedLessons = completedLessons;
    if (savedLessons !== undefined) user.savedLessons = savedLessons;
    if (name !== undefined) user.name = name;
    if (avatar !== undefined) user.avatar = avatar;
    if (jlptLevel !== undefined) user.jlptLevel = jlptLevel;

    users[emailNorm] = user;
    writeUsersDb(users);

    const { passwordHash, ...userResponse } = user;
    res.json({ success: true, user: userResponse });
  });

  // API: Get Comments
  app.get("/api/comments/:lessonId", (req, res) => {
    const { lessonId } = req.params;
    const db = readDb();
    
    // If not exists, return empty array (client can merge or use fallback)
    const comments = db[lessonId] || [];
    res.json({ comments });
  });

  // API: Add Comment (with Creator/Moderator tag resolution)
  app.post("/api/comments/:lessonId", (req, res) => {
    const { lessonId } = req.params;
    const { user, avatar, text, email, category } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Comment text is required" });
    }

    const emailNorm = email ? email.trim().toLowerCase() : "";
    let role: "creator" | "moderator" | "student" = "student";
    if (emailNorm === "nanthan0165@gmail.com") {
      role = "creator";
    } else {
      const mods = readModeratorsDb();
      if (mods[emailNorm]) {
        role = "moderator";
      }
    }

    const db = readDb();
    const comments = db[lessonId] || [];

    const newComment: ServerComment = {
      id: `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user: user || (role === "creator" ? "உருவாக்குபவர் (Creator)" : role === "moderator" ? "ஆசிரியர் (Teacher)" : "மாணவர் (Student)"),
      avatar: avatar || (role === "creator" ? "👑" : role === "moderator" ? "🛡️" : "👤"),
      text: text.trim(),
      reply: role === "student" ? "நன்றாகக் கேட்டீர்கள்! எங்களின் ஆசிரியர் குழுவினர் உங்கள் கேள்விக்கான விளக்கத்தை விரைவில் Tamil-ல் தருவர். தொடர்ந்து படியுங்கள்! (Great question! Our teacher team will explain this to you soon in Tamil. Keep learning!)" : undefined,
      replies: [],
      timestamp: new Date().toISOString(),
      email: email || undefined,
      role,
      category: category || "பொதுவான உரையாடல் (General)",
      likes: 0,
      likedBy: [],
      pinned: false
    };

    comments.unshift(newComment); // Add to beginning of list
    db[lessonId] = comments;
    writeDb(db);

    res.json({ success: true, comment: newComment });
  });

  // API: Add Reply to a Comment (with Creator/Moderator tag resolution)
  app.post("/api/comments/:lessonId/:commentId/reply", (req, res) => {
    const { lessonId, commentId } = req.params;
    const { user, avatar, text, email } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Reply text is required" });
    }

    const emailNorm = email ? email.trim().toLowerCase() : "";
    let role: "creator" | "moderator" | "student" = "student";
    let isAuthorized = true; // students can reply to comments too, but let's check moderator authority if desired!
    if (emailNorm === "nanthan0165@gmail.com") {
      role = "creator";
    } else {
      const mods = readModeratorsDb();
      const mod = mods[emailNorm];
      if (mod) {
        role = "moderator";
        // Check if moderator has clearGrammar or clearVocab authorities
        if (!mod.authorities.clearGrammar && !mod.authorities.clearVocab) {
          isAuthorized = false;
        }
      }
    }

    if (!isAuthorized) {
      return res.status(403).json({ error: "மன்னிக்கவும்! உங்களுக்கு சந்தேகங்களை தீர்க்கும் அதிகாரம் வழங்கப்படவில்லை. (You do not have moderator authority to reply/clear doubts.)" });
    }

    const db = readDb();
    const comments = db[lessonId] || [];
    const comment = comments.find(c => c.id === commentId);

    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const newReply: UserReply = {
      user: user || (role === "creator" ? "உருவாக்குபவர் (Creator)" : role === "moderator" ? "ஆசிரியர் (Teacher)" : "மாணவர் (Student)"),
      avatar: avatar || (role === "creator" ? "👑" : role === "moderator" ? "🛡️" : "👤"),
      text: text.trim(),
      timestamp: new Date().toISOString(),
      email: email || undefined,
      role
    };

    if (!comment.replies) {
      comment.replies = [];
    }

    comment.replies.push(newReply);
    db[lessonId] = comments;
    writeDb(db);

    res.json({ success: true, reply: newReply });
  });

  // API: Delete Comment (for Creator or authorized Moderators)
  app.post("/api/comments/:lessonId/:commentId/delete", (req, res) => {
    const { lessonId, commentId } = req.params;
    const { email } = req.body;
    const emailNorm = email ? email.trim().toLowerCase() : "";

    let hasAuthority = false;
    if (emailNorm === "nanthan0165@gmail.com") {
      hasAuthority = true;
    } else {
      const mods = readModeratorsDb();
      const mod = mods[emailNorm];
      if (mod && mod.authorities.deleteComments) {
        hasAuthority = true;
      }
    }

    if (!hasAuthority) {
      return res.status(403).json({ error: "மன்னிக்கவும்! உங்களுக்கு கருத்துக்களை நீக்கும் அதிகாரம் இல்லை. (No authority to delete comments.)" });
    }

    const db = readDb();
    let comments = db[lessonId] || [];
    comments = comments.filter(c => c.id !== commentId);
    db[lessonId] = comments;
    writeDb(db);

    res.json({ success: true, message: "Comment deleted successfully." });
  });

  // API: Like / Unlike Comment
  app.post("/api/comments/:lessonId/:commentId/like", (req, res) => {
    const { lessonId, commentId } = req.params;
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: "மின்னஞ்சல் தேவை (User email is required to like)" });
    }

    const db = readDb();
    const comments = db[lessonId] || [];
    const comment = comments.find(c => c.id === commentId);

    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    if (!comment.likedBy) {
      comment.likedBy = [];
    }

    const userEmail = email.trim().toLowerCase();
    const index = comment.likedBy.indexOf(userEmail);

    if (index === -1) {
      comment.likedBy.push(userEmail);
      comment.likes = (comment.likes || 0) + 1;
    } else {
      comment.likedBy.splice(index, 1);
      comment.likes = Math.max(0, (comment.likes || 1) - 1);
    }

    db[lessonId] = comments;
    writeDb(db);

    res.json({ success: true, likes: comment.likes, likedBy: comment.likedBy });
  });

  // API: Pin / Unpin Comment
  app.post("/api/comments/:lessonId/:commentId/pin", (req, res) => {
    const { lessonId, commentId } = req.params;
    const { email } = req.body;
    const emailNorm = email ? email.trim().toLowerCase() : "";

    let hasAuthority = false;
    if (emailNorm === "nanthan0165@gmail.com") {
      hasAuthority = true;
    } else {
      const mods = readModeratorsDb();
      const mod = mods[emailNorm];
      if (mod && mod.authorities.deleteComments) {
        hasAuthority = true;
      }
    }

    if (!hasAuthority) {
      return res.status(403).json({ error: "அதிகாரிகளுக்கு மட்டுமே கருத்துக்களை முதன்மைப்படுத்த அனுமதி உண்டு. (Only authority users can pin comments.)" });
    }

    const db = readDb();
    const comments = db[lessonId] || [];
    const comment = comments.find(c => c.id === commentId);

    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    // Toggle pin on target comment
    comment.pinned = !comment.pinned;

    db[lessonId] = comments;
    writeDb(db);

    res.json({ success: true, pinned: comment.pinned });
  });

  // API: Creator Login - Step 1: Request OTP
  app.post("/api/auth/creator-request-otp", (req, res) => {
    const { email } = req.body;
    if (!email || email.trim().toLowerCase() !== "nanthan0165@gmail.com") {
      return res.status(403).json({ error: "மின்னஞ்சல் தவறானது! Creator பகுதிக்கு குறிப்பிட்ட மின்னஞ்சல் மட்டுமே நுழைய முடியும். (Invalid Email! Only the designated Creator email can log in here.)" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    creatorOtpStore = {
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000 // 10 minutes
    };

    console.log(`[CREATOR LOGIN] Generated OTP for nanthan0165@gmail.com: ${otp}`);
    res.json({ 
      success: true, 
      otp, // We return OTP in development so user can test instantly without a real email transport!
      message: "மின்னஞ்சல் OTP வெற்றிகரமாக உருவாக்கப்பட்டது! (OTP has been generated successfully!)" 
    });
  });

  // API: Creator Login - Step 2: Verify OTP
  app.post("/api/auth/creator-verify-otp", (req, res) => {
    const { email, otp } = req.body;
    if (!email || email.trim().toLowerCase() !== "nanthan0165@gmail.com") {
      return res.status(400).json({ error: "Invalid email." });
    }

    if (!creatorOtpStore || creatorOtpStore.otp !== otp || Date.now() > creatorOtpStore.expiresAt) {
      return res.status(400).json({ error: "தவறான அல்லது காலாவதியான OTP குறியீடு. (Invalid or expired OTP code.)" });
    }

    creatorOtpStore = null; // Clear OTP on success
    res.json({
      success: true,
      user: {
        id: "creator_nanthan",
        email: "nanthan0165@gmail.com",
        name: "உருவாக்குபவர் (Creator)",
        role: "creator",
        avatar: "👑"
      }
    });
  });

  // API: Moderator Login
  app.post("/api/auth/moderator-login", (req, res) => {
    const { email, passcode } = req.body;
    if (!email || !passcode) {
      return res.status(400).json({ error: "மின்னஞ்சல் மற்றும் கடவுச்சொல் தேவை. (Email and passcode are required.)" });
    }

    const emailNorm = email.trim().toLowerCase();
    const moderators = readModeratorsDb();
    const moderator = moderators[emailNorm];

    if (!moderator || moderator.passcode !== passcode.trim()) {
      return res.status(401).json({ error: "தவறான மின்னஞ்சல் அல்லது கடவுச்சொல். (Invalid moderator email or passcode.)" });
    }

    res.json({
      success: true,
      user: {
        id: moderator.id,
        email: moderator.email,
        name: moderator.name,
        role: "moderator",
        avatar: moderator.avatar || "🛡️",
        authorities: moderator.authorities
      }
    });
  });

  // API: Get All Moderators (for Creator)
  app.get("/api/moderators", (req, res) => {
    const moderators = readModeratorsDb();
    res.json({ success: true, moderators: Object.values(moderators) });
  });

  // API: Add or Update Moderator (for Creator)
  app.post("/api/moderators", (req, res) => {
    const { email, name, passcode, authorities, avatar } = req.body;
    if (!email || !name || !passcode) {
      return res.status(400).json({ error: "Email, name, and passcode are required." });
    }

    const emailNorm = email.trim().toLowerCase();
    const moderators = readModeratorsDb();

    const newModerator: ServerModerator = {
      id: moderators[emailNorm]?.id || `mod_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      email: emailNorm,
      name: name.trim(),
      avatar: avatar || "🛡️",
      passcode: passcode.trim(),
      authorities: authorities || {
        clearGrammar: true,
        clearVocab: true,
        viewStats: true,
        deleteComments: false
      },
      addedAt: moderators[emailNorm]?.addedAt || new Date().toISOString()
    };

    moderators[emailNorm] = newModerator;
    writeModeratorsDb(moderators);

    res.json({ success: true, moderator: newModerator });
  });

  // API: Delete Moderator (for Creator)
  app.delete("/api/moderators/:id", (req, res) => {
    const { id } = req.params;
    const moderators = readModeratorsDb();
    const emailToDelete = Object.keys(moderators).find(email => moderators[email].id === id);

    if (emailToDelete) {
      delete moderators[emailToDelete];
      writeModeratorsDb(moderators);
      res.json({ success: true, message: "Moderator deleted successfully." });
    } else {
      res.status(404).json({ error: "Moderator not found." });
    }
  });

  // API: Platform statistics for Observer Dashboard (Creator)
  app.get("/api/platform-stats", (req, res) => {
    const users = Object.keys(readUsersDb()).length;
    const moderators = Object.keys(readModeratorsDb()).length;
    const db = readDb();
    let commentsCount = 0;
    let repliesCount = 0;
    let unansweredCount = 0;

    Object.values(db).forEach(list => {
      commentsCount += list.length;
      list.forEach(c => {
        const hasReplies = (c.replies && c.replies.length > 0) || !!c.reply;
        if (!hasReplies) unansweredCount++;
        if (c.replies) repliesCount += c.replies.length;
      });
    });

    res.json({
      success: true,
      stats: {
        totalUsers: users,
        totalModerators: moderators,
        totalComments: commentsCount,
        totalReplies: repliesCount,
        unansweredComments: unansweredCount
      }
    });
  });

  // API: All Recent Comments across all lessons (for Creator & Moderators to answer)
  app.get("/api/all-comments", (req, res) => {
    const db = readDb();
    const allList: Array<{ lessonId: string; comment: ServerComment }> = [];

    Object.entries(db).forEach(([lessonId, list]) => {
      list.forEach(comment => {
        allList.push({ lessonId, comment });
      });
    });

    // Sort by timestamp descending
    allList.sort((a, b) => new Date(b.comment.timestamp).getTime() - new Date(a.comment.timestamp).getTime());

    res.json({ success: true, comments: allList });
  });

  // API: Health and Environment Status (prevent crashes and show warning on UI)
  app.get("/api/health-status", (req, res) => {
    try {
      const missingKeys: string[] = [];
      const requiredKeys = ["GEMINI_API_KEY", "APP_URL"];
      
      requiredKeys.forEach(key => {
        if (!process.env[key]) {
          missingKeys.push(key);
        }
      });

      res.json({
        success: true,
        status: "healthy",
        environment: {
          nodeEnv: process.env.NODE_ENV || "development",
          missingRequiredVariables: missingKeys,
          isConfigured: missingKeys.length === 0
        }
      });
    } catch (err) {
      console.error("Health check error:", err);
      res.status(500).json({ success: false, error: "அகக் கட்டுப்பாடு சோதனையில் தோல்வி. (Failed to check health status.)" });
    }
  });

  // Serve icon.svg for favicon.ico requests with 404 fallback instead of 500
  app.get("/favicon.ico", (req, res) => {
    try {
      const pathsToTry = [
        path.join(process.cwd(), "public", "icon.svg"),
        path.join(process.cwd(), "dist", "icon.svg"),
      ];
      
      let foundPath = "";
      for (const p of pathsToTry) {
        if (fs.existsSync(p)) {
          foundPath = p;
          break;
        }
      }

      if (foundPath) {
        res.setHeader("Content-Type", "image/svg+xml");
        res.sendFile(foundPath, (err) => {
          if (err) {
            console.error("Error sending favicon.ico file:", err);
            if (!res.headersSent) {
              res.status(404).send("Not Found");
            }
          }
        });
      } else {
        res.status(404).send("Not Found");
      }
    } catch (err) {
      console.error("Error in /favicon.ico route:", err);
      if (!res.headersSent) {
        res.status(404).send("Not Found");
      }
    }
  });

  // Vite middleware for development, or static fallback for production
  let isViteReady = false;

  if (process.env.NODE_ENV !== "production") {
    try {
      console.log("Initializing Vite dev server middleware...");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
      isViteReady = true;
      console.log("Vite dev server middleware integrated successfully.");
    } catch (viteError) {
      console.error("Failed to initialize Vite server. Falling back to static files mode:", viteError);
    }
  }

  // Serve static files in production or if Vite failed
  if (!isViteReady) {
    const distPath = path.join(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        // Handle requests for missing static files / assets gracefully by returning 404 instead of catching under wildcard *
        const ext = path.extname(req.path);
        if (ext && ext !== '.html') {
          res.status(404).send('Asset Not Found');
          return;
        }
        if (req.path.startsWith('/assets/')) {
          res.status(404).send('Asset Not Found');
          return;
        }

        try {
          const indexPath = path.join(distPath, 'index.html');
          if (fs.existsSync(indexPath)) {
            res.sendFile(indexPath, (err) => {
              if (err) {
                console.error("Error sending index.html:", err);
                if (!res.headersSent) {
                  res.status(404).send("Index file could not be sent.");
                }
              }
            });
          } else {
            res.status(404).send("index.html not found in build directory.");
          }
        } catch (wildcardError) {
          console.error("Wildcard static route error:", wildcardError);
          if (!res.headersSent) {
            res.status(500).send("Internal server error handling request.");
          }
        }
      });
    } else {
      // Fallback if neither Vite is ready nor dist exists - show friendly warning UI
      app.get('*', (req, res) => {
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.status(503).send(`
          <!DOCTYPE html>
          <html lang="ta">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>இணைப்புப் பிழை | Application Error</title>
            <style>
              body {
                font-family: 'Inter', system-ui, -apple-system, sans-serif;
                background-color: #09090b;
                color: #f4f4f5;
                display: flex;
                align-items: center;
                justify-content: center;
                height: 100vh;
                margin: 0;
                padding: 20px;
                box-sizing: border-box;
              }
              .card {
                background-color: #18181b;
                border: 1px solid #27272a;
                border-radius: 16px;
                padding: 32px;
                max-width: 480px;
                width: 100%;
                text-align: center;
                box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);
              }
              .icon {
                font-size: 48px;
                margin-bottom: 16px;
              }
              h1 {
                font-size: 20px;
                font-weight: 700;
                margin: 0 0 12px 0;
                color: #ffffff;
              }
              p {
                font-size: 14px;
                color: #a1a1aa;
                line-height: 1.6;
                margin: 0 0 24px 0;
              }
              .badge {
                display: inline-block;
                background-color: rgba(239, 68, 68, 0.1);
                border: 1px solid rgba(239, 68, 68, 0.2);
                color: #ef4444;
                font-family: monospace;
                font-size: 11px;
                padding: 6px 12px;
                border-radius: 6px;
                margin-bottom: 20px;
              }
              .btn {
                display: inline-block;
                background-color: #dc2626;
                color: white;
                text-decoration: none;
                font-size: 13px;
                font-weight: 600;
                padding: 10px 20px;
                border-radius: 8px;
                transition: background-color 0.2s;
              }
              .btn:hover {
                background-color: #b91c1c;
              }
            </style>
          </head>
          <body>
            <div class="card">
              <div class="icon">🚧</div>
              <h1>செயலி தற்காலிகமாக கிடைக்கவில்லை</h1>
              <p>The application is temporarily unavailable. The server is running but the web interface assets are missing or building. Please ensure the build command has run successfully.</p>
              <div class="badge">ERROR_CODE: STATIC_ASSETS_MISSING</div>
              <div>
                <a href="/" class="btn">மீண்டும் முயற்சி செய் (Retry)</a>
              </div>
            </div>
          </body>
          </html>
        `);
      });
    }
  }

  // Global Error Handler Middleware to catch any unexpected route errors gracefully
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Global Express Error Caught:", err);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        error: "உள் சேவையக பிழை. (An internal server error occurred.)",
        details: process.env.NODE_ENV !== "production" ? err.message : undefined
      });
    }
  });

  try {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (listenError) {
    console.error("Error starting express server listener:", listenError);
  }
}

// Process-level handlers to prevent unexpected crashes from missing environment variables or API calls
process.on("uncaughtException", (err) => {
  console.error("CRITICAL: Uncaught Exception caught by parent handler:", err);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("CRITICAL: Unhandled Rejection at:", promise, "reason:", reason);
});

startServer().catch(err => {
  console.error("FATAL: Failed to start the server sequence:", err);
});
