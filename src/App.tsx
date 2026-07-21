import React, { useState, useEffect } from "react";
import { 
  Home, BookOpen, Book, Award, Settings, Search, Menu, 
  HelpCircle, User, Flame, TrendingUp, Compass, LogOut, CheckCircle2, Bookmark, X,
  Bell, BellOff, Shield, MessageSquare
} from "lucide-react";
import { LESSONS, Lesson } from "./data/lessons";
import { VOCABULARY } from "./data/vocabulary";
import { KANJI_DATA } from "./data/kanji";
import { GRAMMAR } from "./data/grammar";

// Import custom components
import { LessonPlayer } from "./components/LessonPlayer";
import { Playlist } from "./components/Playlist";
import { QuizStation } from "./components/QuizStation";
import { KanaBoard } from "./components/KanaBoard";
import { KanjiGrid } from "./components/KanjiGrid";
import { GrammarList } from "./components/GrammarList";
import { VocabularyDeck } from "./components/VocabularyDeck";
import { SakuraPetals } from "./components/SakuraPetals";
import { UserProfile } from "./components/UserProfile";
import { JLPTStats } from "./components/JLPTStats";
import { AuthorityPanel } from "./components/AuthorityPanel";
import { ForumPage } from "./components/ForumPage";

const maskEmail = (emailStr?: string) => {
  if (!emailStr) return "";
  const parts = emailStr.split("@");
  if (parts.length !== 2) return emailStr;
  const [local, domain] = parts;
  if (local.length <= 3) return `***@${domain}`;
  return `${local.substring(0, 3)}***@${domain}`;
};

