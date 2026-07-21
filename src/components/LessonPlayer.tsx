import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, SkipForward, SkipBack, Volume2, Info, MessageSquare, Send, Award, Bookmark, Lock, MessageCircle, CornerDownRight, Loader2, Trash2, Eye, EyeOff, VolumeX, ChevronLeft, ChevronRight, ThumbsUp, Pin, Search, Filter, Tag, Sparkles, ChevronDown } from "lucide-react";
import { Lesson, LessonComment } from "../data/lessons";

interface LessonPlayerProps {
  lesson: Lesson;
  onLessonComplete: (xpGained: number) => void;
  onAddToLearned: (word: string) => void;
  learnedWords: string[];
  lessons: Lesson[];
  onSelectLesson: (lesson: Lesson) => void;
  completedLessons: string[];
  savedLessons: string[];
  onToggleSaveLesson: (id: string) => void;
  userName: string;
  userAvatar: string;
  currentUserEmail?: string;
  onRequestLogin?: () => void;
}

export function LessonPlayer({ 
  lesson, 
  onLessonComplete, 
  onAddToLearned, 
  learnedWords,
  lessons,
  onSelectLesson,
  completedLessons,
  savedLessons,
  onToggleSaveLesson,
  userName,
  userAvatar,
  currentUserEmail = "",
  onRequestLogin
}: LessonPlayerProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1); // 1 = 1x, 0.75 = slow, 1.2x = fast
  const [autoplay, setAutoplay] = useState(false);
  const [showComments, setShowShowComments] = useState(true);
  const [comments, setComments] = useState<LessonComment[]>([]);
  const [newCommentText, setNewCommentText] = useState("");
  const [completedSlides, setCompletedSlides] = useState<boolean[]>([]);
  const [lessonCompletedAwarded, setLessonCompletedAwarded] = useState(false);
  const [replyingToCommentId, setReplyingToCommentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isLoadingComments, setIsLoadingComments] = useState(false);

  // Community Forum States
  const [selectedCategory, setSelectedCategory] = useState("💬 பொதுவான உரையாடல் (General)");
  const [forumFilter, setForumFilter] = useState("All");
  const [forumSearch, setForumSearch] = useState("");

  // Smart Learning Tools States
  const [showRomaji, setShowRomaji] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [autoPronounce, setAutoPronounce] = useState(true);

  const autoplayTimerRef = useRef<NodeJS.Timeout | null>(null);

  const lessonIndex = lessons.findIndex(l => l.id === lesson.id);
  const isSaved = savedLessons.includes(lesson.id);
  const currentLessonFinished = completedLessons.includes(lesson.id) || 
    (completedSlides.length > 0 && completedSlides.every(Boolean));
  const isNextLocked = lessonIndex < lessons.length - 1 && !currentLessonFinished;

  const handlePrevLesson = () => {
    if (lessonIndex > 0) {
      onSelectLesson(lessons[lessonIndex - 1]);
    }
  };

  const handleNextLesson = () => {
    if (lessonIndex >= lessons.length - 1) return;
    if (isNextLocked) {
      alert("🔒 அடுத்த பாடத்தை அன்லாக் செய்ய, இந்த பாடத்தின் அனைத்து ஸ்லைடுகளையும் முழுமையாகப் பார்க்கவும்! (Complete all slides of this lesson first to unlock the next one!)");
      return;
    }
    onSelectLesson(lessons[lessonIndex + 1]);
  };

  // Load and sync comments with server
  const fetchAndSyncComments = async () => {
    setIsLoadingComments(true);
    try {
      const res = await fetch(`/api/comments/${lesson.id}`);
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments || []);
      } else {
        const saved = localStorage.getItem(`comments_${lesson.id}`);
        try {
          try { setComments(saved ? JSON.parse(saved) : []); } catch(e) { setComments([]); }
        } catch(e) { setComments([]); }
      }
    } catch (e) {
      console.error("Error fetching comments:", e);
      const saved = localStorage.getItem(`comments_${lesson.id}`);
      try { setComments(saved ? JSON.parse(saved) : []); } catch(e) { setComments([]); }
    } finally {
      setIsLoadingComments(false);
    }
  };

  const isCreatorOrModerator = (email?: string, name?: string) => {
    const isCurrentUser = (email && email === currentUserEmail) || (name && name === userName);
    const isCreatorEmail = email === "nanthan0165@gmail.com" || currentUserEmail === "nanthan0165@gmail.com";
    const isDefaultGuestName = name === "கற்பவர்";
    return !!(isCurrentUser || isCreatorEmail || isDefaultGuestName);
  };

  const canDeleteComments = () => {
    if (currentUserEmail === "nanthan0165@gmail.com") return true;
    try {
      const saved = localStorage.getItem("nt_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.role === "creator") return true;
        if (parsed.role === "moderator" && parsed.authorities?.deleteComments) return true;
      }
    } catch (e) {}
    return false;
  };

  const formatTime = (timestamp: any) => {
    if (!timestamp) return "Just now";
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) return "Just now";
      const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
      if (seconds < 60) return "இப்போது (Just now)";
      const minutes = Math.floor(seconds / 60);
      if (minutes < 60) return `${minutes} நிமிடங்களுக்கு முன் (${minutes}m ago)`;
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return `${hours} மணிநேரத்திற்கு முன் (${hours}h ago)`;
      const days = Math.floor(hours / 24);
      return `${days} நாட்களுக்கு முன் (${days}d ago)`;
    } catch (e) {
      return "Just now";
    }
  };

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

    // Count participation based on current list of comments + replies
    let totalPostsCount = 0;
    comments.forEach(c => {
      if (c.user === user || (email && c.email === email)) {
        totalPostsCount++;
      }
      if (c.replies) {
        c.replies.forEach(r => {
          if (r.user === user || (email && r.email === email)) {
            totalPostsCount++;
          }
        });
      }
    });

    // Hash as fallback so users get distinct statuses
    if (totalPostsCount === 0) {
      totalPostsCount = ((user.charCodeAt(0) + user.length) % 5) + 1; // 1 to 5
    }

    if (totalPostsCount >= 5) {
      return {
        label: "பங்களிப்பாளர் (Gold Contributor | Lvl 3)",
        className: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/40 font-extrabold",
        icon: "🔥"
      };
    } else if (totalPostsCount >= 3) {
      return {
        label: "பங்களிப்பாளர் (Contributor | Lvl 2)",
        className: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400 border border-indigo-200/40 font-extrabold",
        icon: "⭐"
      };
    } else {
      return {
        label: "மாணவர் (Student | Lvl 1)",
        className: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200/30",
        icon: "📖"
      };
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm("இந்தக் கருத்தை நீக்க வேண்டுமா? (Are you sure you want to delete this comment?)")) return;
    try {
      const res = await fetch(`/api/comments/${lesson.id}/${commentId}/delete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: currentUserEmail })
      });
      if (res.ok) {
        fetchAndSyncComments();
      } else {
        const errData = await res.json();
        alert(errData.error || "நீக்க முடியவில்லை. (Could not delete comment.)");
      }
    } catch (e) {
      console.error("Error deleting comment:", e);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    if (!currentUserEmail) {
      alert("தயவுசெய்து கருத்துக்களை ஆதரிக்க உள்நுழையவும்! (Please log in to upvote/like!)");
      return;
    }
    try {
      const res = await fetch(`/api/comments/${lesson.id}/${commentId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: currentUserEmail })
      });
      if (res.ok) {
        const data = await res.json();
        setComments(prev => prev.map(c => {
          if (c.id === commentId) {
            return { ...c, likes: data.likes, likedBy: data.likedBy };
          }
          return c;
        }));
      }
    } catch (e) {
      console.error("Error liking comment:", e);
    }
  };

  const handlePinComment = async (commentId: string) => {
    try {
      const res = await fetch(`/api/comments/${lesson.id}/${commentId}/pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: currentUserEmail })
      });
      if (res.ok) {
        const data = await res.json();
        setComments(prev => prev.map(c => {
          if (c.id === commentId) {
            return { ...c, pinned: data.pinned };
          }
          return c;
        }));
        fetchAndSyncComments();
      } else {
        const errData = await res.json();
        alert(errData.error || "முதன்ப்படுத்த முடியவில்லை. (Could not pin comment.)");
      }
    } catch (e) {
      console.error("Error pinning comment:", e);
    }
  };

  useEffect(() => {
    fetchAndSyncComments();
    setCurrentSlideIndex(0);
    setCompletedSlides(new Array(lesson.slides.length).fill(false));
    setLessonCompletedAwarded(false);
    setIsPlaying(false);
    setReplyingToCommentId(null);
    setReplyText("");
  }, [lesson]);

  // Speak function
  const speakJapanese = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    utterance.rate = 0.8 * playbackSpeed;
    window.speechSynthesis.speak(utterance);
  };

  const currentSlide = lesson.slides[currentSlideIndex];

  // Speak on slide change if playing or if autoPronounce is enabled
  useEffect(() => {
    if (currentSlide) {
      if (isPlaying || autoPronounce) {
        speakJapanese(currentSlide.jp);
      }
    }
  }, [currentSlideIndex]);

  // Track completed slides to award bonus
  useEffect(() => {
    if (completedSlides.length > 0 && !completedSlides[currentSlideIndex]) {
      setCompletedSlides(prev => {
        if (prev.length === 0) return prev;
        const updated = [...prev];
        updated[currentSlideIndex] = true;
        return updated;
      });
    }
  }, [currentSlideIndex, completedSlides[currentSlideIndex]]);

  // If all slides visited, award lesson complete bonus once
  useEffect(() => {
    if (completedSlides.length > 0 && completedSlides.every(Boolean) && !lessonCompletedAwarded) {
      setLessonCompletedAwarded(true);
      onLessonComplete(50); // Give 50 XP bonus for completing the lesson!
    }
  }, [completedSlides, lessonCompletedAwarded]);

  // Autoplay handler
  useEffect(() => {
    if (autoplayTimerRef.current) {
      clearInterval(autoplayTimerRef.current);
    }

    if (isPlaying && autoplay) {
      autoplayTimerRef.current = setInterval(() => {
        handleNext();
      }, 5000 / playbackSpeed);
    }

    return () => {
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
    };
  }, [isPlaying, autoplay, currentSlideIndex, playbackSpeed]);

  const handlePlayPause = () => {
    const nextState = !isPlaying;
    setIsPlaying(nextState);
    if (nextState && currentSlide) {
      speakJapanese(currentSlide.jp);
    } else {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    }
  };

  const handleNext = () => {
    if (currentSlideIndex < lesson.slides.length - 1) {
      setCurrentSlideIndex(prev => prev + 1);
    } else {
      setCurrentSlideIndex(0); // Loop
    }
  };

  const handlePrev = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(prev => prev - 1);
    } else {
      setCurrentSlideIndex(lesson.slides.length - 1); // Loop to end
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const payload = {
      user: userName,
      avatar: userAvatar,
      text: newCommentText.trim(),
      email: currentUserEmail,
      category: selectedCategory
    };

    try {
      const res = await fetch(`/api/comments/${lesson.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        fetchAndSyncComments();
        setNewCommentText("");
      } else {
        // Fallback
        const newComment: LessonComment = {
          id: `local_${Date.now()}`,
          user: userName,
          avatar: userAvatar,
          text: newCommentText.trim(),
          email: currentUserEmail,
          category: selectedCategory,
          likes: 0,
          likedBy: [],
          pinned: false
        };
        const updated = [newComment, ...comments];
        setComments(updated);
        localStorage.setItem(`comments_${lesson.id}`, JSON.stringify(updated));
        setNewCommentText("");
      }
    } catch (err) {
      console.error("Error adding comment:", err);
      // Fallback
      const newComment: LessonComment = {
        id: `local_${Date.now()}`,
        user: userName,
        avatar: userAvatar,
        text: newCommentText.trim(),
        email: currentUserEmail,
        category: selectedCategory,
        likes: 0,
        likedBy: [],
        pinned: false
      };
      const updated = [newComment, ...comments];
      setComments(updated);
      localStorage.setItem(`comments_${lesson.id}`, JSON.stringify(updated));
      setNewCommentText("");
    }
  };

  const handleAddReply = async (commentId: string) => {
    if (!replyText.trim()) return;

    try {
      const res = await fetch(`/api/comments/${lesson.id}/${commentId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: userName,
          avatar: userAvatar,
          text: replyText.trim(),
          email: currentUserEmail
        })
      });
      if (res.ok) {
        fetchAndSyncComments();
        setReplyText("");
        setReplyingToCommentId(null);
      } else {
        // Fallback - append local reply in UI
        const updated = comments.map(c => {
          const matched = c.id === commentId || (!c.id && comments.indexOf(c).toString() === commentId);
          if (matched) {
            const replies = c.replies || [];
            return {
              ...c,
              replies: [
                ...replies,
                {
                  user: userName,
                  avatar: userAvatar,
                  text: replyText.trim(),
                  timestamp: new Date().toISOString(),
                  email: currentUserEmail
                }
              ]
            };
          }
          return c;
        });
        setComments(updated);
        localStorage.setItem(`comments_${lesson.id}`, JSON.stringify(updated));
        setReplyText("");
        setReplyingToCommentId(null);
      }
    } catch (err) {
      console.error("Error adding reply:", err);
    }
  };

  const progressPercentage = ((currentSlideIndex + 1) / lesson.slides.length) * 100;

  return (
    <div className="flex flex-col gap-6" id="lesson_player_container">
      {/* Interactive YouTube-like Video Player */}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-zinc-950 shadow-xl border border-zinc-800 flex flex-col justify-between p-4 sm:p-6 group select-none">
        
        {/* Decorative background circle */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-red-600/10 blur-3xl pointer-events-none" />

        {/* Video Upper Header */}
        <div className="relative z-10 flex justify-between items-center text-white">
          <span className="text-xs font-mono font-bold tracking-widest uppercase bg-red-600/90 text-white px-2.5 py-1 rounded-full shadow-md animate-pulse">
            ● PLAYING LESSON
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-zinc-800 text-zinc-300 font-bold px-2 py-1 rounded border border-zinc-700">
              {currentSlideIndex + 1} / {lesson.slides.length} SLIDES
            </span>
          </div>
        </div>

        {/* Active Slide Center Area */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto px-4 py-2">
          {/* Japanese Text */}
          <h2 
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-wide cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 text-shadow-md font-serif"
            onClick={() => speakJapanese(currentSlide.jp)}
            title="தொட்டு ஒலி கேள் 🔊"
          >
            {currentSlide.jp}
          </h2>

          {/* Romaji helper */}
          {showRomaji ? (
            <p className="mt-3 text-zinc-400 font-mono text-sm sm:text-base tracking-widest font-semibold uppercase">
              {currentSlide.rom}
            </p>
          ) : (
            <button 
              onClick={() => setShowRomaji(true)}
              className="mt-3 text-zinc-600 hover:text-zinc-400 dark:text-zinc-500 dark:hover:text-zinc-350 font-mono text-xs tracking-widest uppercase transition-all cursor-pointer border border-zinc-800 px-3 py-1 rounded-full bg-zinc-950/40"
            >
              👀 ரோமாஜி காட்டு (Show Romaji)
            </button>
          )}

          {/* Tamil translation */}
          {showTranslation ? (
            <div className="mt-4 sm:mt-5 bg-zinc-900/80 backdrop-blur border border-zinc-800 px-4 py-2 sm:px-6 rounded-full max-w-lg shadow-lg">
              <p className="text-sm sm:text-base md:text-lg font-bold text-red-400 font-sans">
                {currentSlide.ta}
              </p>
            </div>
          ) : (
            <button
              onClick={() => setShowTranslation(true)}
              className="mt-4 sm:mt-5 bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-full text-zinc-400 text-xs sm:text-sm font-bold tracking-wide transition-all cursor-pointer shadow-md"
            >
              👁️ தமிழ் அர்த்தம் காட்டு (Show Meaning)
            </button>
          )}
        </div>

        {/* Slide Complete Bonus Badge */}
        {lessonCompletedAwarded && (
          <div className="absolute top-16 right-4 sm:right-6 bg-amber-500 text-zinc-950 font-bold px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 shadow-lg border border-amber-400 animate-bounce">
            <Award className="w-3.5 h-3.5" />
            <span>COMPLETED (+50 XP!)</span>
          </div>
        )}

        {/* Video Player Bottom Controls Panel */}
        <div className="relative z-10 w-full flex flex-col gap-3 mt-auto pt-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
          
          {/* Interactive Segmented Progress Bar */}
          <div className="flex gap-1.5 w-full h-2 items-center select-none">
            {lesson.slides.map((_, idx) => {
              const isActive = idx === currentSlideIndex;
              const isCompleted = completedSlides[idx];
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentSlideIndex(idx);
                    if (window.speechSynthesis) window.speechSynthesis.cancel();
                  }}
                  className={`h-1.5 rounded-full flex-1 transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "bg-red-600 h-2.5 shadow-md shadow-red-600/50"
                      : isCompleted
                      ? "bg-red-300 dark:bg-red-900/50 hover:bg-red-400"
                      : "bg-zinc-800 hover:bg-zinc-700"
                  }`}
                  title={`ஸ்லைடு (Slide) ${idx + 1}`}
                />
              );
            })}
          </div>

          {/* Mobile-Only Slide Quick Navigation Buttons */}
          <div className="flex sm:hidden items-center justify-between gap-3 mt-0.5 select-none bg-zinc-950/60 p-2 rounded-xl border border-zinc-800/40">
            <button
              onClick={() => {
                if (currentSlideIndex > 0) {
                  setCurrentSlideIndex(currentSlideIndex - 1);
                  if (window.speechSynthesis) window.speechSynthesis.cancel();
                }
              }}
              disabled={currentSlideIndex === 0}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-black tracking-wide flex items-center justify-center gap-1 border transition-all active:scale-95 ${
                currentSlideIndex === 0
                  ? "bg-zinc-900/40 border-zinc-800/60 text-zinc-600 cursor-not-allowed opacity-50"
                  : "bg-red-600 border-transparent text-white active:bg-red-700 shadow-sm shadow-red-600/20"
              }`}
              id="mobile_prev_slide_btn"
            >
              <ChevronLeft className="w-3.5 h-3.5 stroke-[3]" />
              <span>முந்தைய (Prev)</span>
            </button>

            <span className="text-xs font-black text-zinc-300 font-sans px-2.5 py-1 rounded-md bg-zinc-900/80 border border-zinc-800">
              {currentSlideIndex + 1} / {lesson.slides.length}
            </span>

            <button
              onClick={() => {
                if (currentSlideIndex < lesson.slides.length - 1) {
                  setCurrentSlideIndex(currentSlideIndex + 1);
                  if (window.speechSynthesis) window.speechSynthesis.cancel();
                }
              }}
              disabled={currentSlideIndex === lesson.slides.length - 1}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-black tracking-wide flex items-center justify-center gap-1 border transition-all active:scale-95 ${
                currentSlideIndex === lesson.slides.length - 1
                  ? "bg-zinc-900/40 border-zinc-800/60 text-zinc-600 cursor-not-allowed opacity-50"
                  : "bg-red-600 border-transparent text-white active:bg-red-700 shadow-sm shadow-red-600/20"
              }`}
              id="mobile_next_slide_btn"
            >
              <span>அடுத்த (Next)</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
            </button>
          </div>

          <div className="flex justify-between items-center text-white text-xs sm:text-sm">
            {/* Play/Pause & Navigation */}
            <div className="flex items-center gap-4">
              <button 
                onClick={handlePrev}
                className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-all"
                title="முந்தைய ஸ்லைடு"
              >
                <SkipBack className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
              
              <button 
                onClick={handlePlayPause}
                className="p-3 bg-red-600 hover:bg-red-700 hover:scale-105 active:scale-95 text-white rounded-full transition-all shadow-md shadow-red-600/30"
                title={isPlaying ? "இடைநிறுத்தம்" : "இயக்கு"}
              >
                {isPlaying ? <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-white" /> : <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-white ml-0.5" />}
              </button>

              <button 
                onClick={handleNext}
                className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-all"
                title="அடுத்த ஸ்லைடு"
              >
                <SkipForward className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              <button
                onClick={() => speakJapanese(currentSlide.jp)}
                className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-all"
                title="ஒலி 🔊"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            {/* Playback speed, Autoplay and Learned */}
            <div className="flex items-center gap-3">
              {/* Add to learned button */}
              <button
                onClick={() => onAddToLearned(currentSlide.jp)}
                disabled={learnedWords.includes(currentSlide.jp)}
                className={`text-xs px-3 py-1.5 rounded-full font-bold transition-all flex items-center gap-1.5 ${
                  learnedWords.includes(currentSlide.jp)
                    ? "bg-zinc-800 text-zinc-500 border border-zinc-700"
                    : "bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer hover:scale-105 active:scale-95"
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>{learnedWords.includes(currentSlide.jp) ? "✓ கற்றேன்" : "+ கற்றேன் (+15 XP)"}</span>
              </button>

              {/* Autoplay toggler */}
              <button
                onClick={() => setAutoplay(p => !p)}
                className={`text-xs px-2.5 py-1.5 rounded font-bold border transition-all ${
                  autoplay 
                    ? "bg-red-600 text-white border-transparent" 
                    : "bg-zinc-900 text-zinc-400 border-zinc-700 hover:text-white"
                }`}
              >
                தானியங்கி (Autoplay): {autoplay ? "ON" : "OFF"}
              </button>

              {/* Speed Controller */}
              <select
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                className="bg-zinc-900 border border-zinc-700 text-white text-xs px-2.5 py-1.5 rounded font-bold outline-none cursor-pointer focus:border-red-500"
              >
                <option value={0.75}>0.75x (மெதுவாக)</option>
                <option value={1}>1.0x (சாதாரண)</option>
                <option value={1.25}>1.25x (வேகமாக)</option>
              </select>
            </div>
          </div>

          {/* Lesson Navigation & Save Controls Strip (YouTube-like premium layout) */}
          <div className="flex items-center justify-between border-t border-zinc-800/80 pt-3 mt-1 text-white select-none">
            {/* Previous Lesson */}
            <button
              onClick={handlePrevLesson}
              disabled={lessonIndex <= 0}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                lessonIndex <= 0
                  ? "text-zinc-600 cursor-not-allowed opacity-40"
                  : "text-zinc-300 hover:text-white hover:bg-zinc-800/60 active:scale-95 cursor-pointer"
              }`}
              title="முந்தைய பாடம் (Previous Lesson)"
            >
              <SkipBack className="w-3.5 h-3.5" />
              <span>முந்தைய பாடம் (Prev)</span>
            </button>

            {/* Save / Bookmark Lesson */}
            <button
              onClick={() => onToggleSaveLesson(lesson.id)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer hover:scale-105 active:scale-95 ${
                isSaved
                  ? "bg-amber-500 text-zinc-950 hover:bg-amber-400 font-bold shadow-md shadow-amber-500/25"
                  : "bg-zinc-800/80 text-zinc-300 hover:text-white hover:bg-zinc-700/80 border border-zinc-700"
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-zinc-950" : ""}`} />
              <span>{isSaved ? "சேமிக்கப்பட்டது" : "பாடம் சேமி (Save)"}</span>
            </button>

            {/* Next Lesson */}
            <button
              onClick={handleNextLesson}
              disabled={lessonIndex >= lessons.length - 1}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                lessonIndex >= lessons.length - 1
                  ? "text-zinc-600 cursor-not-allowed opacity-40"
                  : isNextLocked
                  ? "text-zinc-400 hover:text-red-400 hover:bg-red-950/20 active:scale-95 cursor-pointer"
                  : "text-zinc-300 hover:text-white hover:bg-zinc-800/60 active:scale-95 cursor-pointer"
              }`}
              title="அடுத்த பாடம் (Next Lesson)"
            >
              <span>அடுத்த பாடம் (Next)</span>
              {isNextLocked ? (
                <Lock className="w-3.5 h-3.5 text-zinc-400 animate-pulse" />
              ) : (
                <SkipForward className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

        </div>
      </div>

      {/* Smart Learning Controls Panel */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-4" id="smart_learning_panel">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 border-b border-zinc-150 dark:border-zinc-800 pb-2.5">
          <Award className="w-4 h-4 text-red-600 animate-pulse" />
          <span>ஸ்மார்ட் கற்றல் உதவிகள் (Smart Learning Tools)</span>
        </h3>
        
        {/* Quick Pronunciation Helper & Slide Progress Dots */}
        <div className="bg-zinc-50 dark:bg-zinc-800/30 border border-zinc-150 dark:border-zinc-800/50 rounded-xl p-3 sm:p-4 flex flex-col-reverse sm:flex-row gap-3 items-center justify-between">
          <button
            onClick={() => speakJapanese(currentSlide.jp)}
            className="w-full sm:w-auto bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-red-600/10 active:scale-95 transition-all cursor-pointer"
            id="speak_slide_text_btn"
          >
            <Volume2 className="w-4 h-4 animate-bounce" />
            <span>உச்சரிப்பைக் கேள் (Listen Pronunciation)</span>
          </button>

          <div className="flex flex-wrap gap-1.5 justify-center items-center">
            <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 mr-1 uppercase">ஸ்லைடுகள் (Slides):</span>
            
            {/* Previous Slide Button */}
            <button
              onClick={() => {
                if (currentSlideIndex > 0) {
                  setCurrentSlideIndex(currentSlideIndex - 1);
                  if (window.speechSynthesis) window.speechSynthesis.cancel();
                }
              }}
              disabled={currentSlideIndex === 0}
              className={`px-2.5 py-1 rounded-lg text-xs font-black tracking-wide flex items-center gap-0.5 border cursor-pointer transition-all active:scale-95 select-none ${
                currentSlideIndex === 0
                  ? "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-750 text-zinc-400 dark:text-zinc-650 cursor-not-allowed opacity-50"
                  : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 shadow-xs"
              }`}
              id="prev_slide_btn"
              title="முந்தைய ஸ்லைடு (Previous Slide)"
            >
              <ChevronLeft className="w-3.5 h-3.5 stroke-[3]" />
              <span className="font-sans">முந்தைய (Prev)</span>
            </button>

            {lesson.slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCurrentSlideIndex(idx);
                  if (window.speechSynthesis) window.speechSynthesis.cancel();
                }}
                className={`w-7 h-7 rounded-lg text-xs font-bold transition-all flex items-center justify-center cursor-pointer border ${
                  idx === currentSlideIndex
                    ? "bg-red-600 text-white border-transparent scale-110 shadow-md shadow-red-600/20"
                    : completedSlides[idx]
                    ? "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/30 text-red-600"
                    : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:border-zinc-300 hover:text-zinc-800"
                }`}
              >
                {idx + 1}
              </button>
            ))}

            {/* Next Slide Button */}
            <button
              onClick={() => {
                if (currentSlideIndex < lesson.slides.length - 1) {
                  setCurrentSlideIndex(currentSlideIndex + 1);
                  if (window.speechSynthesis) window.speechSynthesis.cancel();
                }
              }}
              disabled={currentSlideIndex === lesson.slides.length - 1}
              className={`px-2.5 py-1 rounded-lg text-xs font-black tracking-wide flex items-center gap-0.5 border cursor-pointer transition-all active:scale-95 select-none ${
                currentSlideIndex === lesson.slides.length - 1
                  ? "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-750 text-zinc-400 dark:text-zinc-650 cursor-not-allowed opacity-50"
                  : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 shadow-xs"
              }`}
              id="next_slide_btn"
              title="அடுத்த ஸ்லைடு (Next Slide)"
            >
              <span className="font-sans">அடுத்த (Next)</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Toggle Romaji */}
          <button
            onClick={() => setShowRomaji(p => !p)}
            className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer active:scale-95 ${
              showRomaji
                ? "bg-rose-50/50 dark:bg-rose-950/10 border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-300 font-extrabold"
                : "bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-800 text-zinc-500 font-bold"
            }`}
            id="toggle_romaji_btn"
          >
            <div className="flex items-center gap-2">
              {showRomaji ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span className="text-xs font-sans">ரோமாஜி (Romaji)</span>
            </div>
            <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-white dark:bg-zinc-850 shadow-sm">
              {showRomaji ? "ON" : "OFF"}
            </span>
          </button>

          {/* Toggle Tamil translation */}
          <button
            onClick={() => setShowTranslation(p => !p)}
            className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer active:scale-95 ${
              showTranslation
                ? "bg-rose-50/50 dark:bg-rose-950/10 border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-300 font-extrabold"
                : "bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-800 text-zinc-500 font-bold"
            }`}
            id="toggle_translation_btn"
          >
            <div className="flex items-center gap-2">
              {showTranslation ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span className="text-xs font-sans">தமிழ் அர்த்தம் (Tamil)</span>
            </div>
            <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-white dark:bg-zinc-850 shadow-sm">
              {showTranslation ? "ON" : "OFF"}
            </span>
          </button>

          {/* Toggle autoSpeak */}
          <button
            onClick={() => setAutoPronounce(p => !p)}
            className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer active:scale-95 ${
              autoPronounce
                ? "bg-rose-50/50 dark:bg-rose-950/10 border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-300 font-extrabold"
                : "bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-800 text-zinc-500 font-bold"
            }`}
            id="toggle_autopronounce_btn"
          >
            <div className="flex items-center gap-2">
              {autoPronounce ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="text-xs font-sans">தானியங்கி ஒலி (Auto Sound)</span>
            </div>
            <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-white dark:bg-zinc-850 shadow-sm">
              {autoPronounce ? "ON" : "OFF"}
            </span>
          </button>
        </div>
      </div>

      {/* Lesson Details Section mimicking YouTube video info */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col gap-4">
        
        {/* Title and stats */}
        <div>
          <div className="flex flex-wrap gap-2 items-center mb-1">
            <span className="text-xs bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full">
              JLPT {lesson.level}
            </span>
            <span className="text-xs text-zinc-500">
              • {lesson.views}
            </span>
            <span className="text-xs text-zinc-500">
              • {lesson.uploadedTime}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
            {lesson.title}
          </h1>
        </div>

        {/* Creator Profile */}
        <div className="flex items-center gap-3 border-y border-zinc-100 dark:border-zinc-800 py-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center font-bold text-white text-sm shadow-inner">
            語
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
              <span>NihongoTamil</span>
              <span className="text-xs bg-red-500 text-white font-semibold px-1.5 py-0.5 rounded text-[10px]">VERIFIED</span>
            </h3>
            <p className="text-xs text-zinc-500">
              ஆசிரியர்: {lesson.author}
            </p>
          </div>
        </div>

        {/* Lesson Description & Teacher Notes */}
        <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-4 border border-zinc-100 dark:border-zinc-800/80">
          <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-red-500" />
            <span>ஆசிரியரின் குறிப்புகள் (TEACHER'S NOTES)</span>
          </h4>
          <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed font-sans mb-3">
            {lesson.teacherNotes}
          </p>
          <div className="border-t border-zinc-200 dark:border-zinc-700/80 pt-2.5 mt-2.5 text-xs text-zinc-500 dark:text-zinc-400">
            <strong>பாடம் விளக்கம்: </strong>
            {lesson.description}
          </div>
        </div>

        {/* Example Sentence Highlight */}
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-xl p-4 flex flex-col gap-2">
          <div className="text-xs text-red-600 dark:text-red-400 font-bold uppercase tracking-widest flex items-center gap-1">
            <span>🔊 உதாரண வாக்கியம் (EXAMPLE SENTENCE)</span>
          </div>
          <h3 
            className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white cursor-pointer hover:text-red-600 transition-all font-serif"
            onClick={() => speakJapanese(currentSlide.exjp)}
            title="தொட்டு ஒலி கேள்"
          >
            {currentSlide.exjp}
          </h3>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            {currentSlide.exta}
          </p>
        </div>

      </div>

      {/* YouTube-style Comment / Q&A Section */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-md overflow-hidden transition-all duration-300">
        
        {/* Comment section title */}
        <div 
          className="flex justify-between items-center p-5 border-b border-zinc-150 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-800/20 cursor-pointer hover:bg-zinc-100/50 dark:hover:bg-zinc-800/30 transition-all select-none"
          onClick={() => setShowShowComments(p => !p)}
        >
          <div className="flex items-center gap-3">
            <div className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-zinc-850 dark:text-white font-sans flex items-center gap-2">
              <span>வகுப்பு விவாதம் & சந்தேகங்கள் (Q&A / Comments)</span>
              <span className="bg-red-600/15 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-xs px-2.5 py-0.5 rounded-full font-extrabold">
                {comments.length}
              </span>
            </h3>
          </div>
          <div className="flex items-center gap-1 text-zinc-400">
            <span className="text-[10px] hidden sm:inline font-bold">
              {showComments ? "மறை (Hide)" : "காட்டு (Show)"}
            </span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showComments ? "rotate-180" : ""}`} />
          </div>
        </div>

        {showComments && (
          <div className="p-4 sm:p-6 flex flex-col gap-6">
            {!currentUserEmail ? (
              <div className="flex flex-col items-center justify-center py-10 px-4 text-center bg-zinc-50 dark:bg-zinc-900/40 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/40 gap-4 animate-fade-in my-2 select-none">
                <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-950/20 flex items-center justify-center text-3xl shadow-sm border border-red-100/30 animate-pulse">
                  🔒
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-zinc-850 dark:text-zinc-200">
                    விவாதங்கள் மற்றும் கருத்துகள் பதிவுசெய்தவர்களுக்கு மட்டுமே!
                  </h4>
                  <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto leading-relaxed">
                    பாடங்களின் சந்தேகங்களைக் கேட்கவும், பிற கற்பவர்களுடன் விவாதிக்கவும் தயவுசெய்து உங்கள் கணக்கில் உள்நுழையவும். (Only registered users can access and comment in forums/discussions. Please sign in!)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onRequestLogin}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow cursor-pointer hover:scale-105 active:scale-95 transition-all"
                >
                  உள்நுழைக (Sign In / Register)
                </button>
              </div>
            ) : (
              <>
                {/* New Comment Form */}
                <form onSubmit={handleAddComment} className="flex gap-3 items-start border-b border-zinc-100 dark:border-zinc-800/60 pb-5">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/20 flex items-center justify-center text-lg sm:text-xl font-bold shadow-inner flex-shrink-0 animate-bounce">
                    {userAvatar}
                  </div>
                  <div className="flex-1 flex flex-col gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider font-sans">
                        இடுகையிடுகிறீர்கள் (As): <span className="text-zinc-700 dark:text-zinc-300 font-extrabold">{userName}</span>
                      </div>
                      {/* Category Pills inside post creator */}
                      <div className="flex gap-1.5 flex-wrap">
                        {[
                          "💬 பொதுவான உரையாடல் (General)",
                          "❓ சந்தேகம் / கேள்வி (Question)",
                          "💡 புதிய யோசனை (Suggestion)",
                          ...(currentUserEmail === "nanthan0165@gmail.com" ? ["📢 அறிவிப்பு (Announcement)"] : [])
                        ].map((cat) => {
                          const isCatSelected = selectedCategory === cat;
                          const label = cat.split(" ")[1] || cat;
                          const emoji = cat.split(" ")[0] || "";
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setSelectedCategory(cat)}
                              className={`text-[9px] px-2 py-1 rounded-full font-bold cursor-pointer transition-all duration-150 ${
                                isCatSelected
                                  ? "bg-red-600 text-white shadow-sm scale-105"
                                  : "bg-zinc-100 dark:bg-zinc-850 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                              }`}
                            >
                              <span>{emoji} {label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <input
                      type="text"
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      placeholder="தமிழ் அல்லது ஆங்கிலத்தில் உங்கள் சந்தேகத்தைக் கேளுங்கள் (e.g. 'tsu' உச்சரிப்பது எப்படி?)"
                      className="w-full bg-zinc-50 dark:bg-zinc-800/45 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-4 py-3 text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 dark:focus:border-red-500 focus:bg-white dark:focus:bg-zinc-850 focus:ring-1 focus:ring-red-500/10 transition-all shadow-inner"
                    />
                    
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-[10px] text-zinc-400 font-sans flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
                        <span>மாணவர்கள் & ஆசிரியர்கள் பதில் அளிப்பார்கள்.</span>
                      </span>
                      <button
                        type="submit"
                        className="bg-red-600 hover:bg-red-500 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-md shadow-red-600/20 font-sans"
                      >
                        <Send className="w-3 h-3" />
                        <span>கேள்வி அனுப்பு (Post Question)</span>
                      </button>
                    </div>
                  </div>
                </form>
              </>
            )}

            {/* Forum Filter Bar & Search bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-50/50 dark:bg-zinc-800/10 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/50">
              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] text-zinc-400 font-bold uppercase font-sans mr-1">வடிகட்டி (Filter):</span>
                {[
                  { id: "All", label: "அனைத்தும் (All)" },
                  { id: "Pinned", label: "📌 முதன்மை (Pinned)" },
                  { id: "Doubt", label: "❓ கேள்விகள்" },
                  { id: "General", label: "💬 பொது" },
                  { id: "Suggestion", label: "💡 யோசனைகள்" }
                ].map((f) => {
                  const isActive = forumFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setForumFilter(f.id)}
                      className={`text-[10px] px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-all ${
                        isActive
                          ? "bg-zinc-800 dark:bg-zinc-200 text-white dark:text-zinc-950 shadow-sm scale-105"
                          : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>

              {/* Forum Search Input */}
              <div className="relative flex items-center w-full sm:w-48">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5" />
                <input
                  type="text"
                  value={forumSearch}
                  onChange={(e) => setForumSearch(e.target.value)}
                  placeholder="விவாதங்களைத் தேடு..."
                  className="w-full bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-750/80 rounded-lg pl-8 pr-2.5 py-1.5 text-[11px] text-zinc-900 dark:text-white outline-none focus:border-red-500 shadow-sm transition-all"
                />
              </div>
            </div>

            {/* List of comments */}
            <div className="flex flex-col gap-6 max-h-[500px] overflow-y-auto pr-1">
              {(() => {
                const filteredComments = comments.filter(c => {
                  if (forumSearch.trim()) {
                    const query = forumSearch.toLowerCase();
                    const textMatch = c.text.toLowerCase().includes(query);
                    const userMatch = c.user.toLowerCase().includes(query);
                    const replyMatch = c.replies && c.replies.some(r => r.text.toLowerCase().includes(query));
                    if (!textMatch && !userMatch && !replyMatch) return false;
                  }
                  if (forumFilter === "All") return true;
                  if (forumFilter === "Pinned") return !!c.pinned;
                  if (forumFilter === "Doubt") return c.category?.includes("சந்தேகம்") || c.category?.includes("Question") || c.category?.includes("Doubt");
                  if (forumFilter === "General") return c.category?.includes("பொது") || c.category?.includes("General") || !c.category;
                  if (forumFilter === "Suggestion") return c.category?.includes("யோசனை") || c.category?.includes("Suggestion") || c.category?.includes("Idea");
                  return true;
                });

                const sortedComments = [...filteredComments].sort((a, b) => {
                  const aPinned = a.pinned ? 1 : 0;
                  const bPinned = b.pinned ? 1 : 0;
                  if (aPinned !== bPinned) return bPinned - aPinned;
                  return 0;
                });

                if (sortedComments.length === 0) {
                  return (
                    <div className="text-center py-12 text-zinc-400 text-xs font-sans">
                      விவாதங்கள் ஏதும் இல்லை. வினாக்களைக் கேட்டு உரையாடலைத் துவங்குங்கள்!
                    </div>
                  );
                }

                return sortedComments.map((comment, index) => {
                  const commentId = comment.id || index.toString();
                  const isReplying = replyingToCommentId === commentId;
                  const isLikedByMe = currentUserEmail && comment.likedBy?.map(x => x.toLowerCase()).includes(currentUserEmail.toLowerCase());
                  const commentCategory = comment.category || "💬 பொது (General)";
                  const isPinned = !!comment.pinned;

                  return (
                    <div
                      key={commentId}
                      className={`p-4 rounded-2xl border transition-all ${
                        isPinned
                          ? "bg-amber-50/40 border-amber-200 dark:bg-amber-950/5 dark:border-amber-900/30"
                          : "bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800/80"
                      }`}
                    >
                      {/* Main student comment card */}
                      <div className="flex gap-3 items-start group">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-zinc-50 dark:bg-zinc-800/60 flex items-center justify-center text-base sm:text-lg font-bold border border-zinc-200 dark:border-zinc-700/80 shadow-sm flex-shrink-0">
                          {comment.avatar || "👤"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-extrabold text-zinc-850 dark:text-zinc-200">
                              {comment.user}
                            </span>
                            {(() => {
                              const badge = getUserBadge(comment.user, comment.email, comment.role);
                              return (
                                <span className={`text-[8px] px-1.5 py-0.5 rounded flex items-center gap-1 shadow-sm scale-90 ${badge.className}`}>
                                  <span>{badge.icon}</span>
                                  <span>{badge.label}</span>
                                </span>
                              );
                            })()}
                            <span className="text-[9px] text-zinc-400 dark:text-zinc-500 font-medium bg-zinc-50 dark:bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-100 dark:border-zinc-750/30 font-mono">
                              {formatTime(comment.timestamp)}
                            </span>
                            
                            {/* Category Badge */}
                            <span className="text-[8px] font-sans font-bold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200/50 dark:border-zinc-750/50">
                              {commentCategory}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-zinc-750 dark:text-zinc-300 mt-1 leading-relaxed font-sans select-text">
                            {comment.text}
                          </p>
                          
                          {/* Interaction bar */}
                          <div className="flex items-center gap-4 mt-2">
                            {/* Upvote/Like button */}
                            <button
                              onClick={() => handleLikeComment(commentId)}
                              className={`text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                                isLikedByMe
                                  ? "text-red-600 dark:text-red-400 scale-105"
                                  : "text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200"
                              }`}
                            >
                              <ThumbsUp className={`w-3.5 h-3.5 ${isLikedByMe ? "fill-red-500" : ""}`} />
                              <span>{comment.likes || 0}</span>
                            </button>

                            <button
                              onClick={() => {
                                if (isReplying) {
                                  setReplyingToCommentId(null);
                                } else {
                                  setReplyingToCommentId(commentId);
                                  setReplyText("");
                                }
                              }}
                              className="text-[10px] text-zinc-500 hover:text-red-500 dark:hover:text-red-400 font-bold flex items-center gap-1 transition-all cursor-pointer font-sans"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>{isReplying ? "ரத்து (Cancel)" : "பதிலளி (Reply)"}</span>
                            </button>

                            {/* Pin Option (For nanthan0165@gmail.com and creators) */}
                            {(currentUserEmail === "nanthan0165@gmail.com" || canDeleteComments()) && (
                              <button
                                onClick={() => handlePinComment(commentId)}
                                className={`text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                                  isPinned
                                    ? "text-amber-600 dark:text-amber-400"
                                    : "text-zinc-400 hover:text-amber-500"
                                }`}
                                title={isPinned ? "அவிழ்க்க (Unpin)" : "முதன்ப்படுத்துக (Pin)"}
                              >
                                <Pin className="w-3.5 h-3.5" />
                                <span>{isPinned ? "அவிழ்க்க (Unpin)" : "முதன்ப்படுத்து (Pin)"}</span>
                              </button>
                            )}

                            {canDeleteComments() && (
                              <button
                                onClick={() => handleDeleteComment(commentId)}
                                className="text-[10px] text-zinc-400 hover:text-red-500 dark:hover:text-red-450 font-bold flex items-center gap-1 transition-all cursor-pointer font-sans"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>நீக்கு (Delete)</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Nesting line and interactive threads */}
                      <div className="pl-6 sm:pl-10 flex flex-col gap-3 border-l-2 border-zinc-100 dark:border-zinc-800/60 ml-4 sm:ml-4.5 mt-1">
                        
                        {/* Inline Reply Form when isReplying */}
                        {isReplying && (
                          <div className="flex gap-2 items-start bg-zinc-50/50 dark:bg-zinc-800/20 p-2.5 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-700/80">
                            <div className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold shadow-inner">
                              {userAvatar}
                            </div>
                            <div className="flex-1 flex flex-col gap-2">
                              <input
                                type="text"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder={`${comment.user} என்பவருக்கு பதில் எழுதுங்கள்...`}
                                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-750 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all shadow-sm"
                                autoFocus
                              />
                              <div className="flex justify-end">
                                <button
                                  onClick={() => handleAddReply(commentId)}
                                  className="bg-red-600 hover:bg-red-500 text-white font-bold px-3 py-1 rounded-lg text-[10px] flex items-center gap-1 transition-all cursor-pointer shadow"
                                >
                                  <Send className="w-2.5 h-2.5" />
                                  <span>பதில் அனுப்பு</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Traditional static teacher reply (Legacy compatibility) */}
                        {comment.reply && (
                          <div className="flex gap-2.5 items-start bg-red-50/[0.04] dark:bg-red-500/[0.01] border border-red-100/50 dark:border-red-900/20 p-3 rounded-xl shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-[2px] h-full bg-amber-500/70" />
                            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-[10px] font-bold text-white shadow-inner flex-shrink-0">
                              語
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[10px] sm:text-xs font-extrabold text-zinc-900 dark:text-white">
                                  NihongoTamil (ஆசிரியர் குழு)
                                </span>
                                <span className="text-[8px] bg-red-500 text-white font-semibold px-1 rounded uppercase tracking-wider scale-90">CREATOR</span>
                              </div>
                              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed font-sans font-medium">
                                {comment.reply}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Interactive Dynamic User Replies */}
                        {comment.replies && comment.replies.map((reply, rIdx) => (
                          <div key={rIdx} className="flex gap-2.5 items-start bg-zinc-50/50 dark:bg-zinc-800/20 p-3 rounded-xl border border-zinc-100/80 dark:border-zinc-800/80 shadow-inner">
                            <div className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold border border-zinc-200 dark:border-zinc-700 flex-shrink-0">
                              {reply.avatar || "👤"}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] sm:text-xs font-extrabold text-zinc-850 dark:text-zinc-300">
                                  {reply.user}
                                </span>
                                {reply.role === "creator" || reply.email === "nanthan0165@gmail.com" ? (
                                  <div className="flex items-center gap-1">
                                    <span className="text-[8px] sm:text-[9px] bg-amber-500/10 text-amber-600 dark:text-amber-400 font-extrabold px-1.5 py-0.5 rounded border border-amber-500/20 uppercase tracking-wider flex items-center gap-0.5 shadow-sm scale-90">
                                      👑 @creator
                                    </span>
                                  </div>
                                ) : reply.role === "moderator" ? (
                                  <div className="flex items-center gap-1">
                                    <span className="text-[8px] sm:text-[9px] bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-extrabold px-1.5 py-0.5 rounded border border-indigo-500/20 uppercase tracking-wider flex items-center gap-0.5 shadow-sm scale-90">
                                      🛡️ @teacher
                                    </span>
                                  </div>
                                ) : isCreatorOrModerator(reply.email, reply.user) ? (
                                  <div className="flex items-center gap-1">
                                    <span className="text-[8px] sm:text-[9px] bg-red-600 text-white font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-0.5 shadow-sm scale-90">
                                      🛡️ @moderator
                                    </span>
                                  </div>
                                ) : null}
                                <span className="text-[8px] text-zinc-400 dark:text-zinc-500 font-mono">
                                  {formatTime(reply.timestamp)}
                                </span>
                              </div>
                              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5 leading-relaxed font-sans">
                                {reply.text}
                              </p>
                            </div>
                          </div>
                        ))}

                      </div>

                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
