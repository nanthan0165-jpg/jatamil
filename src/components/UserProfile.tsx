import React, { useState, useEffect } from "react";
import { 
  User, Award, Flame, BookOpen, CheckCircle2, Bookmark, Globe, 
  Settings, LogOut, ShieldAlert, Bell, BellOff, RefreshCw, Palette, Activity, BookOpenCheck
} from "lucide-react";
import { Lesson, LESSONS } from "../data/lessons";

const maskEmail = (emailStr?: string) => {
  if (!emailStr) return "";
  const parts = emailStr.split("@");
  if (parts.length !== 2) return emailStr;
  const [local, domain] = parts;
  if (local.length <= 3) return `***@${domain}`;
  return `${local.substring(0, 3)}***@${domain}`;
};

interface UserProfileProps {
  xp: number;
  setXp: (xp: number | ((prev: number) => number)) => void;
  streak: number;
  setStreak: (s: number | ((prev: number) => number)) => void;
  learnedWords: string[];
  setLearnedWords: (words: string[] | ((prev: string[]) => string[])) => void;
  completedLessons: string[];
  setCompletedLessons: (lessons: string[] | ((prev: string[]) => string[])) => void;
  savedLessons: string[];
  setSavedLessons: (lessons: string[] | ((prev: string[]) => string[])) => void;
  userName: string;
  setUserName: (name: string) => void;
  userAvatar: string;
  setUserAvatar: (avatar: string) => void;
  jlptLevel: "N5" | "N4" | "N3" | "N2" | "N1";
  setJlptLevel: (level: "N5" | "N4" | "N3" | "N2" | "N1") => void;
  theme: "light" | "sakura";
  setTheme: (theme: "light" | "sakura") => void;
  currentUser: any;
  setCurrentUser: (user: any) => void;
  activeLesson: Lesson;
  setActiveLesson: (lesson: Lesson) => void;
  setActivePage: (page: "home" | "kana" | "quiz" | "vocab" | "kanji" | "grammar" | "profile") => void;
  logActivity: (icon: string, text: string) => void;
}

