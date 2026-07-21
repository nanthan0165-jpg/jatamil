import React, { useState, useEffect } from "react";
import { Shield, Lock, Mail, Key, Users, CheckSquare, Trash2, MessageSquare, Clock, Plus, X, Activity, BookOpen, UserCheck, BarChart2, Check } from "lucide-react";

const maskEmail = (emailStr?: string) => {
  if (!emailStr) return "";
  const parts = emailStr.split("@");
  if (parts.length !== 2) return emailStr;
  const [local, domain] = parts;
  if (local.length <= 3) return `***@${domain}`;
  return `${local.substring(0, 3)}***@${domain}`;
};

interface AuthorityPanelProps {
  currentUser: any;
  setCurrentUser: (user: any) => void;
  onAddXp: (xp: number) => void;
  onLogActivity: (emoji: string, text: string) => void;
  activeLesson: any;
  setActiveLesson: (lesson: any) => void;
  setActivePage: (page: any) => void;
}

interface Moderator {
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

interface RecentComment {
  lessonId: string;
  comment: {
    id: string;
    user: string;
    avatar: string;
    text: string;
    timestamp: string;
    email?: string;
    replies?: any[];
    reply?: string;
  };
}

export function AuthorityPanel({
  currentUser,
  setCurrentUser,
  onAddXp,
  onLogActivity,
  activeLesson,
  setActiveLesson,
  setActivePage
}: AuthorityPanelProps) {
  const [activeTab, setActiveTab] = useState<"creator" | "moderator">("creator");
  
  // Auth Form states
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Simulated OTP notification box state
  const [simulatedInbox, setSimulatedInbox] = useState<string | null>(null);

  // Creator Dashboard states
  const [stats, setStats] = useState<any>(null);
  const [moderators, setModerators] = useState<Moderator[]>([]);
  const [newModEmail, setNewModEmail] = useState("");
  const [newModName, setNewModName] = useState("");
  const [newModPasscode, setNewModPasscode] = useState("");
  const [newModAvatar, setNewModAvatar] = useState("🛡️");
  const [newModAuthorities, setNewModAuthorities] = useState({
    clearGrammar: true,
    clearVocab: true,
    viewStats: true,
    deleteComments: false
  });

  // Moderator Dashboard states
  const [recentComments, setRecentComments] = useState<RecentComment[]>([]);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [replyingCommentId, setReplyingCommentId] = useState<string | null>(null);

  // Fetch metrics and moderator list
  const fetchCreatorData = async () => {
    try {
      const resStats = await fetch("/api/platform-stats");
      if (resStats.ok) {
        const data = await resStats.json();
        setStats(data.stats);
      }
      const resMods = await fetch("/api/moderators");
      if (resMods.ok) {
        const data = await resMods.json();
        setModerators(data.moderators || []);
      }
    } catch (e) {
      console.error("Error loading creator data:", e);
    }
  };

  // Fetch comments for Moderator clearance
  const fetchModeratorComments = async () => {
    try {
      const res = await fetch("/api/all-comments");
      if (res.ok) {
        const data = await res.json();
        setRecentComments(data.comments || []);
      }
    } catch (e) {
      console.error("Error fetching recent comments:", e);
    }
  };

  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === "creator") {
        fetchCreatorData();
      } else if (currentUser.role === "moderator") {
        fetchModeratorComments();
      }
    }
  }, [currentUser]);

  // Handle requesting Creator OTP
  const handleRequestCreatorOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() !== "nanthan0165@gmail.com") {
      setError("மின்னஞ்சல் தவறானது! Creator login-க்கு நியமிக்கப்பட்ட Creator மின்னஞ்சல் மட்டுமே பயன்படுத்த முடியும். (Only the registered Creator email is allowed here.)");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/creator-request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("OTP வெற்றிகரமாக அனுப்பப்பட்டது! (Simulated code generated)");
        if (data.otp) {
          // Store simulated delivery beautifully
          setSimulatedInbox(data.otp);
        }
      } else {
        setError(data.error || "OTP அனுப்புவதில் சிக்கல்.");
      }
    } catch (err) {
      setError("சேவையகத்தை இணைப்பதில் பிழை.");
    } finally {
      setLoading(false);
    }
  };

  // Handle verifying Creator OTP
  const handleVerifyCreatorOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) {
      setError("OTP குறியீடு தேவை. (OTP code is required.)");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/creator-verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "nanthan0165@gmail.com", otp: otp.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem("nt_user", JSON.stringify(data.user));
        setCurrentUser(data.user);
        onLogActivity("👑", "தளத்தின் Creator வெற்றிகரமாக உள்நுழைந்தார்.");
        setSuccess("Creator வெற்றிகரமாக உள்நுழைந்தார்!");
        setSimulatedInbox(null);
      } else {
        setError(data.error || "OTP சரிபார்ப்பு தோல்வி.");
      }
    } catch (err) {
      setError("சரிபார்ப்பில் பிழை.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Moderator Login
  const handleModeratorLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !passcode.trim()) {
      setError("மின்னஞ்சல் மற்றும் கடவுச்சொல் தேவை.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/moderator-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), passcode: passcode.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem("nt_user", JSON.stringify(data.user));
        setCurrentUser(data.user);
        onLogActivity("🛡️", `ஆசிரியர்/மதிப்பீட்டாளர் ${data.user.name} வெற்றிகரமாக உள்நுழைந்தார்.`);
        setSuccess("ஆசிரியர் வெற்றிகரமாக உள்நுழைந்தார்!");
      } else {
        setError(data.error || "உள்நுழைவு தோல்வி.");
      }
    } catch (err) {
      setError("சரிபார்ப்பில் பிழை.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Creator adding a moderator
  const handleAddModerator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModEmail.trim() || !newModName.trim() || !newModPasscode.trim()) {
      alert("அனைத்து விபரங்களையும் நிரப்பவும். (Please fill in all details.)");
      return;
    }
    try {
      const res = await fetch("/api/moderators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newModEmail.trim(),
          name: newModName.trim(),
          passcode: newModPasscode.trim(),
          avatar: newModAvatar,
          authorities: newModAuthorities
        })
      });
      if (res.ok) {
        onLogActivity("🛡️", `புதிய ஆசிரியர் ${newModName} சேர்க்கப்பட்டார்.`);
        setNewModEmail("");
        setNewModName("");
        setNewModPasscode("");
        setNewModAvatar("🛡️");
        setNewModAuthorities({
          clearGrammar: true,
          clearVocab: true,
          viewStats: true,
          deleteComments: false
        });
        fetchCreatorData();
        alert("புதிய ஆசிரியர் வெற்றிகரமாக சேர்க்கப்பட்டார்! (Moderator added successfully!)");
      } else {
        const err = await res.json();
        alert(err.error || "ஆசிரியரை சேர்ப்பதில் தோல்வி.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Delete Moderator
  const handleDeleteModerator = async (id: string, name: string) => {
    if (!window.confirm(`ஆசிரியர் "${name}" அவர்களின் அனுமதியை ரத்து செய்ய விரும்புகிறீர்களா? (Remove Moderator?)`)) return;
    try {
      const res = await fetch(`/api/moderators/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        onLogActivity("❌", `ஆசிரியர் ${name} அவர்களின் அனுமதி ரத்து செய்யப்பட்டது.`);
        fetchCreatorData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Moderator clearing doubts (replying directly)
  const handleClearDoubt = async (lessonId: string, commentId: string) => {
    const text = replyText[commentId];
    if (!text || !text.trim()) return;

    try {
      const res = await fetch(`/api/comments/${lessonId}/${commentId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: currentUser.name,
          avatar: currentUser.avatar,
          text: text.trim(),
          email: currentUser.email
        })
      });
      if (res.ok) {
        onLogActivity("📝", `மாணவரின் சந்தேகத்தை ஆசிரியர் ${currentUser.name} தெளிவுபடுத்தினார்.`);
        setReplyText(prev => ({ ...prev, [commentId]: "" }));
        setReplyingCommentId(null);
        fetchModeratorComments();
        alert("விளக்கம் வெற்றிகரமாக பதிவேற்றப்பட்டது! (Reply submitted successfully!)");
      } else {
        const data = await res.json();
        alert(data.error || "விளக்கம் பதிவேற்றுவதில் தோல்வி.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Log Out Creator/Moderator
  const handleLogout = () => {
    localStorage.removeItem("nt_user");
    setCurrentUser(null);
    onLogActivity("🚪", "நிர்வாகி கணக்கிலிருந்து வெளியேறினார்.");
    setEmail("");
    setOtp("");
    setPasscode("");
    setError("");
    setSuccess("");
  };

  // If user is logged in, show Dashboard
  if (currentUser && (currentUser.role === "creator" || currentUser.role === "moderator")) {
    const isCreator = currentUser.role === "creator";

    return (
      <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 pb-20 font-sans select-none animate-fadeIn">
        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-zinc-900 via-zinc-950 to-neutral-900 text-white p-6 rounded-2xl shadow-xl border border-zinc-800 relative overflow-hidden mb-8">
          <div className="absolute right-0 top-0 opacity-10 font-serif text-9xl">
            {isCreator ? "👑" : "🛡️"}
          </div>
          <div className="flex items-center gap-4 z-10">
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-3xl border border-white/20">
              {currentUser.avatar || (isCreator ? "👑" : "🛡️")}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black tracking-tight">{currentUser.name}</h1>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-500 text-black tracking-wider shadow">
                  {currentUser.role}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">{maskEmail(currentUser.email)}</p>
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600/30 hover:bg-red-600 border border-red-500/30 hover:border-red-500 text-white text-xs font-bold rounded-xl transition-all active:scale-95 z-10 cursor-pointer shadow-sm"
          >
            வெளியேறு (Logout)
          </button>
        </div>

        {/* CREATOR PANEL */}
        {isCreator ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Column 1: Platform Stats */}
            <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-sm flex flex-col gap-1.5">
                <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">மொத்த மாணவர்கள்</span>
                <span className="text-2xl font-black text-zinc-900 dark:text-white font-mono">{stats?.totalUsers ?? 0}</span>
                <span className="text-[10px] text-zinc-400">பதிவு செய்த கணக்குகள்</span>
              </div>
              <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-sm flex flex-col gap-1.5">
                <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">ஆசிரியர்கள்</span>
                <span className="text-2xl font-black text-zinc-900 dark:text-white font-mono">{stats?.totalModerators ?? 0}</span>
                <span className="text-[10px] text-zinc-400">தளத்தின் மதிப்பீட்டாளர்கள்</span>
              </div>
              <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-sm flex flex-col gap-1.5">
                <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">மொத்த கருத்துக்கள்</span>
                <span className="text-2xl font-black text-zinc-900 dark:text-white font-mono">{stats?.totalComments ?? 0}</span>
                <span className="text-[10px] text-zinc-400">கேள்வி அரங்கில் பதிவுகள்</span>
              </div>
              <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-sm flex flex-col gap-1.5 bg-red-500/[0.02]">
                <span className="text-xs font-bold text-red-500 dark:text-red-400 uppercase tracking-wider">விளக்கமில்லா கேள்விகள்</span>
                <span className="text-2xl font-black text-red-600 dark:text-red-400 font-mono">{stats?.unansweredComments ?? 0}</span>
                <span className="text-[10px] text-zinc-400">பதிலுக்காக காத்திருப்பவை</span>
              </div>
            </div>

            {/* Column 2: Add Moderator */}
            <div className="lg:col-span-1 flex flex-col gap-6">
              <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-sm">
                <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-4">
                  <UserCheck className="w-5 h-5 text-red-600" />
                  <h2 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">ஆசிரியர் நியமனம்</h2>
                </div>

                <form onSubmit={handleAddModerator} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase">ஆசிரியர் பெயர் (Name)</label>
                    <input
                      type="text"
                      required
                      value={newModName}
                      onChange={e => setNewModName(e.target.value)}
                      placeholder="எ.கா: ஆனந்தன்"
                      className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-750 px-3.5 py-2 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase">மின்னஞ்சல் (Email)</label>
                    <input
                      type="email"
                      required
                      value={newModEmail}
                      onChange={e => setNewModEmail(e.target.value)}
                      placeholder="teacher@nihongotamil.com"
                      className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-750 px-3.5 py-2 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase">கடவுச்சொல் (Passcode)</label>
                    <input
                      type="text"
                      required
                      value={newModPasscode}
                      onChange={e => setNewModPasscode(e.target.value)}
                      placeholder="6-இலக்க எண் அல்லது விசை"
                      className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-750 px-3.5 py-2 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase">அவதாரம் (Avatar icon)</label>
                    <div className="flex gap-2.5">
                      {["🛡️", "👨‍🏫", "👩‍🏫", "📚", "🦊", "🌸"].map(ico => (
                        <button
                          key={ico}
                          type="button"
                          onClick={() => setNewModAvatar(ico)}
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-lg border cursor-pointer transition-all ${
                            newModAvatar === ico
                              ? "bg-red-50 dark:bg-red-950/25 border-red-500 scale-110 shadow-sm"
                              : "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 hover:scale-105"
                          }`}
                        >
                          {ico}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-zinc-100 dark:border-zinc-800 pt-3 mt-1">
                    <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase">அதிகாரங்கள் (Authorities)</span>
                    
                    <label className="flex items-center gap-2.5 cursor-pointer select-none py-1">
                      <input
                        type="checkbox"
                        checked={newModAuthorities.clearGrammar}
                        onChange={e => setNewModAuthorities(prev => ({ ...prev, clearGrammar: e.target.checked }))}
                        className="rounded border-zinc-300 dark:border-zinc-700 text-red-600 focus:ring-red-500"
                      />
                      <span className="text-xs text-zinc-700 dark:text-zinc-300">இலக்கண விடை அளித்தல்</span>
                    </label>

                    <label className="flex items-center gap-2.5 cursor-pointer select-none py-1">
                      <input
                        type="checkbox"
                        checked={newModAuthorities.clearVocab}
                        onChange={e => setNewModAuthorities(prev => ({ ...prev, clearVocab: e.target.checked }))}
                        className="rounded border-zinc-300 dark:border-zinc-700 text-red-600 focus:ring-red-500"
                      />
                      <span className="text-xs text-zinc-700 dark:text-zinc-300">சொல்வள விளக்கம் தருதல்</span>
                    </label>

                    <label className="flex items-center gap-2.5 cursor-pointer select-none py-1">
                      <input
                        type="checkbox"
                        checked={newModAuthorities.viewStats}
                        onChange={e => setNewModAuthorities(prev => ({ ...prev, viewStats: e.target.checked }))}
                        className="rounded border-zinc-300 dark:border-zinc-700 text-red-600 focus:ring-red-500"
                      />
                      <span className="text-xs text-zinc-700 dark:text-zinc-300">தள புள்ளிவிவரம் பார்த்தல்</span>
                    </label>

                    <label className="flex items-center gap-2.5 cursor-pointer select-none py-1">
                      <input
                        type="checkbox"
                        checked={newModAuthorities.deleteComments}
                        onChange={e => setNewModAuthorities(prev => ({ ...prev, deleteComments: e.target.checked }))}
                        className="rounded border-zinc-300 dark:border-zinc-700 text-red-600 focus:ring-red-500"
                      />
                      <span className="text-xs text-zinc-700 dark:text-zinc-300 text-red-600 dark:text-red-400 font-bold">மாணவர் கருத்தை நீக்குதல் ⚠️</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded-xl text-xs uppercase tracking-wider transition-all mt-2 active:scale-97 cursor-pointer shadow-sm"
                  >
                    ஆசிரியரை நியமி
                  </button>
                </form>
              </div>
            </div>

            {/* Column 3: Moderators List & Observer logs */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Active Moderators List */}
              <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-sm flex flex-col">
                <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-4">
                  <Users className="w-5 h-5 text-red-600" />
                  <h2 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">ஆசிரியர் நியமனப் பட்டியல்</h2>
                </div>

                {moderators.length === 0 ? (
                  <div className="py-8 flex flex-col items-center justify-center text-center text-zinc-400 dark:text-zinc-500">
                    <span className="text-3xl">🛡️</span>
                    <p className="text-xs font-bold mt-2">இதுவரை எந்த ஆசிரியரும் நியமிக்கப்படவில்லை.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {moderators.map(mod => (
                      <div
                        key={mod.id}
                        className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-xl border border-zinc-300 dark:border-zinc-700">
                            {mod.avatar || "🛡️"}
                          </div>
                          <div>
                            <h3 className="text-sm font-black text-zinc-800 dark:text-zinc-200">{mod.name}</h3>
                            <p className="text-xs text-zinc-400 dark:text-zinc-500 font-mono">{maskEmail(mod.email)}</p>
                            <span className="text-[9px] bg-zinc-200 dark:bg-zinc-750 text-zinc-600 dark:text-zinc-300 px-1.5 py-0.5 rounded font-mono font-bold mt-1 inline-block">
                              Passcode: {mod.passcode}
                            </span>
                          </div>
                        </div>

                        {/* Authorities Grid */}
                        <div className="flex flex-wrap gap-1.5 max-w-xs md:justify-end">
                          {mod.authorities.clearGrammar && (
                            <span className="text-[9px] font-bold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 px-2 py-0.5 rounded-full">
                              Grammar
                            </span>
                          )}
                          {mod.authorities.clearVocab && (
                            <span className="text-[9px] font-bold bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30 px-2 py-0.5 rounded-full">
                              Vocab
                            </span>
                          )}
                          {mod.authorities.viewStats && (
                            <span className="text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 px-2 py-0.5 rounded-full">
                              Metrics
                            </span>
                          )}
                          {mod.authorities.deleteComments && (
                            <span className="text-[9px] font-extrabold bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30 px-2 py-0.5 rounded-full">
                              Delete ⚠️
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => handleDeleteModerator(mod.id, mod.name)}
                          className="self-end md:self-auto p-2 bg-red-50 hover:bg-red-150 text-red-600 dark:bg-red-950/20 dark:hover:bg-red-950/40 dark:text-red-400 rounded-lg border border-red-100 dark:border-red-900/45 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-sm"
                          title="அனுமதியை ரத்துசெய்"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        ) : (
          /* MODERATOR PANEL */
          <div className="flex flex-col gap-6">
            
            {/* Permissions summary */}
            <div className="bg-indigo-50 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-900/30 p-4 rounded-xl flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-extrabold text-indigo-900 dark:text-indigo-200">
                  ஆசிரியர் பொறுப்புகள் & உங்களின் அதிகாரம்: (Teacher Permissions assigned by Creator)
                </span>
              </div>
              <div className="flex gap-2">
                {currentUser.authorities?.clearGrammar && (
                  <span className="text-[10px] font-bold bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                    ✓ சந்தேகங்கள் தீர்த்தல் (Clear Doubts)
                  </span>
                )}
                {currentUser.authorities?.clearVocab && (
                  <span className="text-[10px] font-bold bg-white dark:bg-zinc-800 text-amber-600 dark:text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-lg">
                    ✓ சொல்வளம் விளக்கம் (Vocab Clearer)
                  </span>
                )}
                {currentUser.authorities?.deleteComments && (
                  <span className="text-[10px] font-bold bg-white dark:bg-zinc-800 text-red-600 dark:text-red-400 border border-red-500/20 px-2.5 py-1 rounded-lg">
                    ✓ கருத்து நீக்குதல் (Delete comments)
                  </span>
                )}
              </div>
            </div>

            {/* Doubt Clearance Center */}
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-sm flex flex-col">
              <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-5">
                <MessageSquare className="w-5 h-5 text-red-600" />
                <h2 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">மாணவர் சந்தேக நிவர்த்தி கூடம் (Student Doubt Clearance Desk)</h2>
              </div>

              {recentComments.length === 0 ? (
                <div className="py-12 text-center text-zinc-400 flex flex-col items-center gap-2">
                  <span className="text-4xl">💬</span>
                  <p className="text-xs font-bold mt-2">இதுவரை மாணவர்களிடம் இருந்து கேள்விகள் எதுவும் வரவில்லை.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {recentComments.map(({ lessonId, comment }) => {
                    const isReplying = replyingCommentId === comment.id;
                    const hasTeacherAnswer = (comment.replies && comment.replies.some(r => r.role === "creator" || r.role === "moderator")) || !!comment.reply;

                    return (
                      <div
                        key={comment.id}
                        className={`p-5 rounded-2xl border transition-all flex flex-col gap-4 relative overflow-hidden ${
                          hasTeacherAnswer
                            ? "bg-zinc-50/50 dark:bg-zinc-800/10 border-zinc-100 dark:border-zinc-800/50"
                            : "bg-red-500/[0.01] dark:bg-red-500/[0.01] border-red-100 dark:border-red-900/20 shadow-[0_2px_12px_rgba(239,68,68,0.02)]"
                        }`}
                      >
                        {/* Red warning border for unanswered doubts */}
                        {!hasTeacherAnswer && (
                          <div className="absolute top-0 left-0 w-1 h-full bg-red-500/80 animate-pulse" />
                        )}

                        {/* Top Metadata: Lesson ID and Date */}
                        <div className="flex items-center justify-between flex-wrap gap-2 text-[10px] text-zinc-400 dark:text-zinc-500 border-b border-zinc-100/50 dark:border-zinc-800 pb-2">
                          <span className="font-bold flex items-center gap-1 uppercase tracking-wide">
                            <BookOpen className="w-3.5 h-3.5 text-zinc-400" />
                            பாடம்: {lessonId}
                          </span>
                          <span className="font-mono flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(comment.timestamp).toLocaleString("ta-IN")}
                          </span>
                        </div>

                        {/* Student comment card */}
                        <div className="flex gap-3 items-start">
                          <div className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-lg border border-zinc-200 dark:border-zinc-700 flex-shrink-0">
                            {comment.avatar || "👤"}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-black text-zinc-800 dark:text-zinc-200">{comment.user}</span>
                              <span className="text-[8px] bg-zinc-200 dark:bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded">மாணவர் (Student)</span>
                            </div>
                            <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 mt-1 leading-relaxed bg-zinc-50 dark:bg-zinc-900/60 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/50">
                              {comment.text}
                            </p>
                          </div>
                        </div>

                        {/* Existing Replies or Answers */}
                        {comment.replies && comment.replies.length > 0 && (
                          <div className="pl-6 md:pl-10 flex flex-col gap-3 border-l-2 border-zinc-100 dark:border-zinc-800 ml-4 mt-1">
                            {comment.replies.map((rep, rIdx) => (
                              <div key={rIdx} className="flex gap-2.5 items-start bg-zinc-50/50 dark:bg-zinc-800/20 p-3 rounded-xl border border-zinc-100/80 dark:border-zinc-800 shadow-inner">
                                <div className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-xs flex-shrink-0">
                                  {rep.avatar || "👤"}
                                </div>
                                <div>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[10px] font-bold text-zinc-800 dark:text-zinc-200">{rep.user}</span>
                                    {rep.role === "creator" && <span className="text-[8px] bg-amber-500/10 text-amber-600 font-extrabold px-1 rounded border border-amber-500/25">👑 CREATOR</span>}
                                    {rep.role === "moderator" && <span className="text-[8px] bg-indigo-500/10 text-indigo-600 font-extrabold px-1 rounded border border-indigo-500/25">🛡️ TEACHER</span>}
                                  </div>
                                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">{rep.text}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Interactive actions */}
                        <div className="flex justify-end pt-1">
                          {isReplying ? (
                            <div className="w-full flex flex-col gap-2 bg-zinc-50 dark:bg-zinc-800/40 p-3.5 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800">
                              <textarea
                                value={replyText[comment.id] || ""}
                                onChange={e => setReplyText(prev => ({ ...prev, [comment.id]: e.target.value }))}
                                placeholder="மாணவருக்கு தமிழ் வழியில் தெளிவான விளக்கம் எழுதுங்கள்..."
                                rows={3}
                                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-750 rounded-xl p-3 text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all shadow-sm"
                                autoFocus
                              />
                              <div className="flex justify-end gap-2.5">
                                <button
                                  onClick={() => setReplyingCommentId(null)}
                                  className="px-3 py-1.5 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold rounded-lg text-[10px] uppercase transition-all cursor-pointer"
                                >
                                  ரத்து செய்
                                </button>
                                <button
                                  onClick={() => handleClearDoubt(lessonId, comment.id)}
                                  className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-[10px] uppercase flex items-center gap-1 transition-all cursor-pointer shadow"
                                >
                                  பதில் அனுப்பு
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              {hasTeacherAnswer && (
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-extrabold bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 px-2.5 py-1 rounded-full flex items-center gap-1 mr-2">
                                  <Check className="w-3.5 h-3.5" />
                                  சந்தேகம் தீர்க்கப்பட்டது
                                </span>
                              )}
                              <button
                                onClick={() => {
                                  setReplyingCommentId(comment.id);
                                  setReplyText(prev => ({ ...prev, [comment.id]: "" }));
                                }}
                                className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl transition-all active:scale-95 cursor-pointer shadow-sm flex items-center gap-1"
                              >
                                <MessageSquare className="w-3 h-3" />
                                <span>{hasTeacherAnswer ? "கூடுதல் விளக்கம் அளி (Add Reply)" : "விளக்கமளி (Clear Doubt)"}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // LOGIN SCREEN
  return (
    <div className="w-full max-w-md mx-auto p-4 sm:p-6 pb-20 font-sans select-none animate-fadeIn">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-150 dark:border-zinc-800/80 shadow-2xl overflow-hidden relative">
        {/* Aesthetic lock cover banner */}
        <div className="bg-gradient-to-r from-red-600 via-rose-700 to-amber-600 p-8 text-center text-white relative">
          <div className="absolute right-3 top-3 opacity-15">
            <Shield className="w-24 h-24 rotate-12" />
          </div>
          <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-3xl mx-auto border border-white/20 mb-3 shadow-md backdrop-blur-sm">
            🛡️
          </div>
          <h1 className="text-base sm:text-lg font-black tracking-wider uppercase leading-tight font-serif">ஆசிரியர் / நிர்வாகி அரங்கம்</h1>
          <p className="text-[10px] text-red-100 font-medium tracking-wide mt-1 uppercase">Tamil வழியில் ஜப்பானிய மொழி கற்பித்தல்</p>
        </div>

        {/* Action Toggle Segments */}
        <div className="flex border-b border-zinc-100 dark:border-zinc-800/60 p-1 bg-zinc-50 dark:bg-zinc-950/40 m-4 rounded-xl">
          <button
            onClick={() => {
              setActiveTab("creator");
              setError("");
              setSuccess("");
              setEmail("");
              setOtp("");
              setPasscode("");
            }}
            className={`flex-1 py-2 text-center text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
              activeTab === "creator"
                ? "bg-white dark:bg-zinc-800 text-red-600 dark:text-red-400 shadow"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
            }`}
          >
            👑 CREATOR LOGIN
          </button>
          <button
            onClick={() => {
              setActiveTab("moderator");
              setError("");
              setSuccess("");
              setEmail("");
              setOtp("");
              setPasscode("");
            }}
            className={`flex-1 py-2 text-center text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
              activeTab === "moderator"
                ? "bg-white dark:bg-zinc-800 text-red-600 dark:text-red-400 shadow"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
            }`}
          >
            🛡️ MODERATOR LOGIN
          </button>
        </div>

        <div className="p-6 pt-2">
          {error && (
            <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs font-bold p-3.5 rounded-xl border border-red-200/50 dark:border-red-900/40 mb-4 animate-shake leading-relaxed">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold p-3.5 rounded-xl border border-emerald-200/50 dark:border-emerald-900/40 mb-4 animate-fadeIn">
              ✓ {success}
            </div>
          )}

          {/* SIMULATED EMAIL INBOX POPUP (Extremely cool & useful for testing) */}
          {simulatedInbox && (
            <div className="bg-zinc-900 text-zinc-100 p-4 rounded-xl border border-zinc-800 mb-5 relative animate-slideUp shadow-inner font-mono">
              <div className="flex items-center justify-between text-[9px] text-zinc-500 border-b border-zinc-800 pb-1.5 mb-2 font-bold uppercase tracking-wider">
                <span>📬 Simulated Creator Email Inbox</span>
                <span className="text-amber-500">New Message received</span>
              </div>
              <p className="text-[10px] text-zinc-400">To: <span className="text-zinc-200">{maskEmail("nanthan0165@gmail.com")}</span></p>
              <p className="text-[10px] text-zinc-400 mt-1">Subject: <span className="text-white font-extrabold">TamilNihongo Creator Verify OTP</span></p>
              <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800/60 mt-2 text-center select-text">
                <span className="text-xs text-zinc-500 uppercase font-bold tracking-widest block">Your verification code is</span>
                <span className="text-xl font-black text-amber-500 tracking-wider block mt-1 font-mono">{simulatedInbox}</span>
              </div>
            </div>
          )}

          {/* CREATOR SIGN IN FLOW */}
          {activeTab === "creator" && (
            <div className="flex flex-col gap-4">
              {!simulatedInbox ? (
                <form onSubmit={handleRequestCreatorOtp} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase">மின்னஞ்சல் முகவரி (Creator Email)</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="n*********@gmail.com"
                        className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-750 pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all shadow-inner"
                      />
                    </div>
                    <span className="text-[9px] text-zinc-400 dark:text-zinc-500 mt-1 leading-relaxed">
                      * குறிப்பு: Creator login-க்கு நியமிக்கப்பட்ட Creator மின்னஞ்சல் மட்டுமே அனுமதிக்கப்படும். (Only the registered Creator email is allowed.)
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider transition-all active:scale-97 cursor-pointer shadow-sm flex items-center justify-center gap-1"
                  >
                    {loading ? "அனுப்பப்படுகிறது..." : "OTP பெற்றிடு (Get OTP)"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyCreatorOtp} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase">OTP சரிபார்ப்பு குறியீடு (Verify OTP)</label>
                      <button
                        type="button"
                        onClick={() => setSimulatedInbox(null)}
                        className="text-[9px] text-red-600 hover:underline font-bold"
                      >
                        மின்னஞ்சல் மாற்று (Change email)
                      </button>
                    </div>
                    <div className="relative">
                      <Key className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        maxLength={6}
                        required
                        value={otp}
                        onChange={e => setOtp(e.target.value.replace(/\D/g, ""))}
                        placeholder="6-இலக்க OTP எண்"
                        className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-750 pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all shadow-inner tracking-widest text-center font-bold font-mono"
                      />
                    </div>
                    <span className="text-[9px] text-amber-600 dark:text-amber-400 mt-1 font-semibold">
                      விளக்கம்: உங்கள் சோதனைக் குறியீடு மேலே உள்ள கருப்பு பெட்டியில் காட்டப்பட்டுள்ளது.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-black py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider transition-all active:scale-97 cursor-pointer shadow-sm"
                  >
                    {loading ? "சரிபார்க்கப்படுகிறது..." : "நுழைந்திடு (Verify & Sign In)"}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* MODERATOR SIGN IN FLOW */}
          {activeTab === "moderator" && (
            <form onSubmit={handleModeratorLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase">ஆசிரியர் மின்னஞ்சல் (Moderator Email)</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="teacher@nihongotamil.com"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-750 pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all shadow-inner"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase">கடவுச்சொல் (Passcode)</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={passcode}
                    onChange={e => setPasscode(e.target.value)}
                    placeholder="ஆசிரியர் கடவுச்சொல்"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-750 pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all shadow-inner"
                  />
                </div>
                <span className="text-[9px] text-zinc-400 dark:text-zinc-500 mt-1 leading-relaxed">
                  * குறிப்பு: உங்களின் நியமன மின்னஞ்சல் மற்றும் Creator தந்த Passcode கொண்டு உள்நுழையவும்.
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider transition-all active:scale-97 cursor-pointer shadow-sm"
              >
                {loading ? "உள்நுழைகிறது..." : "ஆசிரியர் உள்நுழைவு"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
