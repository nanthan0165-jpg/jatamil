import React, { useState } from "react";
import { Search, Info, HelpCircle, BookOpen, Volume2 } from "lucide-react";
import { GRAMMAR, GrammarPoint } from "../data/grammar";

interface GrammarListProps {
  currentLevel: "N5" | "N4" | "N3" | "N2" | "N1";
}

export function GrammarList({ currentLevel }: GrammarListProps) {
  const [levelFilter, setLevelFilter] = useState<"All" | "N5" | "N4" | "N3" | "N2" | "N1">("All");
  const [searchQuery, setSearchQuery] = useState("");

  const speakGrammarExample = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    u.rate = 0.8;
    window.speechSynthesis.speak(u);
  };

  const filteredGrammar = GRAMMAR.filter(g => {
    const matchesLevel = levelFilter === "All" || g.jlpt === levelFilter;
    const matchesSearch = 
      g.sym.includes(searchQuery) ||
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.fn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.desc.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesLevel && matchesSearch;
  });

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col gap-6" id="grammar_guide_card">
      
      {/* Grammar list header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white font-sans flex items-center gap-2">
            <span className="p-1 bg-red-100 text-red-600 rounded">📖</span>
            <span>இலக்கணக் கையேடு (Grammar Guide)</span>
          </h2>
          <p className="text-xs text-zinc-500 font-sans">
            வாக்கிய அமைப்புத் துகள்கள் மற்றும் முக்கிய விதிகளைத் தமிழ் முறைப்படி எளிமையாகக் கற்றுக்கொள்ளுங்கள்.
          </p>
        </div>

        <div className="flex gap-2 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl w-full md:w-auto">
          {["All", "N5", "N4", "N3", "N2", "N1"].map(lvl => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(lvl as any)}
              className={`flex-1 md:flex-none text-xs px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                levelFilter === lvl
                  ? "bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-200"
              }`}
            >
              {lvl === "All" ? "அனைத்தும்" : lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-5 h-5 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="இலக்கண விதி, குறியீடு, அல்லது தமிழ்ப் பொருளைத் தேடுங்கள்..."
          className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-xl pl-11 pr-4 py-3 text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all shadow-inner"
        />
      </div>

      {/* Grammar Cards Column List */}
      <div className="flex flex-col gap-5">
        {filteredGrammar.length === 0 ? (
          <div className="py-16 text-center text-zinc-400 text-xs sm:text-sm">
            தேடலுக்குத் தகுந்த இலக்கண விதிகள் ஏதும் இல்லை.
          </div>
        ) : (
          filteredGrammar.map((grammar, index) => (
            <div 
              key={index}
              className="border border-zinc-150 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm flex flex-col md:flex-row"
            >
              
              {/* Left Column Symbol Thumb */}
              <div 
                className="w-full md:w-44 flex flex-col items-center justify-center p-6 text-center text-white relative overflow-hidden select-none"
                style={{ backgroundColor: grammar.col }}
              >
                {/* Watermark symbol background */}
                <span className="absolute -bottom-6 -right-6 text-8xl font-black text-white/10 font-serif">
                  {grammar.sym}
                </span>

                <span className="text-3xl sm:text-4xl font-black font-serif drop-shadow relative z-10">
                  {grammar.sym}
                </span>

                <span className="text-[10px] bg-black/30 font-bold px-2.5 py-0.5 rounded-full mt-3 tracking-widest relative z-10">
                  JLPT {grammar.jlpt}
                </span>
              </div>

              {/* Right Column Content */}
              <div className="flex-1 p-5 flex flex-col gap-4 bg-zinc-50/20 dark:bg-zinc-900/50">
                
                {/* Title */}
                <div>
                  <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                    {grammar.name}
                  </h3>
                  <p className="text-xs text-red-500 font-bold font-sans mt-0.5 uppercase tracking-wide">
                    {grammar.fn}
                  </p>
                </div>

                {/* Tamil Description */}
                <div className="bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800 p-4 rounded-xl">
                  <h4 className="text-[10px] font-bold text-zinc-400 font-mono tracking-wider uppercase mb-1 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-red-500" />
                    <span>விளக்கம் (TAMIL EXPLANATION)</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed font-sans">
                    {grammar.desc}
                  </p>
                </div>

                {/* Functional Maps */}
                {grammar.maps && grammar.maps.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <h4 className="text-[10px] font-bold text-zinc-400 font-mono tracking-wider uppercase">
                      பயன்பாடு (Grammar Map)
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {grammar.maps.map((map, mIdx) => (
                        <div 
                          key={mIdx}
                          className="bg-red-50/50 dark:bg-red-950/10 border border-red-100 dark:border-red-900/20 px-3 py-1.5 rounded-lg text-[10px] sm:text-xs flex items-center gap-2"
                        >
                          <span className="font-bold text-red-600 dark:text-red-400">
                            {map.s}
                          </span>
                          <span className="text-zinc-400">→</span>
                          <span className="text-zinc-600 dark:text-zinc-300 font-medium">
                            {map.d}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Example Sentences */}
                {grammar.exs && grammar.exs.length > 0 && (
                  <div className="flex flex-col gap-2.5">
                    <h4 className="text-[10px] font-bold text-zinc-400 font-mono tracking-wider uppercase flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-red-500" />
                      <span>உதாரணங்கள் (Examples)</span>
                    </h4>
                    <div className="flex flex-col gap-2">
                      {grammar.exs.map((ex, exIdx) => (
                        <div 
                          key={exIdx}
                          onClick={() => speakGrammarExample(ex.jp)}
                          className="flex justify-between items-center bg-white dark:bg-zinc-800/20 border border-zinc-100 dark:border-zinc-800 p-3 rounded-xl cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-all group shadow-sm select-none"
                        >
                          <div className="flex flex-col gap-1 pr-2">
                            <span className="text-xs sm:text-sm font-bold text-zinc-950 dark:text-white font-serif tracking-wide leading-relaxed group-hover:text-red-500 flex items-center gap-1.5 transition-all">
                              <span>🔊</span>
                              <span>{ex.jp}</span>
                            </span>
                            <span className="text-[10px] text-zinc-400 font-mono">
                              {ex.rom}
                            </span>
                          </div>
                          <span className="text-[11px] sm:text-xs text-zinc-700 dark:text-zinc-300 font-bold font-sans text-right max-w-[200px] sm:max-w-none">
                            {ex.ta}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
