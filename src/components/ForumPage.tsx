import React, { useState, useEffect } from "react";
import { 
  MessageSquare, MessageCircle, Send, ThumbsUp, Search, Filter, 
  Tag, Sparkles, Pin, Trash2, PlusCircle, AlertCircle, BookOpen, Loader2 
} from "lucide-react";
import { Lesson, LessonComment } from "../data/lessons";

interface ForumPageProps {
  lessons: Lesson[];
  currentUser: any;
  userName: string;
  userAvatar: string;
  onRequestLogin: () => void;
}

interface ForumPost {
  lessonId: string;
  comment: LessonComment & { timestamp?: string; replies?: any[] };
}

export function ForumPage({
  lessons,
  currentUser,
  userName,
  userAvatar,
  onRequestLogin
}: ForumPageProps) {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLessonId, setSelectedLessonId] = useState("All");
  const [isNewPostOpen, setIsNewPostOpen] = useState(false);
  
  // New post form state
  const [newPostText, setNewPostText] = useState("");
  const [newPostCategory, setNewPostCategory] = useState("💬 பொதுவான உரையாடல் (General)");
  const [newPostLessonId, setNewPostLessonId] = useState("");

  // Reply states
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const getUserBadge = (user: string, email?: string, role?: string) => {
    if (role === "creator" || email === "nanthan0165@gmail.com") {
      return {
        label: "உருவாக்குபவர் (Creator)",
        className: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 border border-red-200/40 font-extrabold",
        icon: "👑"
      };
    }
    if (role === "moderator") {
      return {
        label: "ஆசிரியர் (Teacher)",
        className: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200/40 font-extrabold",
        icon: "🛡️"
      };
    }

    // Count participation dynamically in posts
    let totalPostsCount = 0;
    posts.forEach(p => {
      // Check if they are the author of the main comment
      if (p.comment.user === user || (email && p.comment.email === email)) {
        totalPostsCount++;
      }
      // Check if they are the author of any reply
      if (p.comment.replies) {
        p.comment.replies.forEach(r => {
          if (r.user === user || (email && r.email === email)) {
            totalPostsCount++;
          }
        });
      }
    });

    // Make it look full and dynamic even for pre-loaded comments based on a stable hash
    if (totalPostsCount === 0) {
      totalPostsCount = ((user.charCodeAt(0) + user.length) % 5) + 1; // 1 to 5
    }

    if (totalPostsCount >= 5) {
      return {
        label: `பங்களிப்பாளர் (Gold Contributor | Lvl 3)`,
        className: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/40 font-extrabold",
        icon: "🔥"
      };
    } else if (totalPostsCount >= 3) {
      return {
        label: `பங்களிப்பாளர் (Contributor | Lvl 2)`,
        className: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400 border border-indigo-200/40 font-extrabold",
        icon: "⭐"
      };
    } else {
      return {
        label: `மாணவர் (Student | Lvl 1)`,
        className: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200/30",
        icon: "📖"
      };
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [currentUser]);

  // Default new post lesson ID to the first lesson
  useEffect(() => {
    if (lessons.length > 0) {
      setNewPostLessonId(lessons[0].id);
    }
  }, [lessons]);

  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/all-comments");
      if (res.ok) {
        const data = await res.json();
        setPosts(data.comments || []);
      }
    } catch (e) {
      console.error("Error fetching forum posts:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim() || !newPostLessonId) return;

    const payload = {
      user: userName,
      avatar: userAvatar,
      text: newPostText.trim(),
      email: currentUser?.email || "",
      category: newPostCategory
    };

    try {
      const res = await fetch(`/api/comments/${newPostLessonId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setNewPostText("");
        setIsNewPostOpen(false);
        fetchPosts();
      }
    } catch (err) {
      console.error("Error creating forum post:", err);
    }
  };

  const handleAddReply = async (lessonId: string, commentId: string) => {
    if (!replyText.trim()) return;

    try {
      const res = await fetch(`/api/comments/${lessonId}/${commentId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: userName,
          avatar: userAvatar,
          text: replyText.trim(),
          email: currentUser?.email || ""
        })
      });
      if (res.ok) {
        setReplyText("");
        setReplyingToId(null);
        fetchPosts();
      }
    } catch (err) {
      console.error("Error adding reply in forum:", err);
    }
  };

  const handleLikeComment = async (lessonId: string, commentId: string) => {
    if (!currentUser) {
      onRequestLogin();
      return;
    }
    try {
      const res = await fetch(`/api/comments/${lessonId}/${commentId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: currentUser.email })
      });
      if (res.ok) {
        fetchPosts();
      }
    } catch (err) {
      console.error("Error liking comment in forum:", err);
    }
  };

  const formatTime = (tsStr?: string) => {
    if (!tsStr) return "Just now";
    const date = new Date(tsStr);
    return date.toLocaleString("ta-IN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "short"
    });
  };

  const getLessonTitle = (id: string) => {
    const l = lessons.find(x => x.id === id);
    return l ? l.title : id;
  };

  // Filter posts
  const filteredPosts = posts.filter(p => {
    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const textMatch = p.comment.text?.toLowerCase().includes(query);
      const userMatch = p.comment.user?.toLowerCase().includes(query);
      const catMatch = p.comment.category?.toLowerCase().includes(query);
      const lessonMatch = getLessonTitle(p.lessonId).toLowerCase().includes(query);
      if (!textMatch && !userMatch && !catMatch && !lessonMatch) return false;
    }

    // Category filter
    if (selectedCategory !== "All") {
      if (selectedCategory === "Doubt") {
        if (!p.comment.category?.includes("சந்தேகம்") && !p.comment.category?.includes("Question") && !p.comment.category?.includes("Doubt")) return false;
      } else if (selectedCategory === "General") {
        if (!p.comment.category?.includes("பொது") && !p.comment.category?.includes("General") && p.comment.category) return false;
      } else if (selectedCategory === "Suggestion") {
        if (!p.comment.category?.includes("யோசனை") && !p.comment.category?.includes("Suggestion") && !p.comment.category?.includes("Idea")) return false;
      } else if (selectedCategory === "Announcement") {
        if (!p.comment.category?.includes("அறிவிப்பு") && !p.comment.category?.includes("Announcement")) return false;
      }
    }

    // Lesson filter
    if (selectedLessonId !== "All") {
      if (p.lessonId !== selectedLessonId) return false;
    }

    return true;
  });

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-12">
      {/* Read-only notification for Guests */}
      {!currentUser && (
        <div className="bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 px-5 py-4 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs font-sans">
          <div className="flex items-start gap-3">
            <span className="text-xl select-none">📢</span>
            <div>
              <p className="font-extrabold text-amber-800 dark:text-amber-200">பார்வையாளர் பயன்முறை (Guest View Mode)</p>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-0.5 leading-relaxed">
                நீங்கள் தற்போது பார்வையாளராக மன்றத்தைப் பார்க்கிறீர்கள். விவாதங்களில் கலந்துகொள்ளவும், கேள்விகள் கேட்கவும் மற்றும் பதில் அளிக்க தயவுசெய்து உள்நுழையவும்.
              </p>
            </div>
          </div>
          <button
            onClick={onRequestLogin}
            className="flex-shrink-0 bg-red-600 hover:bg-red-500 text-white font-extrabold px-4 py-2 rounded-xl hover:scale-105 active:scale-95 transition-all text-xs shadow-sm cursor-pointer"
          >
            உள்நுழைக (Sign In / Register)
          </button>
        </div>
      )}

      {/* Forum Header Banner */}
      <div className="relative bg-gradient-to-r from-red-600 to-rose-600 rounded-3xl p-6 sm:p-8 text-white overflow-hidden shadow-lg shadow-red-600/10">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-6 translate-x-6">
          <MessageSquare className="w-64 h-64" />
        </div>
        <div className="relative z-10 max-w-xl">
          <span className="bg-white/20 text-[10px] font-extrabold tracking-widest uppercase px-2.5 py-1 rounded-full border border-white/10">
            💬 கலந்துரையாடல் கூடம் (Learning Hub)
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-3">
            தமிழ்-ஜப்பானிய விவாத மன்றம்
          </h1>
          <p className="text-xs sm:text-sm text-white/90 font-medium mt-2 leading-relaxed">
            ஜப்பானிய மொழி கற்கும் மற்ற தமிழர்களுடன் உங்கள் சந்தேகங்களைப் பகிர்ந்து கொள்ளுங்கள், விவாதியுங்கள் மற்றும் ஒன்றாகக் கற்று முன்னேறுங்கள்!
          </p>
        </div>
      </div>

      {/* Control Panel: search, filter & create post button */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3.5" />
          <input
            type="text"
            placeholder="மன்றத் தலைப்பு, கேள்வி அல்லது பயனர் தேடு..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-9 pr-4 py-3 text-xs sm:text-sm text-zinc-800 dark:text-white outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/15 transition-all shadow-sm font-sans"
          />
        </div>

        {/* Lesson Filter */}
        <div>
          <select
            value={selectedLessonId}
            onChange={(e) => setSelectedLessonId(e.target.value)}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-3 text-xs font-bold text-zinc-700 dark:text-zinc-300 outline-none focus:border-red-500 transition-all shadow-sm font-sans cursor-pointer"
          >
            <option value="All">அனைத்துப் பாடங்களும் (All Lessons)</option>
            {lessons.map(l => (
              <option key={l.id} value={l.id}>
                {l.title.length > 25 ? `${l.title.substring(0, 25)}...` : l.title}
              </option>
            ))}
          </select>
        </div>

        {/* Start discussion button */}
        <button
          onClick={() => {
            if (!currentUser) {
              onRequestLogin();
            } else {
              setIsNewPostOpen(!isNewPostOpen);
            }
          }}
          className="w-full bg-zinc-900 hover:bg-zinc-800 dark:bg-red-600 dark:hover:bg-red-500 text-white font-extrabold px-4 py-3 rounded-xl text-xs flex items-center justify-center gap-2 hover:scale-102 active:scale-98 transition-all cursor-pointer shadow"
        >
          <PlusCircle className="w-4 h-4" />
          <span>புதிய கேள்வி (New Post)</span>
        </button>
      </div>

      {/* New Post Form Drawer/Accordion */}
      {isNewPostOpen && (
        <form 
          onSubmit={handleCreatePost} 
          className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-red-200/40 dark:border-red-900/20 flex flex-col gap-4 animate-slide-up shadow-md"
        >
          <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800/60 pb-3">
            <Sparkles className="w-4 h-4 text-red-500" />
            <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">
              புதிய விவாதத்தைத் தொடங்குங்கள்
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Lesson selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-zinc-400 font-extrabold uppercase">தொடர்புடைய பாடம் (Related Lesson)</label>
              <select
                value={newPostLessonId}
                onChange={(e) => setNewPostLessonId(e.target.value)}
                className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2.5 text-xs font-bold text-zinc-700 dark:text-zinc-300 outline-none focus:border-red-500"
              >
                {lessons.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Category Selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-zinc-400 font-extrabold uppercase">பிரிவு (Category)</label>
              <select
                value={newPostCategory}
                onChange={(e) => setNewPostCategory(e.target.value)}
                className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-2.5 text-xs font-bold text-zinc-700 dark:text-zinc-300 outline-none focus:border-red-500"
              >
                <option value="💬 பொதுவான உரையாடல் (General)">💬 பொதுவான உரையாடல் (General)</option>
                <option value="❓ சந்தேகம் / கேள்வி (Question)">❓ சந்தேகம் / கேள்வி (Question)</option>
                <option value="💡 புதிய யோசனை (Suggestion)">💡 புதிய யோசனை (Suggestion)</option>
                {currentUser?.email === "nanthan0165@gmail.com" && (
                  <option value="📢 அறிவிப்பு (Announcement)">📢 அறிவிப்பு (Announcement)</option>
                )}
              </select>
            </div>
          </div>

          {/* Post content textarea */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-zinc-400 font-extrabold uppercase">உங்கள் கேள்வி அல்லது கருத்து (Your Message)</label>
            <textarea
              placeholder="உங்கள் சந்தேகத்தை அல்லது தகவலை விரிவாக இங்கு எழுதவும்..."
              value={newPostText}
              onChange={(e) => setNewPostText(e.target.value)}
              required
              rows={4}
              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-3 text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 font-sans shadow-inner"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
            <button
              type="button"
              onClick={() => setIsNewPostOpen(false)}
              className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-bold rounded-xl text-xs transition-all cursor-pointer font-sans"
            >
              ரத்து (Cancel)
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-xl text-xs shadow-md shadow-red-600/20 cursor-pointer hover:scale-103 active:scale-97 transition-all font-sans"
            >
              பதிவு செய் (Submit Topic)
            </button>
          </div>
        </form>
      )}

      {/* Filter Category Tabs */}
      <div className="flex gap-1.5 flex-wrap border-b border-zinc-100 dark:border-zinc-800 pb-3">
        {[
          { id: "All", label: "அனைத்தும் (All Posts)" },
          { id: "Doubt", label: "❓ கேள்விகள்" },
          { id: "General", label: "💬 பொது" },
          { id: "Suggestion", label: "💡 யோசனைகள்" },
          { id: "Announcement", label: "📢 அறிவிப்புகள்" }
        ].map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`text-xs px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition-all ${
                isActive
                  ? "bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30 shadow-sm"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Main Forum Posts List */}
      <div className="flex flex-col gap-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-2">
            <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
            <span className="text-xs text-zinc-400 font-bold font-mono">விவாதங்களை ஏற்றிவருகிறது (Loading forum)...</span>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200/50 dark:border-zinc-800/40 rounded-2xl p-12 text-center text-zinc-400 dark:text-zinc-500 flex flex-col items-center gap-2 font-sans">
            <AlertCircle className="w-10 h-10 text-zinc-350" />
            <h4 className="font-extrabold text-sm text-zinc-800 dark:text-zinc-200">விவாதங்கள் எதுவும் இல்லை</h4>
            <p className="text-xs max-w-xs mx-auto leading-relaxed">
              தேடப்பட்ட பகுதியில் விவாதங்கள் ஏதும் இல்லை. ஒரு புதிய கேள்வியைப் பதிவிட்டு விவாதத்தைத் தொடங்குங்கள்!
            </p>
          </div>
        ) : (
          filteredPosts.map((post, index) => {
            const commentId = post.comment.id || index.toString();
            const isReplying = replyingToId === commentId;
            const isLikedByMe = currentUser?.email && post.comment.likedBy?.map(x => x.toLowerCase()).includes(currentUser.email.toLowerCase());
            const isPinned = !!post.comment.pinned;

            return (
              <div 
                key={commentId}
                className={`flex flex-col gap-3 p-5 rounded-2xl border ${
                  isPinned
                    ? "bg-amber-50/50 dark:bg-amber-950/10 border-amber-200/50 dark:border-amber-900/20 shadow-sm"
                    : "bg-white dark:bg-zinc-900 border-zinc-150 dark:border-zinc-800/70 shadow-sm"
                } transition-all`}
              >
                {/* Header info showing which lesson */}
                <div className="flex justify-between items-center border-b border-zinc-100/50 dark:border-zinc-800/40 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                    <span className="text-[10px] text-red-600 dark:text-red-400 font-black uppercase tracking-wider font-mono">
                      பாடம்: {getLessonTitle(post.lessonId)}
                    </span>
                  </div>
                  <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-[8px] font-extrabold tracking-widest uppercase px-2 py-0.5 rounded border border-zinc-200/40 dark:border-zinc-700/40">
                    {post.comment.category || "💬 பொது"}
                  </span>
                </div>

                {/* Main post body */}
                <div className="flex gap-3 items-start mt-1">
                  <div className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-750/30 flex items-center justify-center text-lg flex-shrink-0">
                    {post.comment.avatar || "👤"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-black text-zinc-800 dark:text-zinc-200">
                        {post.comment.user}
                      </span>
                      {(() => {
                        const badge = getUserBadge(post.comment.user, post.comment.email, post.comment.role);
                        return (
                          <span className={`text-[8px] px-1.5 py-0.5 rounded flex items-center gap-1 shadow-sm ${badge.className}`}>
                            <span>{badge.icon}</span>
                            <span>{badge.label}</span>
                          </span>
                        );
                      })()}
                      <span className="text-[9px] text-zinc-400 dark:text-zinc-500 font-sans ml-auto">
                        {formatTime(post.comment.timestamp)}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 mt-2 font-sans leading-relaxed whitespace-pre-wrap">
                      {post.comment.text}
                    </p>

                    {/* Interactions footer */}
                    <div className="flex items-center gap-4 mt-4 pt-2.5 border-t border-zinc-100/30 dark:border-zinc-800/30">
                      <button
                        type="button"
                        onClick={() => handleLikeComment(post.lessonId, commentId)}
                        className={`flex items-center gap-1.5 text-[10px] font-bold transition-all cursor-pointer ${
                          isLikedByMe
                            ? "text-red-600 dark:text-red-400 scale-105"
                            : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                        }`}
                      >
                        <ThumbsUp className={`w-3 h-3 ${isLikedByMe ? "fill-current" : ""}`} />
                        <span>{post.comment.likes || 0}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!currentUser) {
                            onRequestLogin();
                          } else if (isReplying) {
                            setReplyingToId(null);
                          } else {
                            setReplyingToId(commentId);
                          }
                        }}
                        className="flex items-center gap-1.5 text-[10px] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 font-bold cursor-pointer"
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>பதில் அளி ({post.comment.replies?.length || 0})</span>
                      </button>

                      {isPinned && (
                        <span className="flex items-center gap-1 text-[9px] text-amber-500 font-extrabold ml-auto font-sans">
                          <Pin className="w-3 h-3 fill-current" />
                          <span>முதன்மையாக்கப்பட்டது (Pinned)</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Reply Form */}
                {isReplying && (
                  <div className="mt-2 pl-12 flex flex-col gap-2 animate-slide-up border-t border-zinc-100 dark:border-zinc-800/30 pt-3">
                    <textarea
                      placeholder="உங்கள் பதிலை அல்லது யோசனையை விரிவாக இங்கு எழுதவும்..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="w-full min-h-[60px] bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-3 text-xs text-zinc-850 dark:text-white outline-none focus:border-red-500 font-sans shadow-inner"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReplyingToId(null)}
                        className="px-3.5 py-1.5 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-bold rounded-lg text-[10px] transition-all cursor-pointer font-sans"
                      >
                        ரத்து (Cancel)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddReply(post.lessonId, commentId)}
                        className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-lg text-[10px] shadow cursor-pointer transition-all font-sans"
                      >
                        பதில் போடு (Reply)
                      </button>
                    </div>
                  </div>
                )}

                {/* Answers / Replies under this discussion thread */}
                {((post.comment.replies && post.comment.replies.length > 0) || post.comment.reply) && (
                  <div className="mt-2 pl-12 flex flex-col gap-2.5 bg-zinc-50/50 dark:bg-zinc-850/20 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800/50">
                    <span className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider font-sans mb-1 block">
                      பதில்கள் ({ (post.comment.replies?.length || 0) + (post.comment.reply ? 1 : 0) })
                    </span>

                    {post.comment.reply && (
                      <div className="p-3 bg-red-50/30 dark:bg-red-950/10 rounded-xl border border-red-100/25 flex gap-2.5 items-start">
                        <div className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-950/30 border border-red-200/30 flex items-center justify-center text-xs flex-shrink-0 select-none">
                          👑
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-black text-red-700 dark:text-red-400">உருவாக்குபவர் (Creator)</span>
                            <span className="text-[7px] bg-red-200/50 text-red-800 dark:bg-red-950/60 dark:text-red-300 font-bold px-1 rounded uppercase">ADMIN</span>
                          </div>
                          <p className="text-xs text-zinc-700 dark:text-zinc-300 mt-1 font-sans leading-relaxed">
                            {post.comment.reply}
                          </p>
                        </div>
                      </div>
                    )}

                    {post.comment.replies && post.comment.replies.map((reply, rIdx) => (
                      <div 
                        key={rIdx} 
                        className={`p-3 rounded-xl border flex gap-2.5 items-start ${
                          reply.role === "creator" || reply.email === "nanthan0165@gmail.com"
                            ? "bg-red-50/40 dark:bg-red-950/10 border-red-100/25"
                            : reply.role === "moderator"
                            ? "bg-blue-50/40 dark:bg-blue-950/10 border-blue-100/25"
                            : "bg-white dark:bg-zinc-900 border-zinc-150/50 dark:border-zinc-800/60"
                        }`}
                      >
                        <div className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-750/30 flex items-center justify-center text-xs flex-shrink-0">
                          {reply.avatar || "👤"}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-black text-zinc-800 dark:text-zinc-200">{reply.user}</span>
                            {(() => {
                              const badge = getUserBadge(reply.user, reply.email, reply.role);
                              return (
                                <span className={`text-[7px] px-1 py-0.2 rounded flex items-center gap-0.5 shadow-sm ${badge.className}`}>
                                  <span>{badge.icon}</span>
                                  <span>{badge.label}</span>
                                </span>
                              );
                            })()}
                            {reply.timestamp && (
                              <span className="text-[8px] text-zinc-400 ml-auto font-sans">
                                {formatTime(reply.timestamp)}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1 font-sans leading-relaxed">
                            {reply.text}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
