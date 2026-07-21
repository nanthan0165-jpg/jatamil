import React, { useState } from "react";
import { Search, Volume2, Filter, Bookmark, Info, Eye, EyeOff, Award } from "lucide-react";
import { VOCABULARY, VocabWord } from "../data/vocabulary";

interface VocabularyDeckProps {
  currentLevel: "N5" | "N4" | "N3" | "N2" | "N1";
  onAddXp: (xp: number) => void;
  learnedWords: string[];
  onAddToLearned: (word: string) => void;
}

export function VocabularyDeck({ currentLevel, onAddXp, learnedWords, onAddToLearned }: VocabularyDeckProps) {
  const [levelFilter, setLevelFilter] = useState<"All" | "N5" | "N4" | "N3" | "N2" | "N1">("All");
  const [typeFilter, setTypeFilter] = useState<"All" | "Verb" | "Noun" | "Adjective" | "Expression" | "Adverb">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [revealedWords, setRevealedWords] = useState<Set<string>>(new Set());

  const speakWord = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    u.rate = 0.8;
    window.speechSynthesis.speak(u);
  };

  const filteredVocab = VOCABULARY.filter(v => {
    const matchesLevel = levelFilter === "All" || v.jlpt === levelFilter;
    const matchesType = typeFilter === "All" || v.wtype === typeFilter;
    const matchesSearch = 
      v.jp.includes(searchQuery) ||
      v.kana.includes(searchQuery) ||
      v.rom.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.ta.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.en.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesLevel && matchesType && matchesSearch;
  });

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col gap-6" id="vocabulary_deck_card">
      
      {/* Header section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white font-sans flex items-center gap-2">
            <span className="p-1 bg-red-100 text-red-600 rounded">📚</span>
            <span>சொல்வளப் பேழை (Vocabulary Deck)</span>
          </h2>
          <p className="text-xs text-zinc-500 font-sans">
            ஜப்பானியச் சொற்களைத் தமிழ் உச்சரிப்பு மற்றும் தமிழ் விளக்கத்துடன் எளிய முறையில் கற்றுக் கொள்ளுங்கள்.
          </p>
        </div>

        {/* Level Filters */}
        <div className="flex gap-2 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl w-full lg:w-auto overflow-x-auto">
          {["All", "N5", "N4", "N3", "N2", "N1"].map(lvl => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(lvl as any)}
              className={`flex-1 lg:flex-none text-xs px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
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

      {/* Filter and Search Box */}
      <div className="flex flex-col gap-3.5">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="எழுத்து, Romaji, அல்லது தமிழ் அர்த்தத்தைத் தேடுங்கள்..."
              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-xl pl-11 pr-4 py-3 text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all shadow-inner"
            />
          </div>

          {/* Word Type Filter */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0 items-center">
            {[
              { id: "All", label: "அனைத்தும்" },
              { id: "Noun", label: "பெயர்ச்சொல்" },
              { id: "Verb", label: "வினைச்சொல்" },
              { id: "Adjective", label: "பெயரடை" },
              { id: "Adverb", label: "வினையுரிச்சொல்" },
              { id: "Expression", label: "வழக்கு" }
            ].map(type => (
              <button
                key={type.id}
                onClick={() => setTypeFilter(type.id as any)}
                className={`text-xs px-3 py-2 rounded-xl border font-bold transition-all whitespace-nowrap cursor-pointer hover:border-red-400 ${
                  typeFilter === type.id
                    ? "bg-red-50/50 dark:bg-red-950/10 border-red-500 text-red-600 dark:text-red-400"
                    : "bg-transparent border-zinc-200 dark:border-zinc-800 text-zinc-500"
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Flashcard Mode Toggle Utility */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-2xl border border-dashed border-red-200 dark:border-zinc-800 bg-red-50/10 dark:bg-zinc-900/40">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400 rounded-xl text-sm flex items-center justify-center font-sans">🎴</span>
            <div>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                ஃப்ளாஷ்கார்டு முறை (Flashcard Mode)
              </h4>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                தமிழாக்கம் மற்றும் ஆங்கில விளக்கத்தை மறைத்து, கார்டை கிளிக் செய்வதன் மூலம் விடையைக் கண்டறியுங்கள்.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-zinc-100 dark:border-zinc-800/80">
            {flashcardMode && (
              <button
                type="button"
                onClick={() => setRevealedWords(new Set())}
                className="text-[10px] text-red-600 dark:text-red-400 font-bold hover:underline cursor-pointer flex items-center gap-1"
              >
                <EyeOff className="w-3 h-3" />
                <span>அனைத்தையும் மறை (Hide All)</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setFlashcardMode(!flashcardMode);
                setRevealedWords(new Set());
              }}
              className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 shrink-0 ${
                flashcardMode ? "bg-red-600" : "bg-zinc-300 dark:bg-zinc-700"
              }`}
              aria-label="Toggle Flashcard Mode"
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
                  flashcardMode ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Vocab cards deck grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {filteredVocab.length === 0 ? (
          <div className="col-span-full py-16 text-center text-zinc-400 text-xs sm:text-sm">
            தேடலுக்குத் தகுந்த சொற்கள் ஏதும் இல்லை.
          </div>
        ) : (
          filteredVocab.map((word, index) => {
            const isLearned = learnedWords.includes(word.jp);
            const isRevealed = !flashcardMode || revealedWords.has(word.jp);

            return (
              <div
                key={`${word.jp}-${word.jlpt}-${index}`}
                onClick={() => {
                  if (flashcardMode) {
                    const next = new Set(revealedWords);
                    if (next.has(word.jp)) {
                      next.delete(word.jp);
                    } else {
                      next.add(word.jp);
                    }
                    setRevealedWords(next);
                  }
                }}
                className={`border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all relative overflow-hidden select-none ${
                  flashcardMode ? "cursor-pointer hover:shadow-md hover:scale-[1.01] duration-200" : ""
                } ${
                  isLearned
                    ? "bg-emerald-50/30 dark:bg-emerald-950/10 border-emerald-200 dark:border-emerald-900/20"
                    : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800/80 shadow-sm hover:border-red-300 dark:hover:border-red-900/40"
                }`}
              >
                
                {/* Upper level and voice row */}
                <div className="flex justify-between items-start">
                  <div className="flex gap-1.5 items-center flex-wrap">
                    <span className="text-[9px] bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                      {word.jlpt}
                    </span>
                    <span className="text-[9px] bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-bold px-2 py-0.5 rounded tracking-wide font-sans">
                      {word.wtype}
                    </span>
                    {flashcardMode && (
                      <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded transition-all flex items-center gap-1 ${
                        isRevealed 
                          ? "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400" 
                          : "bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400"
                      }`}>
                        {isRevealed ? <Eye className="w-2.5 h-2.5 shrink-0" /> : <EyeOff className="w-2.5 h-2.5 shrink-0" />}
                        <span>{isRevealed ? "விடை தெரியும்" : "மறைந்தது"}</span>
                      </span>
                    )}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      speakWord(word.jp);
                    }}
                    className="p-2 bg-zinc-50 dark:bg-zinc-800 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400 rounded-full text-zinc-500 shadow-sm transition-all cursor-pointer hover:scale-105"
                    title="ஒலி 🔊"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Word representations */}
                <div className="flex flex-col gap-1">
                  <h3 
                    onClick={(e) => {
                      e.stopPropagation();
                      speakWord(word.jp);
                    }}
                    className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white font-serif tracking-tight cursor-pointer hover:text-red-500 transition-all text-shadow-sm"
                  >
                    {word.jp}
                  </h3>
                  <p className="text-[10px] font-mono text-zinc-400 font-semibold uppercase tracking-widest mt-0.5">
                    {word.kana} ({word.rom})
                  </p>
                </div>

                {/* Meanings */}
                <div className="border-t border-zinc-100 dark:border-zinc-800/80 pt-3">
                  {isRevealed ? (
                    <div className="transition-all duration-300">
                      <p className="text-xs sm:text-sm font-extrabold text-red-600 dark:text-red-400 font-sans">
                        {word.ta}
                      </p>
                      <p className="text-[10px] text-zinc-400 mt-0.5">
                        EN: {word.en}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-4 bg-zinc-50/60 dark:bg-zinc-800/40 border border-dashed border-zinc-200 dark:border-zinc-700/80 rounded-xl hover:bg-red-50/30 dark:hover:bg-red-950/10 transition-all">
                      <Eye className="w-5 h-5 text-zinc-400 dark:text-zinc-500 mb-1 animate-pulse" />
                      <span className="text-[10px] font-bold text-red-600 dark:text-red-400 font-sans">விடை காண அழுத்தவும்</span>
                      <span className="text-[8px] text-zinc-400 dark:text-zinc-500 mt-0.5 uppercase tracking-widest">(Click to reveal)</span>
                    </div>
                  )}
                </div>

                {/* Example sentence highlight */}
                {word.exjp && (
                  <div className="bg-zinc-50 dark:bg-zinc-800/40 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/80 text-left">
                    <p 
                      onClick={(e) => {
                        e.stopPropagation();
                        speakWord(word.exjp);
                      }}
                      className="text-xs font-bold text-zinc-900 dark:text-white hover:text-red-500 cursor-pointer font-serif flex items-center gap-1 transition-all"
                    >
                      <span>🔊</span>
                      <span>{word.exjp}</span>
                    </p>
                    {isRevealed ? (
                      <p className="text-[10px] text-zinc-500 font-sans mt-1">
                        {word.exta}
                      </p>
                    ) : (
                      <p className="text-[9px] text-zinc-400/80 font-sans mt-1 italic">
                        உதாரண மொழிபெயர்ப்பு மறைக்கப்பட்டுள்ளது.
                      </p>
                    )}
                  </div>
                )}

                {/* Complete learned action */}
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToLearned(word.jp);
                    }}
                    disabled={isLearned}
                    className={`w-full py-2.5 rounded-xl font-bold text-[10px] sm:text-xs flex items-center justify-center gap-1 transition-all ${
                      isLearned
                        ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed border border-zinc-200 dark:border-zinc-700/80"
                        : "bg-red-600 hover:bg-red-500 text-white cursor-pointer hover:scale-[1.02] active:scale-95 shadow-md shadow-red-600/15"
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>{isLearned ? "ஏற்கனவே கற்றுக்கொண்டீர்கள்" : "கற்றேன் (+15 XP)"}</span>
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
