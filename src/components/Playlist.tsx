import React, { useState } from "react";
import { Play, CheckCircle, Search, Filter, Lock } from "lucide-react";
import { Lesson } from "../data/lessons";

interface PlaylistProps {
  lessons: Lesson[];
  activeLesson: Lesson;
  onSelectLesson: (lesson: Lesson) => void;
  completedLessons: string[];
}

export function Playlist({ lessons, activeLesson, onSelectLesson, completedLessons }: PlaylistProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLessons = lessons.filter(l => 
    l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const completedCount = lessons.filter(l => completedLessons.includes(l.id)).length;
  const totalCount = lessons.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-5 shadow-lg shadow-zinc-100/50 dark:shadow-none flex flex-col gap-4 max-h-[85vh] sticky top-[90px] overflow-hidden transition-all duration-300">
      
      {/* Playlist header */}
      <div className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
            </span>
            <span>அடுத்து விளையாடு (Up Next)</span>
          </h2>
          <span className="text-[10px] font-extrabold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 px-2 py-1 rounded-md border border-red-100 dark:border-red-900/10 uppercase tracking-widest font-mono">
            {completedCount}/{totalCount} முடிவுற்றது
          </span>
        </div>

        {/* Course Progress Bar */}
        <div className="bg-zinc-50 dark:bg-zinc-800/40 p-3 rounded-xl border border-zinc-150 dark:border-zinc-800/50 flex flex-col gap-1.5">
          <div className="flex justify-between items-center text-[10px] font-bold text-zinc-500">
            <span>பாடப்பயிற்சி முன்னேற்றம் (Progress)</span>
            <span className="text-zinc-800 dark:text-zinc-200 font-mono font-black">{progressPercent}%</span>
          </div>
          <div className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-red-500 to-rose-600 transition-all duration-500 ease-out rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Playlist Search Bar */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="பாடங்களை தேடுங்கள்..."
            className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/80 rounded-xl pl-9 pr-8 py-2 text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 dark:focus:border-red-500 focus:bg-white dark:focus:bg-zinc-850 focus:ring-1 focus:ring-red-500/20 transition-all shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-0.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* List of lessons */}
      <div className="flex flex-col gap-2.5 overflow-y-auto pr-1 flex-1 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
        {filteredLessons.length === 0 ? (
          <div className="text-center py-12 text-zinc-400 text-xs font-sans">
            தேடலுக்குப் பாடங்கள் ஏதும் இல்லை.
          </div>
        ) : (
          filteredLessons.map((lesson) => {
            const isActive = lesson.id === activeLesson.id;
            const isCompleted = completedLessons.includes(lesson.id);
            
            // Find its index in the original sequential order for progressive unlocking
            const originalIndex = lessons.findIndex(l => l.id === lesson.id);
            const isLocked = originalIndex > 0 && !completedLessons.includes(lessons[originalIndex - 1].id);

            const handleLessonClick = () => {
              if (isLocked) {
                alert("🔒 இந்தப் பாடத்தைப் படிக்க, இதற்கு முந்தைய பாடத்தை முதலில் நிறைவு செய்யவும்! (Please complete the previous lesson first to unlock this one!)");
                return;
              }
              onSelectLesson(lesson);
            };

            return (
              <div
                key={lesson.id}
                onClick={handleLessonClick}
                className={`group flex gap-3 p-2.5 rounded-xl border transition-all select-none items-center relative overflow-hidden ${
                  isLocked 
                    ? "opacity-50 bg-zinc-50/50 dark:bg-zinc-800/10 cursor-not-allowed" 
                    : "cursor-pointer hover:-translate-y-[1px]"
                } ${
                  isActive
                    ? "bg-red-500/[0.04] dark:bg-red-500/[0.02] border-red-200 dark:border-red-900/30 shadow-sm shadow-red-500/5"
                    : isLocked 
                    ? "border-transparent" 
                    : "bg-transparent border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                }`}
              >
                {/* Visual indicator bar for active lesson */}
                {isActive && (
                  <div className="absolute top-0 left-0 w-[3px] h-full bg-red-600 rounded-r-sm" />
                )}

                {/* Left Colored Thumbnail mimicking YouTube video thumbnail */}
                <div className={`w-20 sm:w-24 aspect-video rounded-lg bg-gradient-to-tr ${lesson.thumbnailColor} flex flex-col justify-between p-1.5 text-white flex-shrink-0 shadow-sm relative overflow-hidden transition-transform group-hover:scale-[1.03]`}>
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-all" />
                  
                  {/* Small level tag inside thumbnail */}
                  <span className="text-[8px] bg-black/45 font-extrabold px-1.5 py-0.5 rounded tracking-wide w-fit uppercase font-mono">
                    JLPT {lesson.level}
                  </span>

                  {/* Complete Check / Play / Lock Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all bg-black/45 backdrop-blur-[1px]">
                    {isLocked ? (
                      <Lock className="w-5 h-5 text-zinc-300 drop-shadow" />
                    ) : (
                      <Play className="w-5 h-5 fill-white text-white drop-shadow scale-90" />
                    )}
                  </div>

                  <span className="text-[14px] font-bold text-white self-center select-none font-serif tracking-widest leading-none drop-shadow">
                    語
                  </span>

                  {/* Length / Slide count helper */}
                  <span className="text-[8px] bg-black/60 font-mono font-extrabold px-1 py-0.5 rounded self-end w-fit">
                    {lesson.slides.length} SLIDES
                  </span>

                  {/* Miniature progress bar under the thumbnail (mimicking video progress) */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/30">
                    <div 
                      className={`h-full ${isCompleted ? "bg-emerald-500" : "bg-red-600"}`}
                      style={{ width: isCompleted ? "100%" : isActive ? "50%" : "0%" }}
                    />
                  </div>
                </div>

                {/* Right side Lesson Info */}
                <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                  <div className="flex items-center gap-1.5">
                    {isLocked ? (
                      <div className="p-0.5 bg-zinc-100 dark:bg-zinc-850 text-zinc-400 dark:text-zinc-500 rounded-md">
                        <Lock className="w-2.5 h-2.5 flex-shrink-0" />
                      </div>
                    ) : isCompleted ? (
                      <div className="p-0.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-md border border-emerald-100 dark:border-emerald-900/10">
                        <CheckCircle className="w-3 h-3 flex-shrink-0" />
                      </div>
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                    )}
                    <span className="text-[9px] text-zinc-400 dark:text-zinc-500 font-extrabold tracking-wider font-mono uppercase">
                      {lesson.views} காட்சிகள்
                    </span>
                  </div>

                  <h3 className={`text-xs font-bold font-sans leading-snug truncate ${
                    isActive 
                      ? "text-red-600 dark:text-red-400" 
                      : isLocked 
                      ? "text-zinc-400 dark:text-zinc-500" 
                      : "text-zinc-800 dark:text-zinc-100 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors"
                  }`}>
                    {lesson.title}
                  </h3>

                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate font-sans leading-none">
                    {isLocked ? "🔒 முந்தையப் பாடத்தை நிறைவுசெய்து அன்லாக் செய்யவும்" : lesson.description}
                  </p>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
