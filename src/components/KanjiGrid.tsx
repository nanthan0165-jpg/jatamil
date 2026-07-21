import React, { useState } from "react";
import { Search, Eye, X, Volume2, HelpCircle, Bookmark, Info, Award } from "lucide-react";
import { KANJI_DATA, KanjiCharacter } from "../data/kanji";

interface KanjiGridProps {
  currentLevel: "N5" | "N4" | "N3" | "N2" | "N1";
  onAddXp: (xp: number) => void;
  learnedWords: string[];
  onAddToLearned: (word: string) => void;
}

export function KanjiGrid({ currentLevel, onAddXp, learnedWords, onAddToLearned }: KanjiGridProps) {
  const [levelFilter, setLevelFilter] = useState<"All" | "N5" | "N4" | "N3" | "N2" | "N1">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKanji, setSelectedKanji] = useState<KanjiCharacter | null>(null);
  const [modalTab, setModalTab] = useState<"details" | "practice">("details");
  const [showTraceGuide, setShowTraceGuide] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);

  const speakKanji = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    u.rate = 0.8;
    window.speechSynthesis.speak(u);
  };

  // Helper to extract pos across mouse / touch
  const getEventPos = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ) => {
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      const touch = e.touches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  // Start Drawing
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setIsDrawing(true);
    const pos = getEventPos(e, canvas);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#dc2626"; // red color for stroke order
  };

  // Draw
  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = e.currentTarget;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pos = getEventPos(e, canvas);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  // Stop Drawing
  const stopDrawing = () => {
    setIsDrawing(false);
  };

  // Clear drawing canvas
  const clearCanvas = () => {
    const canvas = document.getElementById("kanji-practice-canvas") as HTMLCanvasElement | null;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const filteredKanji = KANJI_DATA.filter(k => {
    const matchesLevel = levelFilter === "All" || k.jlpt === levelFilter;
    const matchesSearch = 
      k.char.includes(searchQuery) ||
      k.english.toLowerCase().includes(searchQuery.toLowerCase()) ||
      k.tamil.toLowerCase().includes(searchQuery.toLowerCase()) ||
      k.on.toLowerCase().includes(searchQuery.toLowerCase()) ||
      k.kun.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesLevel && matchesSearch;
  });

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col gap-6" id="kanji_dictionary_card">
      
      {/* Kanji Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white font-sans flex items-center gap-2">
            <span className="p-1 bg-red-100 text-red-600 rounded">漢</span>
            <span>கன்ஜி அகராதி (Kanji Dictionary)</span>
          </h2>
          <p className="text-xs text-zinc-500 font-sans">
            N5 முதல் N1 வரையிலான கன்ஜி குறியீடுகளை அவற்றின்ON-KUN ஒலிகள் மற்றும் தமிழ் விளக்கத்துடன் கற்கலாம்.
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

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-5 h-5 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="கன்ஜி குறியீடு, தமிழ் அர்த்தம், அல்லது ON/KUN உச்சரிப்பைத் தேடுங்கள்..."
          className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-xl pl-11 pr-4 py-3 text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all shadow-inner"
        />
      </div>

      {/* Kanji cards grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
        {filteredKanji.length === 0 ? (
          <div className="col-span-full py-16 text-center text-zinc-400 text-xs sm:text-sm">
            தேடலுக்குத் தகுந்த கன்ஜி குறியீடுகள் ஏதும் இல்லை.
          </div>
        ) : (
          filteredKanji.map((kanji, index) => {
            const isLearned = learnedWords.includes(kanji.char);

            return (
              <div
                key={`${kanji.char}-${index}`}
                onClick={() => {
                  setSelectedKanji(kanji);
                  setModalTab("details");
                  speakKanji(kanji.char);
                }}
                className={`group border rounded-2xl p-4 flex flex-col items-center justify-between text-center cursor-pointer transition-all hover:border-red-400 hover:scale-105 select-none relative overflow-hidden ${
                  isLearned
                    ? "bg-emerald-50/30 dark:bg-emerald-950/10 border-emerald-200 dark:border-emerald-900/20"
                    : "bg-zinc-50/50 dark:bg-zinc-800/20 border-zinc-200 dark:border-zinc-800/80"
                }`}
              >
                {/* Visual badge for learned */}
                {isLearned && (
                  <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                )}

                <span className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-white font-serif tracking-tight leading-none group-hover:text-red-600 dark:group-hover:text-red-400">
                  {kanji.char}
                </span>

                <div className="mt-2.5">
                  <h4 className="text-xs sm:text-sm font-bold text-zinc-800 dark:text-zinc-200">
                    {kanji.english}
                  </h4>
                  <p className="text-[10px] sm:text-xs text-red-500 font-sans font-bold leading-normal mt-0.5">
                    {kanji.tamil}
                  </p>
                </div>

                <div className="flex gap-1.5 items-center mt-3">
                  <span className={`text-[8px] font-bold px-2 py-0.5 rounded ${
                    kanji.jlpt === "N5" ? "bg-red-100 text-red-600" :
                    kanji.jlpt === "N4" ? "bg-amber-100 text-amber-600" :
                    "bg-indigo-100 text-indigo-600"
                  }`}>
                    {kanji.jlpt}
                  </span>
                  <span className="text-[8px] font-bold bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-300 px-1.5 py-0.5 rounded font-mono">
                    {kanji.strokes} ST
                  </span>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Highly detailed Kanji modal display */}
      {selectedKanji && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col p-6 gap-5 relative select-none animate-fade-in animate-duration-300">
            
            <button
              onClick={() => setSelectedKanji(null)}
              className="absolute top-4 right-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-2 rounded-full text-zinc-500 hover:text-zinc-900 hover:scale-110 transition-all cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Kanji character presentation */}
            <div className="flex gap-4 items-center border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div 
                onClick={() => speakKanji(selectedKanji.char)}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-850 flex items-center justify-center text-4xl sm:text-5xl font-bold text-zinc-950 dark:text-white font-serif shadow-inner cursor-pointer hover:scale-105 transition-all relative group"
                title="ஒலி 🔊"
              >
                {selectedKanji.char}
                <Volume2 className="w-4 h-4 absolute bottom-1.5 right-1.5 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              <div className="flex-1 flex flex-col gap-1">
                <div className="flex gap-2 items-center">
                  <span className="text-[10px] bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    JLPT {selectedKanji.jlpt}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-mono font-bold">
                    • {selectedKanji.strokes} வரிகள் (Strokes)
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white">
                  {selectedKanji.english}
                </h2>
                <p className="text-xs sm:text-sm font-bold text-red-600 dark:text-red-400 font-sans">
                  {selectedKanji.tamil}
                </p>
              </div>
            </div>

            {/* Modal Tabs */}
            <div className="grid grid-cols-2 gap-1 bg-zinc-100 dark:bg-zinc-800/60 p-1 rounded-xl">
              <button
                onClick={() => setModalTab("details")}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  modalTab === "details"
                    ? "bg-white dark:bg-zinc-900 text-red-600 dark:text-white shadow-sm"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"
                }`}
              >
                <Info className="w-3.5 h-3.5" />
                <span>அர்த்தம் & உச்சரிப்பு (Info)</span>
              </button>
              <button
                onClick={() => {
                  setModalTab("practice");
                  // Small timeout to allow canvas to render before clearing/initializing
                  setTimeout(clearCanvas, 50);
                }}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  modalTab === "practice"
                    ? "bg-white dark:bg-zinc-900 text-red-600 dark:text-white shadow-sm"
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>எழுதும் பயிற்சி (Practice)</span>
              </button>
            </div>

            {/* TAB CONTENT: DETAILS */}
            {modalTab === "details" ? (
              <div className="flex flex-col gap-4 animate-fade-in">
                {/* Readings ON and KUN */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-zinc-50 dark:bg-zinc-800/20 border border-zinc-150 dark:border-zinc-850 rounded-2xl p-3 text-center">
                    <span className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider font-mono">
                      Onyomi (சீன உச்சரிப்பு)
                    </span>
                    <span className="text-base sm:text-lg font-black text-zinc-900 dark:text-white mt-1 block font-serif tracking-widest leading-none">
                      {selectedKanji.on || "—"}
                    </span>
                  </div>

                  <div className="bg-zinc-50 dark:bg-zinc-800/20 border border-zinc-150 dark:border-zinc-850 rounded-2xl p-3 text-center">
                    <span className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-wider font-mono">
                      Kunyomi (ஜப்பானிய உச்சரிப்பு)
                    </span>
                    <span className="text-base sm:text-lg font-black text-zinc-900 dark:text-white mt-1 block font-serif tracking-widest leading-none">
                      {selectedKanji.kun || "—"}
                    </span>
                  </div>
                </div>

                {/* Example Compounds list */}
                {selectedKanji.exs && selectedKanji.exs.length > 0 && (
                  <div className="flex flex-col gap-2.5">
                    <h4 className="text-[10px] font-extrabold text-zinc-400 font-mono uppercase tracking-wider flex items-center gap-1">
                      <Bookmark className="w-3.5 h-3.5 text-red-500" />
                      <span>கூட்டுச் சொற்கள் (Compound Words)</span>
                    </h4>
                    <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                      {selectedKanji.exs.map((ex, idx) => (
                        <div
                          key={idx}
                          onClick={() => speakKanji(ex.jp)}
                          className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-800/20 border border-zinc-100 dark:border-zinc-850 p-2.5 rounded-xl cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-all group"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-base font-bold text-zinc-950 dark:text-white font-serif group-hover:text-red-500 transition-all flex items-center gap-1">
                              <span>🔊</span>
                              <span>{ex.jp}</span>
                            </span>
                            <span className="text-[10px] text-zinc-400 font-mono">
                              ({ex.kana})
                            </span>
                          </div>
                          <span className="text-xs text-zinc-800 dark:text-zinc-300 font-bold font-sans">
                            {ex.ta}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* TAB CONTENT: PRACTICE CANVAS & STROKE GUIDE */
              <div className="flex flex-col gap-4 animate-fade-in">
                
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  {/* Canvas Container */}
                  <div className="relative w-44 h-44 bg-zinc-50 dark:bg-zinc-850 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-2xl flex items-center justify-center overflow-hidden shadow-inner shrink-0">
                    
                    {/* Genkouyoushi Guidelines Grid */}
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <div className="w-full h-[1px] border-t border-dashed border-zinc-300/60 dark:border-zinc-700/60" />
                      <div className="absolute h-full w-[1px] border-l border-dashed border-zinc-300/60 dark:border-zinc-700/60" />
                    </div>

                    {/* Faint Background Guide Character */}
                    {showTraceGuide && (
                      <div className="absolute text-8xl font-serif text-zinc-300/40 dark:text-zinc-700/30 select-none pointer-events-none font-bold">
                        {selectedKanji.char}
                      </div>
                    )}

                    {/* Active Painting Canvas */}
                    <canvas
                      id="kanji-practice-canvas"
                      width="176"
                      height="176"
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                      className="absolute inset-0 z-10 cursor-crosshair touch-none"
                    />
                  </div>

                  {/* Interactive Tracing Instructions and Controls */}
                  <div className="flex-1 flex flex-col gap-3 w-full">
                    <div>
                      <h4 className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200 flex items-center gap-1">
                        <span>✍️</span>
                        <span>எழுதிப் பழகுங்கள் (Trace & Draw)</span>
                      </h4>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                        மேலே உள்ள கட்டத்தில் மவுஸ் அல்லது விரலால் கன்ஜி குறியீட்டை வரைந்து பழகலாம்.
                      </p>
                    </div>

                    {/* Controls Grid */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={clearCanvas}
                        className="py-1.5 px-3 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>🧹</span>
                        <span>அழி (Clear)</span>
                      </button>

                      <button
                        onClick={() => setShowTraceGuide(!showTraceGuide)}
                        className={`py-1.5 px-3 border rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                          showTraceGuide
                            ? "bg-red-50 border-red-200 text-red-600 dark:bg-red-950/20 dark:border-red-900"
                            : "bg-white border-zinc-200 text-zinc-500 dark:bg-zinc-900 dark:border-zinc-800"
                        }`}
                      >
                        <span>👁️</span>
                        <span>{showTraceGuide ? "வழிகாட்டி மறை" : "வழிகாட்டி காட்டு"}</span>
                      </button>
                    </div>

                    {/* Stroke order guidelines summary */}
                    <div className="p-2.5 bg-red-500/5 dark:bg-red-500/10 border border-red-500/10 rounded-xl text-[10px] text-zinc-600 dark:text-zinc-400 leading-normal flex flex-col gap-1">
                      <span className="font-extrabold text-red-600 dark:text-red-400 flex items-center gap-1">
                        <span>ℹ️</span>
                        <span>எழுதும் முக்கிய விதிகள் (Stroke Rules):</span>
                      </span>
                      <span>1. இடமிருந்து வலம் எழுதவும் (Left to Right)</span>
                      <span>2. மேலிருந்து கீழ் எழுதவும் (Top to Bottom)</span>
                      <span>3. நடுவிலிருந்து பக்கவாட்டில் எழுதவும் (Center first)</span>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* Learned action */}
            <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 flex justify-end">
              <button
                onClick={() => {
                  onAddToLearned(selectedKanji.char);
                  setSelectedKanji(null);
                }}
                disabled={learnedWords.includes(selectedKanji.char)}
                className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all ${
                  learnedWords.includes(selectedKanji.char)
                    ? "bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed"
                    : "bg-red-600 hover:bg-red-500 text-white cursor-pointer hover:scale-105 active:scale-95 shadow-md shadow-red-600/20"
                }`}
              >
                <Award className="w-4 h-4" />
                <span>
                  {learnedWords.includes(selectedKanji.char) ? "ஏற்கனவே கற்றுக்கொண்டீர்கள்" : "✓ கற்றேன் (+15 XP)"}
                </span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