export function UserProfile({
  xp,
  setXp,
  streak,
  setStreak,
  learnedWords,
  setLearnedWords,
  completedLessons,
  setCompletedLessons,
  savedLessons,
  setSavedLessons,
  userName,
  setUserName,
  userAvatar,
  setUserAvatar,
  jlptLevel,
  setJlptLevel,
  theme,
  setTheme,
  currentUser,
  setCurrentUser,
  activeLesson,
  setActiveLesson,
  setActivePage,
  logActivity
}: UserProfileProps) {
  // Local Auth and Modal states
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSuccessMsg, setAuthSuccessMsg] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Local state for recent activity logs
  const [activityLogs, setActivityLogs] = useState<{ icon: string; text: string; ts: number }[]>([]);

  // Load logs on mount/change
  useEffect(() => {
    const savedLogs = localStorage.getItem("nt_logs");
    if (savedLogs) {
      try {
        try { setActivityLogs(JSON.parse(savedLogs)); } catch(e) { setActivityLogs([]); }
      } catch (e) {
        console.error("Failed to parse logs:", e);
      }
    }
  }, []);

  // Sync state reminders
  const [remindersEnabled, setRemindersEnabled] = useState(() => {
    return localStorage.getItem("nt_reminders_enabled") === "true";
  });
  const [reminderTime, setReminderTime] = useState(() => {
    return localStorage.getItem("nt_reminder_time") || "18:00";
  });

  // Calculate Gamified Level info
  const xpPerLevel = 200;
  const currentLvl = Math.floor(xp / xpPerLevel) + 1;
  const xpInCurrentLvl = xp % xpPerLevel;
  const progressPercent = Math.min(100, Math.floor((xpInCurrentLvl / xpPerLevel) * 100));
  const xpToNextLvl = xpPerLevel - xpInCurrentLvl;

  // Handle Login Submission
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccessMsg("");
    if (!authEmail.trim() || !authPassword) {
      setAuthError("மின்னஞ்சல் மற்றும் கடவுச்சொல்லை உள்ளிடவும்.");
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

        setCurrentUser(updatedUser);
        localStorage.setItem("nt_user", JSON.stringify(updatedUser));
        logActivity("🔑", "கணக்கில் வெற்றிகரமாக நுழைந்தார்.");

        // Sync back merged progress
        await fetch("/api/auth/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedUser)
        });

        setAuthSuccessMsg("உள்நுழைவு வெற்றியடைந்தது! ✅");
        setAuthEmail("");
        setAuthPassword("");
      } else {
        setAuthError(data.error || "உள்நுழைவதில் தோல்வி.");
      }
    } catch (err) {
      console.error(err);
      setAuthError("இணையத் தொடர்பு பிழை.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle Register Submission
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccessMsg("");
    if (!authEmail.trim() || !authPassword || !authName.trim()) {
      setAuthError("அனைத்து விவரங்களையும் பூர்த்தி செய்யவும்.");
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
          xp,
          streak,
          learnedWords,
          completedLessons,
          savedLessons,
          jlptLevel
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCurrentUser({
          email: authEmail.trim(),
          name: authName.trim(),
          avatar: userAvatar,
          jlptLevel,
          xp,
          streak,
          learnedWords,
          completedLessons,
          savedLessons
        });
        localStorage.setItem("nt_user", JSON.stringify({
          email: authEmail.trim(),
          name: authName.trim(),
          avatar: userAvatar,
          jlptLevel,
          xp,
          streak,
          learnedWords,
          completedLessons,
          savedLessons
        }));
        setAuthSuccessMsg("கணக்கு வெற்றிகரமாக உருவாக்கப்பட்டது! 🎉");
        logActivity("🚀", "புதிய கணக்கு வெற்றிகரமாக உருவாக்கப்பட்டது");
        setAuthEmail("");
        setAuthPassword("");
        setAuthName("");
      } else {
        setAuthError(data.error || "கணக்கு உருவாக்குவதில் பிழை.");
      }
    } catch (err) {
      console.error(err);
      setAuthError("இணையத் தொடர்பு பிழை.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    if (confirm("வெளியேற வேண்டுமா?")) {
      setCurrentUser(null);
      localStorage.removeItem("nt_user");
      logActivity("🚪", "கணக்கிலிருந்து வெளியேறினார்.");
    }
  };

  const handleReminderToggle = (checked: boolean) => {
    setRemindersEnabled(checked);
    localStorage.setItem("nt_reminders_enabled", checked ? "true" : "false");
    logActivity("🔔", checked ? "நினைவூட்டல் ஆன் செய்யப்பட்டது" : "நினைவூட்டல் ஆஃப் செய்யப்பட்டது");
  };

  const handleReminderTimeChange = (val: string) => {
    setReminderTime(val);
    localStorage.setItem("nt_reminder_time", val);
  };

  // Get matching saved lesson objects
  const savedLessonsData = LESSONS.filter(l => savedLessons.includes(l.id));

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 animate-fade-in font-sans">
      
      {/* Top Welcome Profile Card */}
      <div className="relative overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 shadow-sm">
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 dark:bg-red-500/10 rounded-full blur-3xl -mr-8 -mt-8" />
        
        {/* User avatar and Level Ring */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center shrink-0">
          <svg className="absolute w-full h-full transform -rotate-90">
            <circle cx="50%" cy="50%" r="42%" className="stroke-zinc-100 dark:stroke-zinc-800 fill-none" strokeWidth="6" />
            <circle 
              cx="50%" cy="50%" r="42%" 
              className="stroke-red-600 dark:stroke-red-500 fill-none transition-all duration-1000" 
              strokeWidth="6" 
              strokeDasharray="264"
              strokeDashoffset={264 - (264 * progressPercent) / 100}
              strokeLinecap="round"
            />
          </svg>
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-zinc-50 dark:bg-zinc-850 rounded-full border-4 border-white dark:border-zinc-900 flex items-center justify-center text-4xl sm:text-5xl shadow-inner relative z-10">
            {userAvatar}
          </div>
          <div className="absolute bottom-0 right-1 bg-gradient-to-tr from-red-600 to-rose-700 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border-2 border-white dark:border-zinc-900 shadow-md z-25">
            நிலை {currentLvl} (LVL)
          </div>
        </div>

        {/* User Stats detail */}
        <div className="flex-1 flex flex-col gap-3 text-center md:text-left min-w-0 w-full">
          <div>
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white truncate">
                {userName}
              </h2>
              {currentUser ? (
                <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-extrabold text-[9px] px-2 py-0.5 rounded-full border border-emerald-500/20 uppercase tracking-widest flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  மேகக்கணியுடன் இணைக்கப்பட்டது (Cloud Synced)
                </span>
              ) : (
                <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-extrabold text-[9px] px-2 py-0.5 rounded-full border border-zinc-200 dark:border-zinc-700 uppercase tracking-widest">
                  உள்ளூர் சேமிப்பு மட்டும் (Local-Only)
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-1">
              {currentUser ? maskEmail(currentUser.email) : "உள்நுழைந்து மேகக்கணியில் சேமிக்கவும் (Login to sync progress)"}
            </p>
          </div>

          {/* Progress bar to next level */}
          <div className="flex flex-col gap-1 w-full max-w-md">
            <div className="flex justify-between text-[10px] sm:text-xs font-bold text-zinc-400">
              <span>{xpInCurrentLvl} / {xpPerLevel} XP</span>
              <span>அடுத்த நிலை பெற இன்னும் {xpToNextLvl} XP தேவை</span>
            </div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-red-600 to-rose-600 h-full rounded-full transition-all duration-1000"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Gamified Stats Panel */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        {/* XP */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl shadow-sm flex flex-col items-center justify-center gap-1 text-center group hover:scale-[1.02] transition-transform">
          <span className="text-3xl filter drop-shadow">🪙</span>
          <span className="text-xs font-extrabold text-zinc-400 uppercase tracking-wider">மொத்த புள்ளிகள்</span>
          <span className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white font-mono">{xp} XP</span>
        </div>

        {/* Streak */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl shadow-sm flex flex-col items-center justify-center gap-1 text-center group hover:scale-[1.02] transition-transform">
          <span className="text-3xl animate-bounce">🔥</span>
          <span className="text-xs font-extrabold text-zinc-400 uppercase tracking-wider">தொடர் நாட்கள்</span>
          <span className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white font-mono">{streak} நாட்கள்</span>
        </div>

        {/* Words Learned */}
        <button 
          onClick={() => setActivePage("vocab")}
          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl shadow-sm flex flex-col items-center justify-center gap-1 text-center group hover:scale-[1.02] transition-transform cursor-pointer"
        >
          <span className="text-3xl">📚</span>
          <span className="text-xs font-extrabold text-zinc-400 uppercase tracking-wider">வார்த்தைகள்</span>
          <span className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white font-mono">{learnedWords.length} கற்றவை</span>
        </button>

        {/* Completed Lessons */}
        <button 
          onClick={() => setActivePage("home")}
          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl shadow-sm flex flex-col items-center justify-center gap-1 text-center group hover:scale-[1.02] transition-transform cursor-pointer"
        >
          <span className="text-3xl">🏆</span>
          <span className="text-xs font-extrabold text-zinc-400 uppercase tracking-wider">பாடங்கள்</span>
          <span className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white font-mono">{completedLessons.length} முடித்தவை</span>
        </button>

      </div>

      {/* Main split sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Column Left: Cloud Sync or Account Info & Customizations */}
        <div className="flex flex-col gap-6">
          
          {/* Cloud Sync Auth Board */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm flex flex-col gap-4">
            
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-red-600" />
                <span>மேகக்கணி கணக்கு (Cloud Account)</span>
              </h3>
              {currentUser && (
                <button
                  onClick={handleLogout}
                  className="text-red-500 hover:text-red-600 font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>வெளியேறு (Log Out)</span>
                </button>
              )}
            </div>

            {!currentUser ? (
              <div className="flex flex-col gap-4 animate-fade-in">
                <p className="text-xs text-zinc-500 leading-relaxed">
                  உங்கள் கற்றல் புள்ளிகள் (XP), படித்த பாடங்கள் மற்றும் சேமித்தவற்றை எந்தச் சாதனத்திலும் ஒத்திசைக்க ஒரு கணக்கை உருவாக்கவும் அல்லது உள்நுழையவும்.
                </p>

                <div className="grid grid-cols-2 gap-1 bg-zinc-100 dark:bg-zinc-850 p-1 rounded-xl">
                  <button
                    onClick={() => setAuthMode("login")}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      authMode === "login"
                        ? "bg-white dark:bg-zinc-800 text-red-600 dark:text-white shadow-sm"
                        : "text-zinc-500"
                    }`}
                  >
                    உள்நுழைக (Sign In)
                  </button>
                  <button
                    onClick={() => setAuthMode("register")}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      authMode === "register"
                        ? "bg-white dark:bg-zinc-800 text-red-600 dark:text-white shadow-sm"
                        : "text-zinc-500"
                    }`}
                  >
                    கணக்கு உருவாக்கு
                  </button>
                </div>

                {authError && (
                  <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 px-3 py-2 border border-red-200/50 rounded-xl">
                    ⚠️ {authError}
                  </div>
                )}

                {authSuccessMsg && (
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-2 border border-emerald-200/50 rounded-xl">
                    ✅ {authSuccessMsg}
                  </div>
                )}

                <form onSubmit={authMode === "login" ? handleLoginSubmit : handleRegisterSubmit} className="flex flex-col gap-3">
                  {authMode === "register" && (
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">
                        முழு பெயர் (Full Name)
                      </label>
                      <input
                        type="text"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="எ.கா. இளங்கோவன்"
                        className="w-full bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-750 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all"
                        required
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">
                      மின்னஞ்சல் (Email Address)
                    </label>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-750 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">
                      கடவுச்சொல் (Password)
                    </label>
                    <input
                      type="password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-750 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full bg-red-600 hover:bg-red-500 disabled:bg-zinc-400 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                  >
                    {authLoading ? (
                      <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    ) : (
                      <span>{authMode === "login" ? "உள்நுழை (Sign In)" : "கணக்கு உருவாக்கு (Register)"}</span>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex flex-col gap-3 p-4 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-750 flex items-center justify-center text-2xl shadow-inner shrink-0">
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
                </div>
                <div className="bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold p-2.5 rounded-xl border border-emerald-500/15 flex items-center gap-2 leading-relaxed">
                  <span className="flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  மேகக்கணியுடன் உங்கள் கற்றல் முன்னேற்றங்கள் தொடர்ந்து ஒத்திசைய வைக்கப்பட்டுள்ளன.
                </div>
              </div>
            )}
          </div>

          {/* Quick Info Settings: Avatar, Theme, and JLPT selection */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm flex flex-col gap-4">
            
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <Settings className="w-4 h-4 text-red-600" />
              <span>சுயவிவர அமைப்புகள் (Profile Settings)</span>
            </h3>

            {/* Profile Name Edit */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">
                கற்பவர் பெயர் (Learner Name)
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-750 rounded-xl px-3 py-2 text-xs font-bold text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all"
              />
            </div>

            {/* Custom Avatar Picker */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">
                அவதார் தேர்ந்தெடு (Select Avatar)
              </label>
              <div className="flex flex-wrap gap-2">
                {["🦊", "🐼", "🦁", "🐧", "🦄", "🐙", "🌸", "⭐", "🚀", "🎯"].map(avatar => (
                  <button
                    key={avatar}
                    onClick={() => setUserAvatar(avatar)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-base transition-all border cursor-pointer hover:scale-110 ${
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

            {/* Theme switcher */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                <Palette className="w-3.5 h-3.5" />
                <span>தீம் தேர்ந்தெடு (Select Theme)</span>
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: "light", label: "☀️ Light" },
                  { id: "sakura", label: "🌸 Sakura" }
                ].map(th => (
                  <button
                    key={th.id}
                    onClick={() => setTheme(th.id as any)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center justify-center gap-1 ${
                      theme === th.id
                        ? `${th.id === "light" ? "bg-amber-500 text-white" : "bg-pink-500 text-white"} border-transparent shadow`
                        : "bg-zinc-50 border-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:border-zinc-700 hover:border-red-400"
                    }`}
                  >
                    {th.label}
                  </button>
                ))}
              </div>
            </div>

            {/* JLPT Selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">
                கற்பல் நிலை (JLPT level)
              </label>
              <div className="grid grid-cols-5 gap-1">
                {["N5", "N4", "N3", "N2", "N1"].map(lvl => (
                  <button
                    key={lvl}
                    onClick={() => setJlptLevel(lvl as any)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                      jlptLevel === lvl
                        ? "bg-red-600 border-transparent text-white shadow-sm"
                        : "bg-zinc-50 border-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:border-zinc-700 hover:border-red-400"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Daily study reminders toggle */}
            <div className="flex flex-col gap-3 border border-zinc-150 dark:border-zinc-800/80 p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-850/50">
              <div className="flex items-center justify-between">
                <div className="flex-1 pr-2">
                  <h4 className="text-xs font-extrabold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1">
                    {remindersEnabled ? <Bell className="w-3.5 h-3.5 text-red-500 animate-bounce" /> : <BellOff className="w-3.5 h-3.5 text-zinc-400" />}
                    <span>தினசரி நினைவூட்டல் (Reminders)</span>
                  </h4>
                  <p className="text-[9px] text-zinc-400 mt-0.5 leading-relaxed">
                    தினமும் நீங்கள் படிப்பதற்கான நினைவூட்டல் அறிவிப்புகளைப் பெறுக.
                  </p>
                </div>
                
                <button
                  type="button"
                  onClick={() => handleReminderToggle(!remindersEnabled)}
                  className={`w-10 h-5.5 flex items-center rounded-full p-0.5 cursor-pointer transition-colors duration-300 shrink-0 ${
                    remindersEnabled ? "bg-red-600" : "bg-zinc-300 dark:bg-zinc-700"
                  }`}
                >
                  <div
                    className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform transition-transform duration-300 ${
                      remindersEnabled ? "translate-x-4.5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {remindersEnabled && (
                <div className="flex items-center justify-between gap-4 pt-2 border-t border-zinc-200/50 dark:border-zinc-850">
                  <span className="text-[9px] font-extrabold text-zinc-400 uppercase tracking-wider">நினைவூட்டும் நேரம்:</span>
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => handleReminderTimeChange(e.target.value)}
                    className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-1 text-xs font-bold text-zinc-900 dark:text-white cursor-pointer"
                  />
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Column Right: Saved Lessons & Recent Activity Logs */}
        <div className="flex flex-col gap-6">
          
          {/* Saved Lessons */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm flex flex-col gap-4">
            
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <Bookmark className="w-4 h-4 text-red-600" />
              <span>சேமித்த பாடங்கள் ({savedLessonsData.length})</span>
            </h3>

            {savedLessonsData.length === 0 ? (
              <div className="text-center py-8 text-zinc-400 flex flex-col items-center gap-1">
                <span className="text-3xl">🔖</span>
                <p className="text-xs font-bold">சேமித்த பாடங்கள் எதுவும் இல்லை.</p>
                <p className="text-[10px]">பாடங்களின் பக்கத்தில் புக்மார்க் குறியை அழுத்திப் பாடங்களைச் சேமியுங்கள்!</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
                {savedLessonsData.map(l => (
                  <button
                    key={l.id}
                    onClick={() => {
                      setActiveLesson(l);
                      setJlptLevel(l.level as any);
                      setActivePage("home");
                    }}
                    className="w-full bg-zinc-50 dark:bg-zinc-850 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-750/50 p-3 rounded-2xl flex items-center justify-between text-left transition-all hover:scale-[1.01] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 font-extrabold text-[8px] px-1.5 py-0.5 rounded uppercase tracking-wider">
                          {l.level}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider font-mono">
                          {l.author}
                        </span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-extrabold text-zinc-900 dark:text-white truncate mt-1">
                        {l.title}
                      </h4>
                    </div>
                    <span className="text-xs">👉</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity Log */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm flex flex-col gap-4">
            
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <Activity className="w-4 h-4 text-red-600" />
              <span>சமீபத்திய செயல்பாடு (Recent Activities)</span>
            </h3>

            {activityLogs.length === 0 ? (
              <div className="text-center py-8 text-zinc-400 flex flex-col items-center gap-1">
                <span className="text-3xl">⏳</span>
                <p className="text-xs font-bold">சமீபத்திய செயல்பாடுகள் எதுவும் இல்லை.</p>
                <p className="text-[10px]">வார்த்தைகளைக் கற்கத் தொடங்கி உங்கள் அடைவுகளைப் பெறுங்கள்!</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
                {activityLogs.map((log, idx) => (
                  <div 
                    key={idx}
                    className="flex items-start gap-3 p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-850/60 bg-zinc-50/50 dark:bg-zinc-850/20 text-xs text-zinc-700 dark:text-zinc-300"
                  >
                    <div className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-sm shrink-0">
                      {log.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-zinc-800 dark:text-zinc-200">
                        {log.text}
                      </p>
                      <span className="text-[9px] text-zinc-400 font-mono mt-0.5 block">
                        {new Date(log.ts).toLocaleString("ta-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit"
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
