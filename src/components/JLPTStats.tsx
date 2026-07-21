import React, { useState } from "react";
import { 
  BarChart3, Award, BookOpen, Book, CheckCircle2, 
  HelpCircle, TrendingUp, ChevronRight
} from "lucide-react";
import { KANJI_DATA } from "../data/kanji";
import { VOCABULARY } from "../data/vocabulary";
import { GRAMMAR } from "../data/grammar";
import { LESSONS } from "../data/lessons";

interface JLPTStatsProps {
  learnedWords?: string[];
  completedLessons?: string[];
}

export function JLPTStats({ learnedWords = [], completedLessons = [] }: JLPTStatsProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "levels" | "progress">("overview");
  const [hoveredLevel, setHoveredLevel] = useState<string | null>(null);

  const levels: ("N5" | "N4" | "N3" | "N2" | "N1")[] = ["N5", "N4", "N3", "N2", "N1"];

  // 1. Calculate Global Totals
  const totalKanji = KANJI_DATA.length;
  const totalVocab = VOCABULARY.length;
  const totalGrammar = GRAMMAR.length;
  const totalLessons = LESSONS.length;

  // 2. Level-wise breakdown calculations
  const statsByLevel = levels.reduce((acc, lvl) => {
    acc[lvl] = {
      kanji: KANJI_DATA.filter(k => k.jlpt === lvl).length,
      vocab: VOCABULARY.filter(v => v.jlpt === lvl).length,
      grammar: GRAMMAR.filter(g => g.jlpt === lvl).length,
      lessons: LESSONS.filter(l => l.level === lvl).length,
    };
    return acc;
  }, {} as Record<string, { kanji: number; vocab: number; grammar: number; lessons: number }>);

  // 3. User progress calculations (gamified metrics)
  // Check how many of the learned words are actually in each JLPT level
  const userProgressByLevel = levels.reduce((acc, lvl) => {
    // Filter VOCABULARY of this level
    const levelVocabList = VOCABULARY.filter(v => v.jlpt === lvl);
    const levelVocabTotal = levelVocabList.length;
    // How many of these has the user learned?
    const learnedInLevel = levelVocabList.filter(v => learnedWords.includes(v.jp) || learnedWords.includes(v.rom)).length;

    // Filter KANJI of this level
    const levelKanjiList = KANJI_DATA.filter(k => k.jlpt === lvl);
    const levelKanjiTotal = levelKanjiList.length;
    const learnedKanjiInLevel = levelKanjiList.filter(k => learnedWords.includes(k.char)).length;

    // Filter LESSONS of this level
    const levelLessonsList = LESSONS.filter(l => l.level === lvl);
    const levelLessonsTotal = levelLessonsList.length;
    const completedInLevel = levelLessonsList.filter(l => completedLessons.includes(l.id)).length;

    acc[lvl] = {
      vocab: { learned: learnedInLevel, total: levelVocabTotal },
      kanji: { learned: learnedKanjiInLevel, total: levelKanjiTotal },
      lessons: { completed: completedInLevel, total: levelLessonsTotal }
    };
    return acc;
  }, {} as Record<string, { 
    vocab: { learned: number; total: number }; 
    kanji: { learned: number; total: number };
    lessons: { completed: number; total: number };
  }>);

  // Total learned vocabulary & kanji
  const totalLearnedVocab = VOCABULARY.filter(v => learnedWords.includes(v.jp) || learnedWords.includes(v.rom)).length;
  const totalLearnedKanji = KANJI_DATA.filter(k => learnedWords.includes(k.char)).length;

  const levelMeta = {
    N5: { name: "தொடக்கநிலை", desc: "Basic Japanese", color: "from-emerald-500 to-green-600", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
    N4: { name: "இடைநிலை", desc: "Elementary Japanese", color: "from-sky-500 to-indigo-600", bg: "bg-sky-50", text: "text-sky-700", border: "border-sky-200" },
    N3: { name: "முன்னேறிய இடைநிலை", desc: "Intermediate Japanese", color: "from-amber-500 to-orange-600", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
    N2: { name: "உயரடுக்கு நிலை", desc: "Pre-Advanced Japanese", color: "from-rose-500 to-pink-600", bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200" },
    N1: { name: "மேம்பட்ட நிலை", desc: "Advanced Japanese", color: "from-purple-500 to-indigo-700", bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" }
  };

  return (
    <div className="w-full bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-md select-none font-sans" id="jlpt-stats-dashboard">
      
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-red-50 text-red-600 rounded-xl">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-black text-zinc-900 dark:text-white font-serif tracking-tight">
              JLPT பாடத்திட்ட விவரங்கள் (Curriculum Inventory)
            </h2>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            N5 முதல் N1 வரையிலான கன்ஜி, சொற்கள், மற்றும் இலக்கண விதிகள் பற்றிய விரிவான புள்ளிவிவரங்கள்
          </p>
        </div>

        {/* Dynamic Navigation Tabs */}
        <div className="flex bg-zinc-100 dark:bg-zinc-850 p-1 rounded-xl self-start sm:self-auto shadow-inner">
          {[
            { id: "overview", label: "🔍 சுருக்கம் (Overview)" },
            { id: "levels", label: "🎯 நிலைவாரியாக (Levels)" },
            { id: "progress", label: "🏆 எனது முன்னேற்றம் (My Progress)" }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-white text-red-600 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: GENERAL OVERVIEW */}
      {activeTab === "overview" && (
        <div className="flex flex-col gap-6">
          
          {/* Big Totals Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* Total Kanji Card */}
            <div className="bg-red-50/50 hover:bg-red-50 dark:bg-red-950/20 dark:hover:bg-red-950/30 border border-red-100 dark:border-red-900/30 p-4 rounded-2xl flex flex-col gap-1 transition-all duration-300">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-red-700 dark:text-red-400">கன்ஜி (Kanji)</span>
                <span className="text-lg text-red-600 dark:text-red-400 font-bold font-serif">漢</span>
              </div>
              <span className="text-2xl sm:text-3xl font-black font-mono text-zinc-900 dark:text-white mt-1">
                {totalKanji}
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">எழுத உதவும் குறியீடுகள்</span>
            </div>

            {/* Total Vocabulary Card */}
            <div className="bg-blue-50/50 hover:bg-blue-50 dark:bg-blue-950/20 dark:hover:bg-blue-950/30 border border-blue-100 dark:border-blue-900/30 p-4 rounded-2xl flex flex-col gap-1 transition-all duration-300">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-700 dark:text-blue-400">சொல்வளம் (Vocab)</span>
                <BookOpen className="w-4.5 h-4.5 text-blue-500 dark:text-blue-400" />
              </div>
              <span className="text-2xl sm:text-3xl font-black font-mono text-zinc-900 dark:text-white mt-1">
                {totalVocab}
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">அன்றாடப் பயன்பாட்டு சொற்கள்</span>
            </div>

            {/* Total Grammar Card */}
            <div className="bg-emerald-50/50 hover:bg-emerald-50 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/30 p-4 rounded-2xl flex flex-col gap-1 transition-all duration-300">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">இலக்கணம் (Grammar)</span>
                <Book className="w-4.5 h-4.5 text-emerald-500 dark:text-emerald-400" />
              </div>
              <span className="text-2xl sm:text-3xl font-black font-mono text-zinc-900 dark:text-white mt-1">
                {totalGrammar}
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">வாக்கிய அமைப்பு விதிகள்</span>
            </div>

            {/* Total Lessons Card */}
            <div className="bg-amber-50/50 hover:bg-amber-50 dark:bg-amber-950/20 dark:hover:bg-amber-950/30 border border-amber-100 dark:border-amber-900/30 p-4 rounded-2xl flex flex-col gap-1 transition-all duration-300">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-700 dark:text-amber-400">பாடங்கள் (Lessons)</span>
                <Award className="w-4.5 h-4.5 text-amber-500 dark:text-amber-400" />
              </div>
              <span className="text-2xl sm:text-3xl font-black font-mono text-zinc-900 dark:text-white mt-1">
                {totalLessons}
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">விளக்கக் கற்றல் தொகுப்புகள்</span>
            </div>

          </div>

          {/* Quick Informational Grid */}
          <div className="bg-zinc-50 dark:bg-zinc-800/30 border border-zinc-150 dark:border-zinc-800/60 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">💡</span>
              <div>
                <h4 className="text-xs font-black text-zinc-800 dark:text-zinc-200">
                  ஜப்பானிய மொழி தேர்வு (JLPT) பற்றித் தெரியுமா?
                </h4>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 max-w-xl">
                  JLPT தேர்வு 5 நிலைகளைக் கொண்டது. <strong>N5</strong> என்பது மிக எளிமையான தொடக்கநிலை, மற்றும் <strong>N1</strong> என்பது மிக உயர்ந்த மேம்பட்ட நிலையாகும். இங்கு தமிழ் விளக்கங்களுடன் அனைத்து நிலைகளுக்கான பாடங்களும் உள்ளன.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-red-600 font-extrabold bg-red-50 dark:bg-red-950/20 px-3 py-1.5 rounded-xl border border-red-100 dark:border-red-900/10">
              <Award className="w-3.5 h-3.5 text-red-600" />
              <span>மொத்தம் {totalKanji + totalVocab + totalGrammar} கற்றல் கூறுகள்!</span>
            </div>
          </div>

          {/* Combined Visual Breakdown Bars */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-extrabold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
              பாடப்பொருள் பரவல் விகிதம் (Curriculum Distribution)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Kanji distribution bar */}
              <div className="bg-zinc-50/50 dark:bg-zinc-800/20 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-850">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200">கன்ஜி நிலைகள் (Kanji Distribution)</span>
                  <span className="text-xs font-mono font-bold text-zinc-500">{totalKanji} Kanjis</span>
                </div>
                <div className="h-5 flex rounded-full overflow-hidden shadow-inner bg-zinc-200 dark:bg-zinc-700">
                  {levels.map(lvl => {
                    const count = statsByLevel[lvl].kanji;
                    const percent = totalKanji > 0 ? (count / totalKanji) * 100 : 0;
                    if (count === 0) return null;
                    return (
                      <div 
                        key={lvl} 
                        style={{ width: `${percent}%` }}
                        className={`h-full flex items-center justify-center text-[9px] font-black text-white ${
                          lvl === "N5" ? "bg-emerald-500" :
                          lvl === "N4" ? "bg-sky-500" :
                          lvl === "N3" ? "bg-amber-500" :
                          lvl === "N2" ? "bg-rose-500" : "bg-purple-600"
                        }`}
                        title={`${lvl}: ${count} Kanjis (${percent.toFixed(0)}%)`}
                      >
                        {lvl}
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-2.5 mt-3 justify-center">
                  {levels.map(lvl => (
                    <div key={lvl} className="flex items-center gap-1.5 text-[10px] text-zinc-500">
                      <span className={`w-2.5 h-2.5 rounded-full ${
                        lvl === "N5" ? "bg-emerald-500" :
                        lvl === "N4" ? "bg-sky-500" :
                        lvl === "N3" ? "bg-amber-500" :
                        lvl === "N2" ? "bg-rose-500" : "bg-purple-600"
                      }`} />
                      <span>{lvl} ({statsByLevel[lvl].kanji})</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vocab distribution bar */}
              <div className="bg-zinc-50/50 dark:bg-zinc-800/20 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-850">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200">சொல்வள நிலைகள் (Vocabulary Distribution)</span>
                  <span className="text-xs font-mono font-bold text-zinc-500">{totalVocab} Words</span>
                </div>
                <div className="h-5 flex rounded-full overflow-hidden shadow-inner bg-zinc-200 dark:bg-zinc-700">
                  {levels.map(lvl => {
                    const count = statsByLevel[lvl].vocab;
                    const percent = totalVocab > 0 ? (count / totalVocab) * 100 : 0;
                    if (count === 0) return null;
                    return (
                      <div 
                        key={lvl} 
                        style={{ width: `${percent}%` }}
                        className={`h-full flex items-center justify-center text-[9px] font-black text-white ${
                          lvl === "N5" ? "bg-emerald-500" :
                          lvl === "N4" ? "bg-sky-500" :
                          lvl === "N3" ? "bg-amber-500" :
                          lvl === "N2" ? "bg-rose-500" : "bg-purple-600"
                        }`}
                        title={`${lvl}: ${count} Words (${percent.toFixed(0)}%)`}
                      >
                        {lvl}
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-2.5 mt-3 justify-center">
                  {levels.map(lvl => (
                    <div key={lvl} className="flex items-center gap-1.5 text-[10px] text-zinc-500">
                      <span className={`w-2.5 h-2.5 rounded-full ${
                        lvl === "N5" ? "bg-emerald-500" :
                        lvl === "N4" ? "bg-sky-500" :
                        lvl === "N3" ? "bg-amber-500" :
                        lvl === "N2" ? "bg-rose-500" : "bg-purple-600"
                      }`} />
                      <span>{lvl} ({statsByLevel[lvl].vocab})</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* TAB 2: LEVEL-BY-LEVEL GRID BREAKDOWN */}
      {activeTab === "levels" && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {levels.map((lvl) => {
            const levelStats = statsByLevel[lvl];
            const meta = levelMeta[lvl];
            const isHovered = hoveredLevel === lvl;

            return (
              <div
                key={lvl}
                onMouseEnter={() => setHoveredLevel(lvl)}
                onMouseLeave={() => setHoveredLevel(null)}
                className={`bg-zinc-50 dark:bg-zinc-800/10 border-2 rounded-2xl p-4 flex flex-col gap-3.5 transition-all duration-300 transform ${
                  isHovered 
                    ? "scale-102 border-red-250 shadow-md bg-white dark:bg-zinc-850" 
                    : "border-zinc-150 dark:border-zinc-800"
                }`}
              >
                {/* Level Title Tag */}
                <div className={`p-3 rounded-xl bg-gradient-to-br ${meta.color} text-white text-center flex flex-col shadow-sm`}>
                  <span className="text-xl font-black font-serif tracking-wide">{lvl}</span>
                  <span className="text-[10px] font-bold mt-0.5 leading-none opacity-90">{meta.name}</span>
                </div>

                <div className="text-[10px] font-sans text-center text-zinc-400 font-bold tracking-tight">
                  {meta.desc}
                </div>

                {/* Sub-item counts */}
                <div className="flex flex-col gap-2 mt-1">
                  
                  {/* Kanji count */}
                  <div className="flex items-center justify-between text-xs border-b border-zinc-100 dark:border-zinc-800/60 pb-1.5">
                    <span className="text-zinc-500 flex items-center gap-1">
                      <span className="text-[10px]">🈲</span> கன்ஜி
                    </span>
                    <span className="font-bold text-zinc-800 dark:text-white font-mono bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-[11px]">
                      {levelStats.kanji}
                    </span>
                  </div>

                  {/* Vocab count */}
                  <div className="flex items-center justify-between text-xs border-b border-zinc-100 dark:border-zinc-800/60 pb-1.5">
                    <span className="text-zinc-500 flex items-center gap-1">
                      <span className="text-[10px]">📖</span> சொற்கள்
                    </span>
                    <span className="font-bold text-zinc-800 dark:text-white font-mono bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-[11px]">
                      {levelStats.vocab}
                    </span>
                  </div>

                  {/* Grammar count */}
                  <div className="flex items-center justify-between text-xs border-b border-zinc-100 dark:border-zinc-800/60 pb-1.5">
                    <span className="text-zinc-500 flex items-center gap-1">
                      <span className="text-[10px]">✍️</span> இலக்கணம்
                    </span>
                    <span className="font-bold text-zinc-800 dark:text-white font-mono bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-[11px]">
                      {levelStats.grammar}
                    </span>
                  </div>

                  {/* Lessons count */}
                  <div className="flex items-center justify-between text-xs pb-0.5">
                    <span className="text-zinc-500 flex items-center gap-1">
                      <span className="text-[10px]">🎓</span> பாடங்கள்
                    </span>
                    <span className="font-bold text-zinc-800 dark:text-white font-mono bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-[11px]">
                      {levelStats.lessons}
                    </span>
                  </div>

                </div>

                {/* total level-specific resources bar */}
                <div className="mt-auto pt-2 text-[10px] font-bold text-center text-red-500 bg-red-50/40 dark:bg-red-950/10 py-1 rounded-lg">
                  மொத்தம் {levelStats.kanji + levelStats.vocab + levelStats.grammar} பாடக்கூறுகள்
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: USER LEARNING PROGRESS (Gamified Dashboard) */}
      {activeTab === "progress" && (
        <div className="flex flex-col gap-6">
          
          {/* User overall completion status card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-gradient-to-br from-zinc-50 to-zinc-100/50 dark:from-zinc-850 dark:to-zinc-900 border border-zinc-150 dark:border-zinc-800 p-5 rounded-2xl">
            
            <div className="md:col-span-1 flex flex-col items-center text-center p-3 border-r border-zinc-200 dark:border-zinc-800 last:border-0">
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-950/20 text-red-600 flex items-center justify-center text-2xl mb-2 shadow-sm">
                🎓
              </div>
              <h4 className="text-xs font-bold text-zinc-500">முடித்த பாடங்கள்</h4>
              <span className="text-3xl font-black font-mono text-zinc-900 dark:text-white mt-1">
                {completedLessons.length} <span className="text-sm font-normal text-zinc-400">/ {totalLessons}</span>
              </span>
              <p className="text-[10px] text-zinc-400 mt-0.5">அறிமுக வகுப்புகள்</p>
            </div>

            <div className="md:col-span-1 flex flex-col items-center text-center p-3 border-r border-zinc-200 dark:border-zinc-800 last:border-0">
              <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-950/20 text-blue-600 flex items-center justify-center text-2xl mb-2 shadow-sm">
                📚
              </div>
              <h4 className="text-xs font-bold text-zinc-500">கற்ற வார்த்தைகள்</h4>
              <span className="text-3xl font-black font-mono text-zinc-900 dark:text-white mt-1">
                {totalLearnedVocab} <span className="text-sm font-normal text-zinc-400">/ {totalVocab}</span>
              </span>
              <p className="text-[10px] text-zinc-400 mt-0.5">சொல்வளப் பேழையில் இருந்து</p>
            </div>

            <div className="md:col-span-1 flex flex-col items-center text-center p-3 last:border-0">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 flex items-center justify-center text-2xl mb-2 shadow-sm">
                ✍️
              </div>
              <h4 className="text-xs font-bold text-zinc-500">கற்ற கன்ஜிகள்</h4>
              <span className="text-3xl font-black font-mono text-zinc-900 dark:text-white mt-1">
                {totalLearnedKanji} <span className="text-sm font-normal text-zinc-400">/ {totalKanji}</span>
              </span>
              <p className="text-[10px] text-zinc-400 mt-0.5">கன்ஜி அகராதியிலிருந்து</p>
            </div>

          </div>

          {/* Level wise Progress Bars */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-extrabold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
              ஒவ்வொரு நிலையிலும் எனது முன்னேற்றம் (My Level Progress)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {levels.map(lvl => {
                const prog = userProgressByLevel[lvl];
                const meta = levelMeta[lvl];
                
                // Calculate percentage (weigh vocab and kanji evenly)
                const totalTarget = prog.vocab.total + prog.kanji.total;
                const totalEarned = prog.vocab.learned + prog.kanji.learned;
                const percentage = totalTarget > 0 ? (totalEarned / totalTarget) * 100 : 0;

                return (
                  <div key={lvl} className="bg-white dark:bg-zinc-800/10 border border-zinc-150 dark:border-zinc-800 p-4 rounded-2xl flex flex-col gap-3">
                    
                    {/* Level label & total percentage badge */}
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black text-white bg-gradient-to-r ${meta.color}`}>
                          {lvl}
                        </span>
                        <span className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200">
                          {meta.name}
                        </span>
                      </div>
                      <span className="text-xs font-black font-mono text-red-600 dark:text-red-400">
                        {percentage.toFixed(0)}% முடிந்தது
                      </span>
                    </div>

                    {/* Progress Bar Container */}
                    <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden shadow-inner">
                      <div 
                        style={{ width: `${percentage}%` }}
                        className={`h-full rounded-full bg-gradient-to-r ${meta.color} transition-all duration-500`}
                      />
                    </div>

                    {/* Breakdown sub-items */}
                    <div className="grid grid-cols-3 gap-2 text-[10px] text-zinc-500 mt-1">
                      
                      {/* Vocabulary learned count */}
                      <div className="flex flex-col bg-zinc-50 dark:bg-zinc-800/20 p-2 rounded-lg text-center border border-zinc-100 dark:border-zinc-800/50">
                        <span className="font-bold text-zinc-700 dark:text-zinc-300">சொற்கள் (Vocab)</span>
                        <span className="font-mono font-extrabold text-zinc-950 dark:text-white mt-0.5 text-xs">
                          {prog.vocab.learned} / {prog.vocab.total}
                        </span>
                      </div>

                      {/* Kanji mastered count */}
                      <div className="flex flex-col bg-zinc-50 dark:bg-zinc-800/20 p-2 rounded-lg text-center border border-zinc-100 dark:border-zinc-800/50">
                        <span className="font-bold text-zinc-700 dark:text-zinc-300">கன்ஜி (Kanji)</span>
                        <span className="font-mono font-extrabold text-zinc-950 dark:text-white mt-0.5 text-xs">
                          {prog.kanji.learned} / {prog.kanji.total}
                        </span>
                      </div>

                      {/* Lessons completed count */}
                      <div className="flex flex-col bg-zinc-50 dark:bg-zinc-800/20 p-2 rounded-lg text-center border border-zinc-100 dark:border-zinc-800/50">
                        <span className="font-bold text-zinc-700 dark:text-zinc-300">வகுப்புகள் (Lessons)</span>
                        <span className="font-mono font-extrabold text-zinc-950 dark:text-white mt-0.5 text-xs">
                          {prog.lessons.completed} / {prog.lessons.total}
                        </span>
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