export default function App() {
  // Navigation & Filter States
  const [activePage, setActivePage] = useState<"home" | "kana" | "forums" | "quiz" | "vocab" | "kanji" | "grammar" | "profile" | "authority">("home");
  const [jlptLevel, setJlptLevel] = useState<"N5" | "N4" | "N3" | "N2" | "N1">("N5");
  const [activeLesson, setActiveLesson] = useState<Lesson>(LESSONS[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [theme, setTheme] = useState<"light" | "sakura">("light");
  const [showTopRightMenu, setShowTopRightMenu] = useState(false);

  // User Profile States (Persisted)
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(1);
  const [learnedWords, setLearnedWords] = useState<string[]>([]);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [savedLessons, setSavedLessons] = useState<string[]>([]);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [userName, setUserName] = useState("கற்பவர்");
  const [userAvatar, setUserAvatar] = useState("🦊");

  // User Authentication States
  interface AuthUser {
    id: string;
    email: string;
    name: string;
    avatar: string;
    jlptLevel: string;
    xp: number;
    streak: number;
    learnedWords: string[];
    completedLessons: string[];
    savedLessons: string[];
  }

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSuccessMsg, setAuthSuccessMsg] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Daily Reminder States
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState("18:00");
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "default"
  );

  // Load state from local storage on mount
  useEffect(() => {
    const savedXp = localStorage.getItem("nt_xp");
    const savedStreak = localStorage.getItem("nt_streak");
    const savedLearned = localStorage.getItem("nt_learned");
    const savedCompleted = localStorage.getItem("nt_completed");
    const savedLevel = localStorage.getItem("nt_level");
    const savedName = localStorage.getItem("nt_name");
    const savedAvatar = localStorage.getItem("nt_avatar");
    const savedSaved = localStorage.getItem("nt_saved");
    const savedTheme = localStorage.getItem("nt_theme");
    const savedRemindersEnabled = localStorage.getItem("nt_reminders_enabled");
    const savedReminderTime = localStorage.getItem("nt_reminder_time");

    // Load logged in user
    const savedUser = localStorage.getItem("nt_user");
    if (savedUser) {
      try {
        const parsed: AuthUser = JSON.parse(savedUser);
        setCurrentUser(parsed);
        if (parsed.name) setUserName(parsed.name);
        if (parsed.avatar) setUserAvatar(parsed.avatar);
        if (parsed.xp) setXp(parsed.xp);
        if (parsed.streak) setStreak(parsed.streak);
        if (parsed.learnedWords) setLearnedWords(parsed.learnedWords);
        if (parsed.completedLessons) setCompletedLessons(parsed.completedLessons);
        if (parsed.savedLessons) setSavedLessons(parsed.savedLessons);
        if (parsed.jlptLevel) setJlptLevel(parsed.jlptLevel as any);
      } catch (e) {
        console.error("Error loading user from localStorage:", e);
      }
    } else {
      if (savedXp) setXp(Number(savedXp));
      if (savedStreak) setStreak(Number(savedStreak));
      if (savedName) setUserName(savedName);
      if (savedAvatar) setUserAvatar(savedAvatar);
      try { if (savedLearned) setLearnedWords(JSON.parse(savedLearned)); } catch(e){}
      try { if (savedCompleted) setCompletedLessons(JSON.parse(savedCompleted)); } catch(e){}
      try { if (savedSaved) setSavedLessons(JSON.parse(savedSaved)); } catch(e){}
      if (savedLevel && ["N5", "N4", "N3", "N2", "N1"].includes(savedLevel)) {
        setJlptLevel(savedLevel as any);
      }
    }

    if (savedTheme && ["light", "sakura"].includes(savedTheme)) {
      setTheme(savedTheme as any);
    } else if (savedTheme === "dark") {
      setTheme("light");
    }
    if (savedRemindersEnabled) {
      setRemindersEnabled(savedRemindersEnabled === "true");
    }
    if (savedReminderTime) {
      setReminderTime(savedReminderTime);
    }

    // Set last active/login date to today on fresh opening
    const todayStr = new Date().toLocaleDateString("en-CA");
    localStorage.setItem("nt_last_active_date", todayStr);
  }, []);

  // Background Auto-sync progress to server when logged in and progress updates
  useEffect(() => {
    if (!currentUser) return;

    const delayDebounceFn = setTimeout(() => {
      const payload = {
        email: currentUser.email,
        xp,
        streak,
        learnedWords,
        completedLessons,
        savedLessons,
        name: userName,
        avatar: userAvatar,
        jlptLevel
      };

      fetch("/api/auth/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      .then(res => {
        if (res.ok) return res.json();
      })
      .then(data => {
        if (data && data.success && data.user) {
          localStorage.setItem("nt_user", JSON.stringify(data.user));
          // Update local state references of user to stay synced
          if (JSON.stringify(data.user) !== JSON.stringify(currentUser)) {
            setCurrentUser(data.user);
          }
        }
      })
      .catch(err => console.error("Automatic synchronization failed:", err));
    }, 1000);

    return () => clearTimeout(delayDebounceFn);
  }, [xp, streak, learnedWords, completedLessons, savedLessons, userName, userAvatar, jlptLevel, currentUser?.email]);

  // Sync notification settings to localStorage
  useEffect(() => {
    localStorage.setItem("nt_reminders_enabled", remindersEnabled ? "true" : "false");
  }, [remindersEnabled]);

  useEffect(() => {
    localStorage.setItem("nt_reminder_time", reminderTime);
  }, [reminderTime]);

  // Notification triggers helper
  const triggerNotification = (title: string, body: string) => {
    if (!("Notification" in window)) {
      console.warn("Browser does not support notifications");
      return;
    }
    if (Notification.permission === "granted") {
      try {
        new Notification(title, {
          body,
          icon: "/favicon.ico",
          tag: "study-reminder",
          requireInteraction: true
        });
      } catch (err) {
        console.error("Error creating notification:", err);
      }
    }
  };

  // Notification permission request helper
  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      alert("உங்கள் உலாவி அறிவிப்புகளை ஆதரிக்கவில்லை. (Your browser does not support notifications)");
      return false;
    }
    if (Notification.permission === "granted") {
      return true;
    }
    try {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    } catch (err) {
      console.error("Error requesting permission:", err);
      return false;
    }
  };

  // Toggle reminders
  const handleReminderToggle = async (checked: boolean) => {
    if (checked) {
      const granted = await requestNotificationPermission();
      const currentPermission = typeof window !== "undefined" && "Notification" in window ? Notification.permission : "default";
      setNotificationPermission(currentPermission);

      if (granted) {
        setRemindersEnabled(true);
        triggerNotification(
          "தினசரி நினைவூட்டல் தயார்! 🔔",
          "ஜப்பானிய மொழியைக் கற்றுக்கொள்ளத் தயாராகுங்கள். தினமும் இதே நேரத்தில் உங்களுக்கு நினைவூட்டுவோம்!"
        );
        logActivity("🔔", "தினசரி நினைவூட்டல் இயக்கப்பட்டது");
      } else {
        setRemindersEnabled(false);
        alert("அறிவிப்பு அனுமதி மறுக்கப்பட்டது. உங்கள் உலாவி அமைப்புகளில் அனுமதியை இயக்கவும்.");
      }
    } else {
      setRemindersEnabled(false);
      logActivity("🔕", "தினசரி நினைவூட்டல் முடக்கப்பட்டது");
    }
  };

  // Test Notification manually
  const handleTestNotification = () => {
    if (!("Notification" in window)) {
      alert("உங்கள் உலாவி அறிவிப்புகளை ஆதரிக்கவில்லை.");
      return;
    }
    if (Notification.permission !== "granted") {
      alert("அறிவிப்பு அனுமதி இன்னும் பெறப்படவில்லை. முதலில் நினைவூட்டலை இயக்கவும்.");
      return;
    }
    triggerNotification(
      "சோதனை நினைவூட்டல்! 🌸",
      "இது ஒரு சோதனை அறிவிப்பு. உங்களின் தினசரி நினைவூட்டல்கள் சரியாக வேலை செய்கின்றன!"
    );
  };

  // Background Reminder Checker
  useEffect(() => {
    if (!remindersEnabled) return;

    const checkReminder = () => {
      if (!("Notification" in window) || Notification.permission !== "granted") {
        return;
      }

      const now = new Date();
      const todayStr = now.toLocaleDateString("en-CA"); // "YYYY-MM-DD"
      
      const currentHour = String(now.getHours()).padStart(2, "0");
      const currentMin = String(now.getMinutes()).padStart(2, "0");
      const currentTimeStr = `${currentHour}:${currentMin}`;

      if (currentTimeStr === reminderTime) {
        const lastNotifiedDate = localStorage.getItem("nt_last_notified_date");
        const lastActiveDate = localStorage.getItem("nt_last_active_date");

        if (lastNotifiedDate !== todayStr && lastActiveDate !== todayStr) {
          triggerNotification(
            "ஜப்பானிய மொழி படிப்பு நேரம்! 🌸",
            `இன்றைய பாடங்களை இன்னும் நீங்கள் தொடங்கவில்லை. உங்கள் ${streak} நாள் தொடர்ச்சியைத் தக்கவையுங்கள்!`
          );
          localStorage.setItem("nt_last_notified_date", todayStr);
          logActivity("🔔", "தினசரி படிப்பு நினைவூட்டல் அனுப்பப்பட்டது");
        }
      }
    };

    checkReminder();
    const interval = setInterval(checkReminder, 30000); // Check every 30s

    return () => clearInterval(interval);
  }, [remindersEnabled, reminderTime, streak]);

  // Sync theme with document class and localStorage
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark", "sakura");
    root.classList.add(theme);
    localStorage.setItem("nt_theme", theme);
    try {
      document.cookie = "nt_theme=" + theme + ";path=/;max-age=31536000;SameSite=Lax";
    } catch (e) {}
  }, [theme]);

  // Save states to local storage on update
  useEffect(() => {
    localStorage.setItem("nt_xp", xp.toString());
  }, [xp]);

  useEffect(() => {
    localStorage.setItem("nt_streak", streak.toString());
  }, [streak]);

  useEffect(() => {
    localStorage.setItem("nt_name", userName);
  }, [userName]);

  useEffect(() => {
    localStorage.setItem("nt_avatar", userAvatar);
  }, [userAvatar]);

  useEffect(() => {
    localStorage.setItem("nt_learned", JSON.stringify(learnedWords));
  }, [learnedWords]);

  useEffect(() => {
    localStorage.setItem("nt_completed", JSON.stringify(completedLessons));
  }, [completedLessons]);

  useEffect(() => {
    localStorage.setItem("nt_saved", JSON.stringify(savedLessons));
  }, [savedLessons]);

  useEffect(() => {
    localStorage.setItem("nt_level", jlptLevel);
    try {
      document.cookie = "nt_level=" + jlptLevel + ";path=/;max-age=31536000;SameSite=Lax";
    } catch (e) {}
    // Find the first lesson of this level and set it as active
    const levelLessons = LESSONS.filter(l => l.level === jlptLevel);
    if (levelLessons.length > 0) {
      setActiveLesson(levelLessons[0]);
    }
  }, [jlptLevel]);

  // Log activity helper
  const logActivity = (icon: string, text: string) => {
    const activity = { icon, text, ts: Date.now() };
    const savedLogs = localStorage.getItem("nt_logs");
    let logs = [];
    try {
      logs = savedLogs ? JSON.parse(savedLogs) : [];
    } catch(e) {}
    logs.unshift(activity);
    localStorage.setItem("nt_logs", JSON.stringify(logs.slice(0, 50)));

    // Mark user as active today
    const todayStr = new Date().toLocaleDateString("en-CA");
    localStorage.setItem("nt_last_active_date", todayStr);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccessMsg("");
    if (!authEmail.trim() || !authPassword) {
      setAuthError("மின்னஞ்சல் மற்றும் கடவுச்சொல்லை உள்ளிடவும். (Please enter email and password.)");
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const srvUser = data.user;
        
        // Intelligent progress merging
        const mergedXp = Math.max(xp, srvUser.xp || 0);
        const mergedStreak = Math.max(streak, srvUser.streak || 1);
        const mergedLearned = Array.from(new Set([...learnedWords, ...(srvUser.learnedWords || [])]));
        const mergedCompleted = Array.from(new Set([...completedLessons, ...(srvUser.completedLessons || [])]));
        const mergedSaved = Array.from(new Set([...savedLessons, ...(srvUser.savedLessons || [])]));
        const mergedName = srvUser.name || userName;
        const mergedAvatar = srvUser.avatar || userAvatar;
        const mergedLevel = srvUser.jlptLevel || jlptLevel;

        setXp(mergedXp);
        setStreak(mergedStreak);
        setLearnedWords(mergedLearned);
        setCompletedLessons(mergedCompleted);
        setSavedLessons(mergedSaved);
        setUserName(mergedName);
        setUserAvatar(mergedAvatar);
        setJlptLevel(mergedLevel as any);

        const updatedUser = {
          ...srvUser,
          xp: mergedXp,
          streak: mergedStreak,
          learnedWords: mergedLearned,
          completedLessons: mergedCompleted,
          savedLessons: mergedSaved,
          name: mergedName,
          avatar: mergedAvatar,
          jlptLevel: mergedLevel
        };

        // Instantly save to local storage & state
        setCurrentUser(updatedUser);
        localStorage.setItem("nt_user", JSON.stringify(updatedUser));

        // Sync back the merged state to ensure server is updated
        await fetch("/api/auth/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: updatedUser.email,
            xp: mergedXp,
            streak: mergedStreak,
            learnedWords: mergedLearned,
            completedLessons: mergedCompleted,
            savedLessons: mergedSaved,
            name: mergedName,
            avatar: mergedAvatar,
            jlptLevel: mergedLevel
          })
        });

        setAuthSuccessMsg("வெற்றிகரமாக உள்நுழைந்தீர்கள்! (Successfully logged in!)");
        setAuthEmail("");
        setAuthPassword("");
        logActivity("🔑", "கணக்கில் வெற்றிகரமாக உள்நுழைந்தார்");
      } else {
        setAuthError(data.error || "உள்நுழைவதில் பிழை ஏற்பட்டது. (Failed to sign in.)");
      }
    } catch (err) {
      console.error("Login request error:", err);
      setAuthError("சேவையகத்தை இணைக்க முடியவில்லை. (Could not connect to server.)");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccessMsg("");
    if (!authEmail.trim() || !authPassword || !authName.trim()) {
      setAuthError("அனைத்துத் துறைகளையும் நிரப்பவும். (Please fill in all fields.)");
      return;
    }
    if (authPassword.length < 6) {
      setAuthError("கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும். (Password must be at least 6 characters.)");
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: authEmail,
          password: authPassword,
          name: authName.trim(),
          avatar: userAvatar,
          jlptLevel: jlptLevel
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const srvUser = data.user;

        // Sync local study state to newly created account immediately
        const updatedUser = {
          ...srvUser,
          xp,
          streak,
          learnedWords,
          completedLessons,
          savedLessons,
          name: authName.trim(),
          avatar: userAvatar,
          jlptLevel: jlptLevel
        };

        setCurrentUser(updatedUser);
        localStorage.setItem("nt_user", JSON.stringify(updatedUser));
        setUserName(authName.trim());

        // Sync progress
        await fetch("/api/auth/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: updatedUser.email,
            xp,
            streak,
            learnedWords,
            completedLessons,
            savedLessons,
            name: authName.trim(),
            avatar: userAvatar,
            jlptLevel: jlptLevel
          })
        });

        setAuthSuccessMsg("கணக்கு வெற்றிகரமாக உருவாக்கப்பட்டது! (Account created successfully!)");
        setAuthEmail("");
        setAuthPassword("");
        setAuthName("");
        logActivity("🚀", "புதிய கணக்கு வெற்றிகரமாக உருவாக்கப்பட்டது");
      } else {
        setAuthError(data.error || "கணக்கு உருவாக்குவதில் பிழை. (Failed to create account.)");
      }
    } catch (err) {
      console.error("Register request error:", err);
      setAuthError("சேவையகத்தை இணைக்க முடியவில்லை. (Could not connect to server.)");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    if (confirm("நிச்சயமாக வெளியேற வேண்டுமா? உங்களின் தற்போதைய தகவல்கள் பாதுகாப்பாக இருக்கும். (Are you sure you want to log out?)")) {
      setCurrentUser(null);
      localStorage.removeItem("nt_user");
      setAuthSuccessMsg("");
      setAuthError("");
      logActivity("🚪", "கணக்கிலிருந்து வெளியேறினார்");
    }
  };

  const handleAddXp = (amount: number) => {
    setXp(prev => prev + amount);
  };

  const handleAddToLearned = (word: string) => {
    if (!learnedWords.includes(word)) {
      setLearnedWords(prev => [...prev, word]);
      handleAddXp(15);
      logActivity("📚", `"${word}" வார்த்தையைக் கற்றார்.`);
    }
  };

  const handleLessonComplete = (bonusXp: number) => {
    if (!completedLessons.includes(activeLesson.id)) {
      setCompletedLessons(prev => [...prev, activeLesson.id]);
      handleAddXp(bonusXp);
      logActivity("🏆", `"${activeLesson.title}" பாடத்தை நிறைவு செய்தார்.`);
    }
  };

  const toggleSaveLesson = (id: string) => {
    if (savedLessons.includes(id)) {
      setSavedLessons(prev => prev.filter(item => item !== id));
      logActivity("🔖", "பாடத்தைச் சேமிப்பிலிருந்து நீக்கினார்.");
    } else {
      setSavedLessons(prev => [...prev, id]);
      logActivity("🔖", "பாடத்தைச் சேமித்தார்.");
    }
  };

  // Filter lessons based on JLPT selection
  const levelLessons = LESSONS.filter(l => l.level === jlptLevel);

  // Global search matching both titles, desc, and vocabulary words
  const handleGlobalSearch = (query: string) => {
    setSearchQuery(query);
    if (!query) return;

    // Find if it's a vocabulary word
    const matchedVocab = VOCABULARY.find(v => 
      v.jp.includes(query) || 
      v.rom.toLowerCase().includes(query.toLowerCase()) || 
      v.ta.includes(query)
    );

    if (matchedVocab) {
      setJlptLevel(matchedVocab.jlpt);
      setActivePage("vocab");
    }
  };

  return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200 relative overflow-hidden">
      
      {theme === "sakura" && <SakuraPetals />}

      {/* YouTube-style Top Header */}
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-zinc-900/95 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 h-16 px-2.5 sm:px-4 flex items-center justify-between gap-1.5 sm:gap-4 shadow-sm select-none">
        
        {/* Left Brand Area */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <div className="w-8.5 h-8.5 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-red-600 to-rose-700 flex items-center justify-center font-bold text-white text-base sm:text-xl shadow-md border border-red-500 animate-pulse shrink-0">
            語
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="text-xs sm:text-base md:text-lg font-bold bg-gradient-to-r from-red-600 to-rose-700 bg-clip-text text-transparent font-serif leading-none tracking-tight truncate max-w-[85px] xs:max-w-[120px] sm:max-w-none">
              NihongoTamil
            </h1>
            <span className="hidden sm:inline text-[9px] text-zinc-500 font-bold font-sans mt-0.5 tracking-wider truncate">
              தமிழ் வழியில் ஜப்பானியம்
            </span>
          </div>
        </div>

        {/* Center Search Bar Area */}
        <div className="hidden md:flex items-center flex-1 max-w-xl relative">
          <Search className="w-5 h-5 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleGlobalSearch(e.target.value)}
            placeholder="எழுத்து, Romaji, அல்லது தமிழ் அர்த்தத்தைத் தேடுங்கள்..."
            className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-full pl-11 pr-4 py-2 text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 focus:bg-white dark:focus:bg-zinc-900 transition-all shadow-inner"
          />
        </div>

        {/* Right Status / Profile Area */}
        <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
          
          {/* XP Badge */}
          <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 px-2 py-1 sm:px-3 sm:py-1.5 rounded-full shadow-sm shrink-0">
            <span className="text-xs sm:text-sm">🪙</span>
            <span className="text-xs font-black font-mono text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
              {xp}
              <span className="text-[9px] text-amber-500 font-sans font-bold uppercase hidden sm:inline-block">XP</span>
            </span>
          </div>

          {/* Daily Streak Fire */}
          <div className="flex items-center gap-1 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/20 px-1.5 py-1 sm:px-2.5 sm:py-1.5 rounded-full shadow-sm shrink-0">
            <span className="text-xs sm:text-sm text-red-500 animate-bounce">🔥</span>
            <span className="text-xs font-black font-mono text-red-600 dark:text-red-400 flex items-center gap-0.5">
              {streak}
              <span className="text-[9px] text-red-500 font-sans font-bold uppercase hidden sm:inline-block"> DAYS</span>
            </span>
          </div>

          {/* Active JLPT Level Display */}
          <div className="hidden sm:flex items-center gap-1 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/30 px-3 py-1.5 rounded-full shadow-sm shrink-0">
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {jlptLevel}
            </span>
          </div>

          {/* Top-Right Menu Dropdown Holder */}
          <div className="relative shrink-0">
            <button
              onClick={() => setShowTopRightMenu(prev => !prev)}
              className={`flex items-center gap-1 sm:gap-2 px-2.5 py-1.5 sm:px-2.5 sm:py-1.5 h-8.5 sm:h-auto rounded-full border transition-all cursor-pointer shadow-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 ${
                showTopRightMenu
                  ? "bg-red-50 border-red-500 ring-2 ring-red-500/15 dark:bg-zinc-800"
                  : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
              }`}
              title="Menu"
              id="top-right-menu-btn"
            >
              <Menu className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
              <div className="w-5.5 h-5.5 sm:w-6 sm:h-6 rounded-full bg-zinc-50 dark:bg-zinc-850 flex items-center justify-center text-[10px] sm:text-sm shadow-inner flex-shrink-0 font-bold border border-zinc-200/40 dark:border-zinc-750/30">
                {userAvatar}
              </div>
            </button>
          </div>
        </div>

      </header>

      {/* Main Content Layout with Sidebar */}
      <div className="flex flex-1">
        
        {/* Left Menu Navigation Sidebar (YouTube style) */}
        <aside className="hidden lg:flex flex-col gap-1 w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 p-4 select-none">
          
          <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest px-3 mb-2">
            மெனு (Navigation)
          </div>

          {[
            { id: "home", label: "முகப்பு (Home)", icon: <Home className="w-5 h-5" />, color: "text-rose-600 dark:text-rose-400", activeBg: "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400" },
            { id: "kana", label: "கனா (Kana)", icon: <span className="font-serif font-bold text-sm">あ</span>, color: "text-amber-600 dark:text-amber-400", activeBg: "bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400" },
            { id: "forums", label: "விவாத மன்றம் (Forums)", icon: <MessageSquare className="w-5 h-5" />, color: "text-indigo-600 dark:text-indigo-400", activeBg: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400" },
            { id: "quiz", label: "தேர்வு கூடம் (Quiz)", icon: <Award className="w-5 h-5" />, color: "text-yellow-600 dark:text-yellow-500", activeBg: "bg-yellow-50 text-yellow-600 dark:bg-yellow-950/20 dark:text-yellow-400" },
            { id: "profile", label: "சுயவிவரம் (Profile)", icon: <User className="w-5 h-5" />, color: "text-sky-600 dark:text-sky-400", activeBg: "bg-sky-50 text-sky-600 dark:bg-sky-950/20 dark:text-sky-400" }
          ].map((item) => {
            const isSelected = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id as any);
                  setSearchQuery("");
                }}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-bold tracking-wide transition-all cursor-pointer ${
                  isSelected
                    ? item.activeBg
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                <div className={`${isSelected ? item.color : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300"}`}>
                  {item.icon}
                </div>
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="border-t border-zinc-150 dark:border-zinc-800/80 my-4 pt-4">
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest px-3 mb-2">
              JLPT நிலை தேர்வு
            </div>
            
            {/* Level selection pills */}
            <div className="flex flex-col gap-1.5 px-2">
              {["N5", "N4", "N3", "N2", "N1"].map((lvl) => {
                const isSelected = jlptLevel === lvl;
                return (
                  <button
                    key={lvl}
                    onClick={() => setJlptLevel(lvl as any)}
                    className={`w-full text-xs font-extrabold px-3 py-2 rounded-lg flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-zinc-100/50 hover:bg-zinc-100 dark:bg-zinc-800/50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    <span>JLPT {lvl}</span>
                    <span className="text-[9px] opacity-85">
                      {lvl === "N5" ? "தொடக்கநிலை" : lvl === "N4" ? "இடைநிலை" : "உயரடுக்கு"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Stats Summary box */}
          <div className="mt-auto bg-zinc-50 dark:bg-zinc-800/30 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-800/60 flex flex-col gap-2">
            <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              கற்றல் புள்ளிவிவரம்
            </h4>
            <div className="flex justify-between items-center text-xs">
              <span className="text-zinc-500">கற்ற வார்த்தைகள்:</span>
              <span className="font-bold text-zinc-900 dark:text-white font-mono">{learnedWords.length}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-zinc-500">முடித்த பாடங்கள்:</span>
              <span className="font-bold text-zinc-900 dark:text-white font-mono">{completedLessons.length}</span>
            </div>
            
            <button
              onClick={() => setShowStatsModal(true)}
              className="mt-1.5 w-full bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-[10px] uppercase tracking-wider py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-97 cursor-pointer"
            >
              📊 JLPT பாட விவரங்கள்
            </button>
          </div>

        </aside>

        {/* Right side primary workspace display pane */}
        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-6 overflow-y-auto max-w-full lg:max-w-[calc(100vw-16rem)]">
          
          {/* PAGE: HOME */}
          {activePage === "home" && (
            <div className="flex flex-col gap-6">
              
              {levelLessons.length === 0 ? (
                <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-2xl p-6 text-center text-zinc-800 dark:text-zinc-200 flex flex-col items-center gap-2 max-w-xl mx-auto my-6 shadow-sm font-sans">
                  <span className="text-4xl animate-pulse">🗾</span>
                  <h3 className="font-extrabold text-lg text-amber-800 dark:text-amber-400">
                    {jlptLevel} பாடங்கள் இன்னும் தயாராகவில்லை
                  </h3>
                  <p className="text-xs sm:text-sm">
                    இலக்கணப் பகுதி, கன்ஜி அகராதி, மற்றும் சொல்வளப் பேழையில் {jlptLevel} மட்டத்திற்கான முழுமையான பாடங்கள் சேமிக்கப்பட்டுள்ளன!
                  </p>
                  <div className="flex gap-2.5">
                    <button 
                      onClick={() => setActivePage("vocab")} 
                      className="mt-2 bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow"
                    >
                      📚 சொல்வளம் பார்க்கவும்
                    </button>
                    <button 
                      onClick={() => setActivePage("kanji")} 
                      className="mt-2 bg-red-600 hover:bg-red-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow"
                    >
                      漢 கன்ஜி பார்க்கவும்
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  {/* Left Column Lesson Player */}
                  <div className="lg:col-span-2">
                    <LessonPlayer 
                      lesson={activeLesson}
                      onLessonComplete={handleLessonComplete}
                      onAddToLearned={handleAddToLearned}
                      learnedWords={learnedWords}
                      lessons={levelLessons}
                      onSelectLesson={setActiveLesson}
                      completedLessons={completedLessons}
                      savedLessons={savedLessons}
                      onToggleSaveLesson={toggleSaveLesson}
                      userName={userName}
                      userAvatar={userAvatar}
                      currentUserEmail={currentUser?.email || ""}
                      onRequestLogin={() => setShowSettingsModal(true)}
                    />
                  </div>

                  {/* Right Column Recommendations Playlist */}
                  <div className="lg:col-span-1">
                    <Playlist 
                      lessons={levelLessons}
                      activeLesson={activeLesson}
                      onSelectLesson={setActiveLesson}
                      completedLessons={completedLessons}
                    />
                  </div>
                </div>
              )}

              {/* Dynamic JLPT Stats Dashboard */}
              <div className="mt-2">
                <JLPTStats learnedWords={learnedWords} completedLessons={completedLessons} />
              </div>

            </div>
          )}

          {/* PAGE: KANA BOARD */}
          {activePage === "kana" && (
            <KanaBoard onAddXp={handleAddXp} />
          )}

          {/* PAGE: VOCAB DECK */}
          {activePage === "vocab" && (
            <VocabularyDeck 
              currentLevel={jlptLevel}
              onAddXp={handleAddXp}
              learnedWords={learnedWords}
              onAddToLearned={handleAddToLearned}
            />
          )}

          {/* PAGE: KANJI GRID */}
          {activePage === "kanji" && (
            <KanjiGrid 
              currentLevel={jlptLevel}
              onAddXp={handleAddXp}
              learnedWords={learnedWords}
              onAddToLearned={handleAddToLearned}
            />
          )}

          {/* PAGE: GRAMMAR LIST */}
          {activePage === "grammar" && (
            <GrammarList currentLevel={jlptLevel} />
          )}

          {/* PAGE: QUIZ STATION */}
          {activePage === "quiz" && (
            <QuizStation 
              currentLevel={jlptLevel}
              onAddXp={handleAddXp}
              onLogActivity={logActivity}
            />
          )}

          {/* PAGE: USER PROFILE */}
          {activePage === "profile" && (
            <UserProfile 
              xp={xp}
              setXp={setXp}
              streak={streak}
              setStreak={setStreak}
              learnedWords={learnedWords}
              setLearnedWords={setLearnedWords}
              completedLessons={completedLessons}
              setCompletedLessons={setCompletedLessons}
              savedLessons={savedLessons}
              setSavedLessons={setSavedLessons}
              userName={userName}
              setUserName={setUserName}
              userAvatar={userAvatar}
              setUserAvatar={setUserAvatar}
              jlptLevel={jlptLevel}
              setJlptLevel={setJlptLevel}
              theme={theme}
              setTheme={setTheme}
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              activeLesson={activeLesson}
              setActiveLesson={setActiveLesson}
              setActivePage={setActivePage}
              logActivity={logActivity}
            />
          )}

          {/* PAGE: AUTHORITY PANEL */}
          {activePage === "authority" && (
            <AuthorityPanel
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              onAddXp={handleAddXp}
              onLogActivity={logActivity}
              activeLesson={activeLesson}
              setActiveLesson={setActiveLesson}
              setActivePage={setActivePage}
            />
          )}

          {/* PAGE: FORUMS */}
          {activePage === "forums" && (
            <ForumPage
              lessons={LESSONS}
              currentUser={currentUser}
              userName={userName}
              userAvatar={userAvatar}
              onRequestLogin={() => setShowSettingsModal(true)}
            />
          )}

        </main>

      </div>

      {/* Dropdown Menu Portal Card / Bottom Sheet on Mobile */}
      {showTopRightMenu && (
        <>
          <div 
            className="fixed inset-0 z-40 bg-zinc-950/40 dark:bg-zinc-950/60 backdrop-blur-xs sm:bg-transparent sm:backdrop-blur-none" 
            onClick={() => setShowTopRightMenu(false)}
          />
          <div className="fixed bottom-16 left-0 right-0 w-full bg-white dark:bg-zinc-900 rounded-t-3xl border-t border-zinc-200 dark:border-zinc-800 shadow-2xl pb-6 pt-4 z-45 animate-slide-up max-h-[calc(85vh-4rem)] overflow-y-auto sm:fixed sm:bottom-auto sm:top-[60px] sm:left-auto sm:right-4 sm:mt-0 sm:w-64 sm:rounded-2xl sm:border sm:border-zinc-250/80 sm:dark:border-zinc-800 sm:shadow-2xl sm:py-3.5 sm:pb-3.5 sm:pt-3.5 sm:z-50 sm:animate-fade-in sm:max-h-none sm:overflow-visible flex flex-col gap-3 font-sans">
            
            {/* Pull bar / grab-handle for mobile Bottom Sheet */}
            <div className="w-12 h-1 bg-zinc-200 dark:bg-zinc-800 rounded-full mx-auto mb-2 sm:hidden" />

            {/* User Profile Header */}
            <div className="px-5 sm:px-4 pb-2 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center gap-2.5">
              <button
                onClick={() => {
                  setActivePage("profile");
                  setShowTopRightMenu(false);
                }}
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-zinc-50 dark:bg-zinc-850 flex items-center justify-center text-lg shadow-inner hover:scale-105 active:scale-95 transition-all cursor-pointer border border-zinc-200/50 dark:border-zinc-750/30"
              >
                {userAvatar}
              </button>
              <div className="flex flex-col min-w-0">
                <span className="text-sm sm:text-xs font-extrabold text-zinc-900 dark:text-white truncate">{userName}</span>
                <span className="text-[10px] sm:text-[9px] text-zinc-400 truncate">
                  {currentUser ? maskEmail(currentUser.email) : "விருந்தினர்கள் (Guest)"}
                </span>
              </div>
            </div>

            {/* Move Rest of Icons (Study modules) to Menu */}
            <div className="flex flex-col px-3.5 sm:px-2.5 gap-1">
              <div className="text-[10px] sm:text-[9px] font-extrabold text-zinc-400 uppercase tracking-widest px-1.5 mb-1.5 sm:mb-1">
                வகுப்புகள் & பயிற்சிகள் (Menu Navigation)
              </div>
              {[
                { id: "home", label: "முகப்பு (Home Feed)", icon: <Home className="w-4 h-4" />, color: "text-rose-500", activeBg: "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400" },
                { id: "kana", label: "கனா எழுத்துகள் (Kana Board)", icon: <span className="font-serif font-extrabold text-[12px] leading-none">あ</span>, color: "text-amber-500", activeBg: "bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400" },
                { id: "forums", label: "விவாத மன்றம் (Community Forums)", icon: <MessageSquare className="w-4 h-4" />, color: "text-indigo-500", activeBg: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400" },
                { id: "vocab", label: "சொல்வளம் (Vocab Deck)", icon: <BookOpen className="w-4 h-4" />, color: "text-emerald-500", activeBg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400" },
                { id: "kanji", label: "கன்ஜி (Kanji Grid)", icon: <span className="font-serif font-extrabold text-[12px] leading-none">漢</span>, color: "text-indigo-500", activeBg: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400" },
                { id: "grammar", label: "இலக்கணம் (Grammar List)", icon: <Book className="w-4 h-4" />, color: "text-violet-500", activeBg: "bg-violet-50 text-violet-600 dark:bg-violet-950/20 dark:text-violet-400" },
                { id: "quiz", label: "தேர்வு கூடம் (Quiz Station)", icon: <Award className="w-4 h-4" />, color: "text-yellow-500", activeBg: "bg-yellow-50 text-yellow-600 dark:bg-yellow-950/20 dark:text-yellow-400" },
                { id: "profile", label: "சுயவிவரம் & விவரங்கள் (Profile & Stats)", icon: <User className="w-4 h-4" />, color: "text-sky-500", activeBg: "bg-sky-50 text-sky-600 dark:bg-sky-950/20 dark:text-sky-400" },
                ...((!currentUser || currentUser.role === "creator" || currentUser.role === "moderator" || currentUser.email === "nanthan0165@gmail.com") ? [
                  { id: "authority", label: "நிர்வாகம் (Authority)", icon: <Shield className="w-4 h-4" />, color: "text-fuchsia-500", activeBg: "bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-950/20 dark:text-fuchsia-400" }
                ] : [])
              ].map((item) => {
                const isSelected = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActivePage(item.id as any);
                      setShowTopRightMenu(false);
                      setSearchQuery("");
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 sm:px-2.5 sm:py-2 rounded-xl text-xs sm:text-xs font-bold tracking-wide transition-all cursor-pointer ${
                      isSelected
                        ? item.activeBg
                        : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 hover:text-zinc-950 dark:hover:text-white"
                    }`}
                  >
                    <div className={`${isSelected ? item.color : "text-zinc-400 dark:text-zinc-500"}`}>
                      {item.icon}
                    </div>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Inline Theme Selection */}
            <div className="border-t border-zinc-100 dark:border-zinc-800/85 pt-3 px-5 sm:px-4 flex flex-col gap-1.5">
              <span className="text-[10px] sm:text-[9px] font-extrabold text-zinc-400 uppercase tracking-widest">தீம் (Theme)</span>
              <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-800/50 p-0.5 rounded-xl border border-zinc-200/50 dark:border-zinc-750/30">
                {[
                  { id: "light", emoji: "☀️", title: "Light" },
                  { id: "sakura", emoji: "🌸", title: "Sakura" }
                ].map((th) => (
                  <button
                    key={th.id}
                    onClick={() => setTheme(th.id as any)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 sm:py-1 rounded-lg text-[11px] sm:text-[10px] font-bold cursor-pointer transition-all ${
                      theme === th.id
                        ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm"
                        : "text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-300"
                    }`}
                  >
                    <span>{th.emoji}</span>
                    <span>{th.title}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Actions Area */}
            <div className="border-t border-zinc-100 dark:border-zinc-800/85 pt-2.5 px-4 sm:px-3 flex flex-col gap-0.5">
              <button
                onClick={() => {
                  setShowSettingsModal(true);
                  setShowTopRightMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2.5 sm:py-1.5 rounded-lg text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-white transition-all cursor-pointer font-sans"
              >
                <Settings className="w-3.5 h-3.5 text-zinc-400" />
                <span>அமைப்புகள் (Settings)</span>
              </button>
              {currentUser && (
                <button
                  onClick={() => {
                    handleLogout();
                    setShowTopRightMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2.5 sm:py-1.5 rounded-lg text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/10 transition-all cursor-pointer font-sans"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>வெளியேறு (Logout)</span>
                </button>
              )}
            </div>

          </div>
        </>
      )}

      {/* Mobile/Tablet Bottom Navigation Bar (YouTube style) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-around z-50 select-none shadow-[0_-4px_24px_rgba(0,0,0,0.06)] px-2 transition-all duration-300">
        {[
          { id: "home", label: "முகப்பு (Home)", icon: <Home className="w-5 h-5" />, color: "text-rose-600 dark:text-rose-400" },
          { id: "kana", label: "கனா (Kana)", icon: <span className="font-serif font-bold text-sm leading-none">あ</span>, color: "text-amber-600 dark:text-amber-400" },
          { id: "quiz", label: "தேர்வு (Quiz)", icon: <Award className="w-5 h-5" />, color: "text-yellow-600 dark:text-yellow-500" },
          { id: "profile", label: "விவரம் (Profile)", icon: <User className="w-5 h-5" />, color: "text-sky-600 dark:text-sky-400" },
          { id: "menu", label: "மெனு (Menu)", icon: <Menu className="w-5 h-5" />, color: "text-red-600 dark:text-red-400" }
        ].map((item) => {
          const isSelected = item.id === "menu" ? showTopRightMenu : (activePage === item.id && !showTopRightMenu);
          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === "menu") {
                  setShowTopRightMenu(prev => !prev);
                } else {
                  setActivePage(item.id as any);
                  setSearchQuery("");
                  setShowTopRightMenu(false);
                }
              }}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl transition-all duration-250 cursor-pointer active:scale-90 ${
                isSelected
                  ? `${item.color} font-black scale-105 bg-zinc-50 dark:bg-zinc-800/40 p-1.5`
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              <div className={`transition-transform duration-250 ${isSelected ? "scale-110" : "text-zinc-400 dark:text-zinc-500"}`}>
                {item.icon}
              </div>
              <span className="text-[7.5px] font-sans tracking-tight leading-tight font-extrabold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Settings / Profile Edit Modal */}
      {showSettingsModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            setShowSettingsModal(false);
            setAuthError("");
            setAuthSuccessMsg("");
          }}
        >
          <div 
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-md p-6 flex flex-col gap-5 relative select-none animate-fade-in animate-duration-200 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            
            <button
              onClick={() => {
                setShowSettingsModal(false);
                setAuthError("");
                setAuthSuccessMsg("");
              }}
              className="absolute top-4 right-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-2 rounded-full text-zinc-500 hover:text-zinc-900 hover:scale-110 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <span>👤 சுயவிவர அமைப்புகள்</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                உங்களின் கற்பவர் தகவல்களை இங்குக் கையாளுங்கள் மற்றும் ஒத்திசையுங்கள்.
              </p>
            </div>

            {/* Cloud Sync Account Card */}
            {!currentUser ? (
              <div className="flex flex-col gap-4 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/30">
                <div className="flex justify-between items-center border-b border-zinc-200 dark:border-zinc-850 pb-2">
                  <h3 className="text-xs font-extrabold text-zinc-900 dark:text-white uppercase tracking-wider">
                    🌐 மேகக்கணி ஒத்திசைவு (Cloud Sync)
                  </h3>
                  <span className="text-[9px] font-bold text-red-500 uppercase tracking-widest font-mono bg-red-50 dark:bg-red-950/20 px-1.5 py-0.5 rounded border border-red-100/30">
                    offline
                  </span>
                </div>
                
                {/* Segments for login vs register */}
                <div className="grid grid-cols-2 gap-1 bg-zinc-200/50 dark:bg-zinc-800 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("login");
                      setAuthError("");
                      setAuthSuccessMsg("");
                    }}
                    className={`py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                      authMode === "login"
                        ? "bg-white dark:bg-zinc-700 text-red-600 dark:text-white shadow-sm"
                        : "text-zinc-500 hover:text-zinc-900"
                    }`}
                  >
                    உள்நுழைக (Sign In)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("register");
                      setAuthError("");
                      setAuthSuccessMsg("");
                    }}
                    className={`py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                      authMode === "register"
                        ? "bg-white dark:bg-zinc-700 text-red-600 dark:text-white shadow-sm"
                        : "text-zinc-500 hover:text-zinc-900"
                    }`}
                  >
                    கணக்கு உருவாக்கு (Sign Up)
                  </button>
                </div>

                {authError && (
                  <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 px-3 py-2 rounded-lg border border-red-200/50 dark:border-red-900/20">
                    ⚠️ {authError}
                  </div>
                )}

                {authSuccessMsg && (
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-2 rounded-lg border border-emerald-200/50 dark:border-emerald-900/20">
                    ✅ {authSuccessMsg}
                  </div>
                )}

                <form onSubmit={authMode === "login" ? handleLoginSubmit : handleRegisterSubmit} className="flex flex-col gap-3">
                  {authMode === "register" && (
                    <div className="flex flex-col gap-1 flex-1">
                      <label className="text-[10px] font-extrabold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
                        முழு பெயர் (Full Name)
                      </label>
                      <input
                        type="text"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="எ.கா. இளங்கோவன்"
                        className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 shadow-sm"
                        required
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-extrabold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
                      மின்னஞ்சல் முகவரி (Email Address)
                    </label>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 shadow-sm"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-extrabold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
                      கடவுச்சொல் (Password)
                    </label>
                    <input
                      type="password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 shadow-sm"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full bg-red-600 hover:bg-red-500 disabled:bg-zinc-400 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow mt-1 font-sans"
                  >
                    {authLoading ? (
                      <span className="animate-spin inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full" />
                    ) : (
                      <span>{authMode === "login" ? "உள்நுழை (Sign In)" : "கணக்கு உருவாக்கு (Register Account)"}</span>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex flex-col gap-4 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/30 animate-fade-in">
                <div className="flex justify-between items-center border-b border-zinc-200 dark:border-zinc-850 pb-2">
                  <h3 className="text-xs font-extrabold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span>மேகக்கணி ஒத்திசைவு (Cloud Sync)</span>
                  </h3>
                  <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest font-mono bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-100 dark:border-emerald-900/20">
                    connected
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-2xl shadow-inner shrink-0">
                    {userAvatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-extrabold text-zinc-900 dark:text-white truncate">
                      {userName}
                    </h4>
                    <p className="text-[10px] text-zinc-400 truncate">
                      {maskEmail(currentUser.email)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3 py-1.5 border border-zinc-200 dark:border-zinc-850 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-red-500 dark:hover:text-red-400 font-bold rounded-lg text-[10px] transition-all cursor-pointer font-sans"
                  >
                    வெளியேறு (Logout)
                  </button>
                </div>
              </div>
            )}

            {/* Edit Profile */}
            <div className="flex flex-col gap-4 bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-150 dark:border-zinc-800/80 p-4 rounded-2xl">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">
                  கற்பவர் பெயர் (User Name)
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 shadow-sm"
                />
              </div>

              {/* Avatar choosing */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">
                  அவதார் (Avatar)
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {["🦊", "🐼", "🦁", "🐧", "🦄", "🐙", "🌸", "⭐", "🚀", "🎯"].map(avatar => (
                    <button
                      key={avatar}
                      onClick={() => setUserAvatar(avatar)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-lg transition-all border cursor-pointer hover:scale-110 ${
                        userAvatar === avatar
                          ? "bg-red-50 border-red-500 dark:bg-red-950/20"
                          : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                      }`}
                    >
                      {avatar}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Set Level separate setting */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">
                JLPT நிலை தேர்வு
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {["N5", "N4", "N3", "N2", "N1"].map(lvl => (
                  <button
                    key={lvl}
                    onClick={() => {
                      setJlptLevel(lvl as any);
                    }}
                    className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                      jlptLevel === lvl
                        ? "bg-red-600 border-transparent text-white shadow"
                        : "bg-zinc-50 border-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:border-zinc-700 hover:border-red-400"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-zinc-400">
                நிலை மாறும்போது முழுமையான பாடங்கள் மற்றும் தேர்வுகள் அதற்கேற்பப் பிரிக்கப்படும்.
              </p>
            </div>

            {/* Set Theme separate setting */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">
                தீம் தேர்வு (Theme Selection)
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "light", label: "☀️ பகல் (Light)" },
                  { id: "dark", label: "🌙 இரவு (Dark)" },
                  { id: "sakura", label: "🌸 செர்ரி (Sakura)" }
                ].map(th => (
                  <button
                    key={th.id}
                    onClick={() => {
                      setTheme(th.id as any);
                    }}
                    className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center justify-center gap-1 ${
                      theme === th.id
                        ? `${th.id === "light" ? "bg-amber-500 text-white" : th.id === "dark" ? "bg-zinc-800 text-white" : "bg-pink-500 text-white"} border-transparent shadow`
                        : "bg-zinc-50 border-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:border-zinc-700 hover:border-red-400"
                    }`}
                  >
                    {th.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Daily Study Reminder Utility */}
            <div className="flex flex-col gap-3 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/30">
              <div className="flex items-center justify-between">
                <div className="flex-1 pr-2">
                  <h3 className="text-xs font-extrabold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    {remindersEnabled ? <Bell className="w-3.5 h-3.5 text-red-500 animate-bounce" /> : <BellOff className="w-3.5 h-3.5 text-zinc-400" />}
                    <span>தினசரி நினைவூட்டல் (Daily Reminder)</span>
                  </h3>
                  <p className="text-[10px] text-zinc-400 mt-0.5 leading-relaxed">
                    நீங்கள் படிக்கத் தவறினால் தினசரி அறிவிப்பு மூலம் உங்களை நினைவுபடுத்துவோம்.
                  </p>
                </div>
                
                {/* Custom Toggle Switch */}
                <button
                  type="button"
                  onClick={() => handleReminderToggle(!remindersEnabled)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 shrink-0 ${
                    remindersEnabled ? "bg-red-600" : "bg-zinc-300 dark:bg-zinc-700"
                  }`}
                  aria-label="Toggle reminders"
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
                      remindersEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {remindersEnabled && (
                <div className="flex flex-col gap-2.5 pt-2.5 border-t border-zinc-200/60 dark:border-zinc-800/80 transition-all duration-300">
                  <div className="flex items-center justify-between gap-4">
                    <label className="text-[10px] font-extrabold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
                      நினைவூட்டும் நேரம் (Reminder Time)
                    </label>
                    <input
                      type="time"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs font-bold text-zinc-900 dark:text-white outline-none focus:border-red-500 shadow-inner cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 bg-white dark:bg-zinc-900/60 border border-zinc-150 dark:border-zinc-800/40 p-2 rounded-xl">
                    <span className="text-[10px] text-zinc-400">
                      உலாவி அனுமதி: <span className="font-bold text-zinc-600 dark:text-zinc-300">{notificationPermission === "granted" ? "அனுமதிக்கப்பட்டது ✅" : notificationPermission === "denied" ? "மறுக்கப்பட்டது ❌" : "கேட்கப்படும் ⏳"}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleTestNotification}
                      className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold rounded-lg text-[10px] transition-all cursor-pointer border border-zinc-200 dark:border-zinc-700"
                    >
                      சோதனை (Test)
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer triggers */}
            <div className="flex flex-wrap gap-2.5 justify-between items-center border-t border-zinc-100 dark:border-zinc-800 pt-4 mt-1">
              <button
                onClick={() => {
                  if (confirm("உங்கள் அனைத்துத் தகவல்களும் சாதனத்திலிருந்து நீக்கப்படும். தொடரலாமா?")) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}
                className="px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-red-50 dark:hover:bg-red-950/20 text-zinc-400 hover:text-red-500 dark:hover:text-red-400 font-bold rounded-xl text-[10px] sm:text-xs transition-all cursor-pointer"
              >
                மீட்டமை (Reset Progress)
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowSettingsModal(false);
                    setAuthError("");
                    setAuthSuccessMsg("");
                  }}
                  className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold rounded-xl text-xs transition-all cursor-pointer"
                >
                  மூடு (Close)
                </button>
                <button
                  onClick={() => {
                    setShowSettingsModal(false);
                    setAuthError("");
                    setAuthSuccessMsg("");
                  }}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs shadow cursor-pointer hover:scale-105 active:scale-95 transition-all"
                >
                  சேமி (Save Settings)
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* JLPT Stats Modal */}
      {showStatsModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowStatsModal(false)}
        >
          <div 
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-4xl p-1.5 relative select-none animate-fade-in animate-duration-200 max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            
            <button
              onClick={() => setShowStatsModal(false)}
              className="absolute top-5 right-5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-2 rounded-full text-zinc-500 hover:text-zinc-900 hover:scale-110 transition-all cursor-pointer z-10 shadow-sm"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-3 sm:p-4">
              <JLPTStats learnedWords={learnedWords} completedLessons={completedLessons} />
            </div>

          </div>
        </div>
      )}

    </div>
  );
}


