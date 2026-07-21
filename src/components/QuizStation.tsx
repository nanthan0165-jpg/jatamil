import React, { useState, useEffect } from "react";
import { Check, X, Award, ShieldAlert, RefreshCw, Bookmark, Search, Trophy, ChevronLeft, ChevronRight, SlidersHorizontal, BookOpen, Book, Star, Zap } from "lucide-react";
import { VOCABULARY, VocabWord } from "../data/vocabulary";
import { KANJI_DATA, KanjiCharacter } from "../data/kanji";
import { GRAMMAR, GrammarPoint } from "../data/grammar";

interface QuizStationProps {
  currentLevel: "N5" | "N4" | "N3" | "N2" | "N1";
  onAddXp: (xp: number) => void;
  onLogActivity: (icon: string, text: string) => void;
}

interface Question {
  questionText: string;
  jpSpeechText: string; // Text to speak when playing
  hint: string;
  correctAnswer: string;
  options: string[];
}

// Deterministic seed-based pseudo-random number generator
function createSeededRandom(seed: number) {
  let s = seed;
  return function() {
    // Linear Congruential Generator (LCG) parameters
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

// Deterministic seed-based shuffle
function seededShuffle<T>(array: T[], randomFn: () => number): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }
  return arr;
}

export function QuizStation({ currentLevel, onAddXp, onLogActivity }: QuizStationProps) {
  // Navigation Tabs: "preset" (300 Practice Exams) or "quick" (Original Quick Practice)
  const [viewMode, setViewMode] = useState<"preset" | "quick">("preset");
  
  // Quick Practice Active Tab
  const [activeTab, setActiveTab] = useState<"vocab" | "kanji" | "grammar" | "reverse">("vocab");
  
  // Exam Engine State
  const [isPlaying, setIsPlaying] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answerChecked, setAnswerChecked] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  
  // Distinguish between preset exam and quick practice
  const [quizSource, setQuizSource] = useState<"quick" | "preset">("preset");
  const [currentExamNumber, setCurrentExamNumber] = useState<number | null>(null);

  // 300 Exams Progression Storage
  const [completedExams, setCompletedExams] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem("nihongotamil_completed_exams");
      try { return saved ? JSON.parse(saved) : []; } catch(e) { return []; }
    } catch (e) {
      return [];
    }
  });

  // Preset Exam Catalog Filters & Pagination
  const [catalogLevel, setCatalogLevel] = useState<"All" | "N5" | "N4" | "N3" | "N2" | "N1">("All");
  const [catalogType, setCatalogType] = useState<"All" | "vocab" | "kanji" | "grammar" | "reverse" | "mixed">("All");
  const [catalogStatus, setCatalogStatus] = useState<"All" | "passed" | "unattempted">("All");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogPage, setCatalogPage] = useState(1);
  const itemsPerPage = 12;

  // Retrieve Exam metadata dynamically
  const getExamMeta = (num: number) => {
    let lvl: "N5" | "N4" | "N3" | "N2" | "N1" = "N5";
    if (num <= 60) lvl = "N5";
    else if (num <= 120) lvl = "N4";
    else if (num <= 180) lvl = "N3";
    else if (num <= 240) lvl = "N2";
    else lvl = "N1";

    const typeIdx = num % 5;
    let type: "vocab" | "kanji" | "grammar" | "reverse" | "mixed" = "vocab";
    let label = "சொல்வளம் (Vocab)";
    let icon = "📚";
    let desc = "வார்த்தைகளின் தமிழ் அர்த்தத்தைக் கண்டறிதல்.";

    if (typeIdx === 1) {
      type = "vocab";
      label = "சொல்வளம்";
      icon = "📚";
      desc = "ஜப்பானிய வார்த்தைகளின் தமிழ் அர்த்தத்தைக் கண்டறிதல்.";
    } else if (typeIdx === 2) {
      type = "kanji";
      label = "கன்ஜி";
      icon = "漢";
      desc = "காஞ்சி எழுத்துகளின் தமிழ் அர்த்தங்களைச் சோதித்தல்.";
    } else if (typeIdx === 3) {
      type = "grammar";
      label = "இலக்கணம்";
      icon = "📖";
      desc = "முக்கிய இலக்கண வாக்கிய விதிகளின் பயன்பாடுகள்.";
    } else if (typeIdx === 4) {
      type = "reverse";
      label = "தலைகீழ்";
      icon = "🔄";
      desc = "தமிழ்க் குறிப்பிற்கு இணையான ஜப்பானிய வார்த்தை.";
    } else {
      type = "mixed";
      label = "பொதுக் கலவை";
      icon = "⭐";
      desc = "சொற்கள், எழுத்துகள் மற்றும் இலக்கணக் கூட்டுத் தேர்வு.";
    }

    return { num, lvl, type, label, icon, desc };
  };

  // Generate 300 exams on demand
  const presetExamsList = Array.from({ length: 300 }, (_, i) => getExamMeta(i + 1));

  // Seeded deterministic quiz generator
  const generateSeededQuiz = (examNum: number) => {
    const rand = createSeededRandom(examNum * 997 + 12345);
    const meta = getExamMeta(examNum);
    const lvl = meta.lvl;
    const type = meta.type;

    let pool: Question[] = [];

    // Helper to get vocab questions
    const addVocabToPool = (targetLvl: typeof lvl, count: number) => {
      let list = VOCABULARY.filter(v => v.jlpt === targetLvl);
      if (list.length < 4) {
        list = VOCABULARY; // fallback
      }
      const shuffledList = seededShuffle(list, rand);
      shuffledList.slice(0, count).forEach(v => {
        const otherWords = list.filter(item => item.jp !== v.jp);
        const wrongOptions = seededShuffle(otherWords, rand).slice(0, 3).map(item => item.ta);
        const options = seededShuffle([v.ta, ...wrongOptions], rand);

        pool.push({
          questionText: v.jp,
          jpSpeechText: v.jp,
          hint: `${v.kana} (${v.rom}) · ${v.wtype}`,
          correctAnswer: v.ta,
          options
        });
      });
    };

    // Helper to get reverse vocab questions
    const addReverseToPool = (targetLvl: typeof lvl, count: number) => {
      let list = VOCABULARY.filter(v => v.jlpt === targetLvl);
      if (list.length < 4) {
        list = VOCABULARY; // fallback
      }
      const shuffledList = seededShuffle(list, rand);
      shuffledList.slice(0, count).forEach(v => {
        const otherWords = list.filter(item => item.jp !== v.jp);
        const wrongOptions = seededShuffle(otherWords, rand).slice(0, 3).map(item => item.jp);
        const options = seededShuffle([v.jp, ...wrongOptions], rand);

        pool.push({
          questionText: v.ta,
          jpSpeechText: v.jp,
          hint: v.rom,
          correctAnswer: v.jp,
          options
        });
      });
    };

    // Helper to get kanji questions
    const addKanjiToPool = (targetLvl: typeof lvl, count: number) => {
      let list = KANJI_DATA.filter(k => k.jlpt === targetLvl);
      if (list.length < 4) {
        list = KANJI_DATA; // fallback
      }
      const shuffledList = seededShuffle(list, rand);
      shuffledList.slice(0, count).forEach(k => {
        const otherKanji = list.filter(item => item.char !== k.char);
        const wrongOptions = seededShuffle(otherKanji, rand).slice(0, 3).map(item => item.tamil);
        const options = seededShuffle([k.tamil, ...wrongOptions], rand);

        pool.push({
          questionText: k.char,
          jpSpeechText: k.char,
          hint: `ON: ${k.on} | KUN: ${k.kun} · ${k.strokes} Strokes`,
          correctAnswer: k.tamil,
          options
        });
      });
    };

    // Helper to get grammar questions
    const addGrammarToPool = (targetLvl: typeof lvl, count: number) => {
      let list = GRAMMAR.filter(g => g.jlpt === targetLvl);
      if (list.length < 4) {
        list = GRAMMAR; // fallback
      }
      const shuffledList = seededShuffle(list, rand);
      shuffledList.slice(0, count).forEach(g => {
        const otherGrammar = list.filter(item => item.sym !== g.sym);
        const wrongOptions = seededShuffle(otherGrammar, rand).slice(0, 3).map(item => item.fn);
        const options = seededShuffle([g.fn, ...wrongOptions], rand);

        pool.push({
          questionText: g.sym,
          jpSpeechText: g.sym,
          hint: g.name,
          correctAnswer: g.fn,
          options
        });
      });
    };

    if (type === "vocab") {
      addVocabToPool(lvl, 10);
    } else if (type === "reverse") {
      addReverseToPool(lvl, 10);
    } else if (type === "kanji") {
      addKanjiToPool(lvl, 10);
    } else if (type === "grammar") {
      addGrammarToPool(lvl, 10);
    } else {
      // Mixed: 4 vocab, 2 reverse, 2 kanji, 2 grammar
      addVocabToPool(lvl, 4);
      addReverseToPool(lvl, 2);
      addKanjiToPool(lvl, 2);
      addGrammarToPool(lvl, 2);
    }

    // Return exactly 10 questions shuffled deterministically
    return seededShuffle(pool, rand).slice(0, 10);
  };

  // Generate quick quiz questions based on selected tab and active level
  const generateQuiz = () => {
    let pool: Question[] = [];

    if (activeTab === "vocab") {
      const vocabList = VOCABULARY.filter(v => v.jlpt === currentLevel);
      if (vocabList.length < 4) return null;

      vocabList.forEach(v => {
        const wrongs = vocabList
          .filter(item => item.jp !== v.jp)
          .map(item => item.ta);
        
        const shuffledWrongs = [...wrongs].sort(() => Math.random() - 0.5).slice(0, 3);
        const options = [v.ta, ...shuffledWrongs].sort(() => Math.random() - 0.5);

        pool.push({
          questionText: v.jp,
          jpSpeechText: v.jp,
          hint: `${v.kana} (${v.rom}) · ${v.wtype}`,
          correctAnswer: v.ta,
          options
        });
      });
    } else if (activeTab === "kanji") {
      const kanjiList = KANJI_DATA.filter(k => k.jlpt === currentLevel);
      if (kanjiList.length < 4) return null;

      kanjiList.forEach(k => {
        const wrongs = kanjiList
          .filter(item => item.char !== k.char)
          .map(item => item.tamil);
        
        const shuffledWrongs = [...wrongs].sort(() => Math.random() - 0.5).slice(0, 3);
        const options = [k.tamil, ...shuffledWrongs].sort(() => Math.random() - 0.5);

        pool.push({
          questionText: k.char,
          jpSpeechText: k.char,
          hint: `ON: ${k.on} | KUN: ${k.kun} · ${k.strokes} Strokes`,
          correctAnswer: k.tamil,
          options
        });
      });
    } else if (activeTab === "grammar") {
      const grammarList = GRAMMAR.filter(g => g.jlpt === currentLevel);
      if (grammarList.length < 4) return null;

      grammarList.forEach(g => {
        const shuffledWrongs = grammarList
          .filter(item => item.sym !== g.sym)
          .map(item => item.fn)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);

        const options = [g.fn, ...shuffledWrongs].sort(() => Math.random() - 0.5);

        pool.push({
          questionText: g.sym,
          jpSpeechText: g.sym,
          hint: g.name,
          correctAnswer: g.fn,
          options
        });
      });
    } else if (activeTab === "reverse") {
      const vocabList = VOCABULARY.filter(v => v.jlpt === currentLevel);
      if (vocabList.length < 4) return null;

      vocabList.forEach(v => {
        const wrongs = vocabList
          .filter(item => item.jp !== v.jp)
          .map(item => item.jp);
        
        const shuffledWrongs = [...wrongs].sort(() => Math.random() - 0.5).slice(0, 3);
        const options = [v.jp, ...shuffledWrongs].sort(() => Math.random() - 0.5);

        pool.push({
          questionText: v.ta,
          jpSpeechText: v.jp,
          hint: v.rom,
          correctAnswer: v.jp,
          options
        });
      });
    }

    const finalQuiz = [...pool].sort(() => Math.random() - 0.5).slice(0, 10);
    return finalQuiz;
  };

  const handleStartQuiz = () => {
    const quiz = generateQuiz();
    if (!quiz) {
      alert(`மன்னிக்கவும்! ${currentLevel} மட்டத்தில் தேர்வு செய்யப் போதுமான தரவுகள் (குறைந்தது 4) இல்லை.`);
      return;
    }
    setQuestions(quiz);
    setQuizSource("quick");
    setCurrentExamNumber(null);
    setCurrentIndex(0);
    setScore(0);
    setSelectedOption(null);
    setAnswerChecked(false);
    setQuizFinished(false);
    setIsPlaying(true);
  };

  const handleStartPresetExam = (examNum: number) => {
    const quiz = generateSeededQuiz(examNum);
    if (!quiz || quiz.length === 0) {
      alert(`மன்னிக்கவும்! இந்தத் தேர்வுக்கான வினாக்களை உருவாக்கப் போதுமான தரவுகள் இல்லை.`);
      return;
    }
    setQuestions(quiz);
    setQuizSource("preset");
    setCurrentExamNumber(examNum);
    setCurrentIndex(0);
    setScore(0);
    setSelectedOption(null);
    setAnswerChecked(false);
    setQuizFinished(false);
    setIsPlaying(true);
  };

  // Speak when question changes
  useEffect(() => {
    if (isPlaying && questions.length > 0 && (quizSource === "preset" || activeTab !== "reverse")) {
      const currentQ = questions[currentIndex];
      if (currentQ && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(currentQ.jpSpeechText);
        u.lang = "ja-JP";
        u.rate = 0.8;
        window.speechSynthesis.speak(u);
      }
    }
  }, [isPlaying, currentIndex, questions, activeTab, quizSource]);

  const speakActiveJP = () => {
    if (questions.length === 0) return;
    const currentQ = questions[currentIndex];
    if (currentQ && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(currentQ.jpSpeechText);
      u.lang = "ja-JP";
      u.rate = 0.8;
      window.speechSynthesis.speak(u);
    }
  };

  const handleOptionSelect = (option: string) => {
    if (answerChecked) return;
    setSelectedOption(option);
  };

  const handleCheckAnswer = () => {
    if (!selectedOption || answerChecked) return;
    setAnswerChecked(true);

    const currentQ = questions[currentIndex];
    if (selectedOption === currentQ.correctAnswer) {
      setScore(prev => prev + 1);
      onAddXp(10); // Award +10 XP for correct answer
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setAnswerChecked(false);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setQuizFinished(true);
      
      // If it is a preset exam of the 300 Exams
      if (quizSource === "preset" && currentExamNumber) {
        const isPassed = score >= 7; // passing score is 7/10
        if (isPassed) {
          if (!completedExams.includes(currentExamNumber)) {
            const updated = [...completedExams, currentExamNumber];
            setCompletedExams(updated);
            localStorage.setItem("nihongotamil_completed_exams", JSON.stringify(updated));
          }
          onAddXp(50); // +50 XP bonus for passing!
          onLogActivity("🏆", `மாதிரித் தேர்வு #${currentExamNumber} இல் தேர்ச்சி பெற்று 50 XP வென்றார்! (${score}/10)`);
        } else {
          onLogActivity("🎯", `மாதிரித் தேர்வு #${currentExamNumber} ஐ விளையாடினார். (${score}/10)`);
        }
      } else {
        // Quick practice activity logging
        onLogActivity("🎯", `${currentLevel} மட்டத் தேர்வில் ${score}/${questions.length} மதிப்பெண் பெற்றார்.`);
      }
    }
  };

  const getMotivationalMessage = () => {
    const ratio = score / questions.length;
    if (ratio === 1) return { em: "🏆", msg: "அற்புதமான தேர்ச்சி! 素晴らしい！", sub: "நீங்கள் ஒரு ஜப்பானிய மேதாவி!" };
    if (ratio >= 0.7) return { em: "🎉", msg: "மிகவும் நன்று! すごい！", sub: "தேர்வில் வெற்றி பெற்றுள்ளீர்கள்!" };
    if (ratio >= 0.5) return { em: "💪", msg: "நல்ல முயற்சி! がんばった！", sub: "தொடர்ந்து பயிற்சி செய்யுங்கள்!" };
    return { em: "🌸", msg: "மீண்டும் முயற்சி செய்வோம்!", sub: "ஒவ்வொரு தோல்வியும் வெற்றிக்கான ஒரு படி!" };
  };

  const handleRestart = () => {
    if (quizSource === "preset" && currentExamNumber) {
      handleStartPresetExam(currentExamNumber);
    } else {
      handleStartQuiz();
    }
  };

  // Filter 300 Exams lists
  const filteredPresetExams = presetExamsList.filter(exam => {
    // JLPT level filter
    if (catalogLevel !== "All" && exam.lvl !== catalogLevel) return false;
    
    // Exam Type filter
    if (catalogType !== "All" && exam.type !== catalogType) return false;
    
    // Status filter
    const isPassed = completedExams.includes(exam.num);
    if (catalogStatus === "passed" && !isPassed) return false;
    if (catalogStatus === "unattempted" && isPassed) return false;

    // Search filter (number or level or title/type)
    if (catalogSearch) {
      const s = catalogSearch.toLowerCase().trim();
      const matchNum = exam.num.toString() === s || `exam ${exam.num}`.includes(s) || `#${exam.num}`.includes(s);
      const matchLvl = exam.lvl.toLowerCase().includes(s);
      const matchLabel = exam.label.toLowerCase().includes(s);
      const matchDesc = exam.desc.toLowerCase().includes(s);
      if (!matchNum && !matchLvl && !matchLabel && !matchDesc) return false;
    }

    return true;
  });

  // Paginated List
  const totalPages = Math.ceil(filteredPresetExams.length / itemsPerPage);
  const displayedPresetExams = filteredPresetExams.slice(
    (catalogPage - 1) * itemsPerPage,
    catalogPage * itemsPerPage
  );

  // Reset page when filters change
  useEffect(() => {
    setCatalogPage(1);
  }, [catalogLevel, catalogType, catalogStatus, catalogSearch]);

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col gap-6" id="quiz_station_card">
      
      {/* Quiz Intro Menu Header */}
      {!isPlaying ? (
        <div className="flex flex-col gap-6">
          
          {/* Header Title & Tab Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white font-sans flex items-center gap-2">
                <span className="p-1 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded">🎯</span>
                <span>தேர்வு நிலையம் (Exam Station)</span>
              </h2>
              <p className="text-xs text-zinc-500 font-sans leading-relaxed">
                உங்களின் ஜப்பானிய மொழித் திறனைச் சோதித்துப் பார்த்து உத்தியோகபூர்வமாகத் தேர்ச்சி பெறுங்கள்.
              </p>
            </div>

            {/* Mode Switcher */}
            <div className="flex bg-zinc-100 dark:bg-zinc-800/80 p-1 rounded-xl self-start lg:self-center">
              <button
                onClick={() => setViewMode("preset")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === "preset"
                    ? "bg-white dark:bg-zinc-700 text-red-600 dark:text-red-400 shadow-sm"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>300 மாதிரித் தேர்வுகள் (300 Exams)</span>
              </button>
              <button
                onClick={() => setViewMode("quick")}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === "quick"
                    ? "bg-white dark:bg-zinc-700 text-red-600 dark:text-red-400 shadow-sm"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>விரைவுப் பயிற்சி (Quick Drill)</span>
              </button>
            </div>
          </div>

          {/* VIEW MODE 1: 300 PRESET EXAMS VIEW */}
          {viewMode === "preset" && (
            <div className="flex flex-col gap-6 animate-fade-in animate-duration-300">
              
              {/* Overall Progress Dashboard Banner */}
              <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4 bg-gradient-to-br from-red-50/40 to-rose-50/10 dark:from-red-950/10 dark:to-zinc-900 border border-red-100/60 dark:border-red-900/10 p-5 rounded-2xl">
                <div className="flex items-center gap-3.5 col-span-2">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-400 to-amber-600 flex items-center justify-center text-white text-xl shadow-md border border-amber-300">
                    🏆
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-baseline">
                      <h4 className="font-extrabold text-zinc-900 dark:text-white text-sm sm:text-base">
                        தேர்வு முன்னேற்றப் பலகை (Exam Progress Dashboard)
                      </h4>
                      <span className="text-xs font-extrabold font-mono text-amber-600 dark:text-amber-400">
                        {completedExams.length} / 300 Passed
                      </span>
                    </div>
                    {/* Radial progress line */}
                    <div className="w-full h-2.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden mt-1.5 border border-zinc-100 dark:border-zinc-800">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-400 via-orange-500 to-red-600 transition-all duration-1000 rounded-full"
                        style={{ width: `${(completedExams.length / 300) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-400 mt-1 block">
                      ஒவ்வொரு தேர்விலும் <strong>70% (7/10)</strong> மதிப்பெண்கள் பெற்றால் தேர்ச்சி அடைவீர்கள்! +50 XP போனஸ் கிடைக்கும்.
                    </span>
                  </div>
                </div>
                <div className="bg-white dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800/80 p-3.5 rounded-xl text-center shadow-sm">
                  <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-wider block">மதிப்பீடு (Total Rating)</span>
                  <span className="text-2xl font-black font-mono text-zinc-800 dark:text-white mt-1 block">
                    {Math.round((completedExams.length / 300) * 100)}%
                  </span>
                  <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold block mt-0.5">
                    +{completedExams.length * 50} Extra XP Gained!
                  </span>
                </div>
              </div>

              {/* Filters Panel */}
              <div className="bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 flex flex-col gap-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-400" />
                  <span>தேர்வுகளை வடிகட்டுக (Filter Practice Exams):</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  {/* Search bar */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="தேர்வு எண் அல்லது பெயர்..."
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 transition-all"
                    />
                  </div>

                  {/* Level selection */}
                  <select
                    value={catalogLevel}
                    onChange={(e: any) => setCatalogLevel(e.target.value)}
                    className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-850 dark:text-zinc-200 outline-none focus:border-red-500 cursor-pointer"
                  >
                    <option value="All">All JLPT Levels (எல்லா மட்டங்களும்)</option>
                    <option value="N5">JLPT N5 (அடிப்படை நிலை)</option>
                    <option value="N4">JLPT N4 (தொடக்க நிலை)</option>
                    <option value="N3">JLPT N3 (இடைநிலை)</option>
                    <option value="N2">JLPT N2 (உயரடுக்கு நிலை)</option>
                    <option value="N1">JLPT N1 (மேம்பட்ட நிலை)</option>
                  </select>

                  {/* Type Selection */}
                  <select
                    value={catalogType}
                    onChange={(e: any) => setCatalogType(e.target.value)}
                    className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-850 dark:text-zinc-200 outline-none focus:border-red-500 cursor-pointer"
                  >
                    <option value="All">All Exam Focuses (அனைத்து வகைகள்)</option>
                    <option value="vocab">Vocabulary Focus (சொல்வளம்)</option>
                    <option value="kanji">Kanji Focus (காஞ்சி எழுத்து)</option>
                    <option value="grammar">Grammar Focus (இலக்கணம்)</option>
                    <option value="reverse">Reverse Translate (தமிழ் → ஜப்பானியம்)</option>
                    <option value="mixed">Mixed Combination (பொதுக் கலவை)</option>
                  </select>

                  {/* Status selection */}
                  <select
                    value={catalogStatus}
                    onChange={(e: any) => setCatalogStatus(e.target.value)}
                    className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-850 dark:text-zinc-200 outline-none focus:border-red-500 cursor-pointer"
                  >
                    <option value="All">All Status (அனைத்து நிலை)</option>
                    <option value="passed">Passed Only (தேர்ச்சி பெற்றவை)</option>
                    <option value="unattempted">Unattempted Only (முயற்சிக்காதவை)</option>
                  </select>
                </div>
              </div>

              {/* Grid of 300 Exams */}
              {displayedPresetExams.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {displayedPresetExams.map((exam) => {
                    const isPassed = completedExams.includes(exam.num);
                    
                    // Determine styling based on JLPT level
                    let lvlBadge = "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/30";
                    if (exam.lvl === "N4") lvlBadge = "bg-sky-50 text-sky-700 dark:bg-sky-950/30 dark:text-sky-400 border-sky-200 dark:border-sky-900/30";
                    if (exam.lvl === "N3") lvlBadge = "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-200 dark:border-amber-900/30";
                    if (exam.lvl === "N2") lvlBadge = "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border-rose-200 dark:border-rose-900/30";
                    if (exam.lvl === "N1") lvlBadge = "bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400 border-purple-200 dark:border-purple-900/30";

                    return (
                      <div
                        key={exam.num}
                        onClick={() => handleStartPresetExam(exam.num)}
                        className={`group relative p-4 rounded-xl border transition-all duration-300 flex flex-col gap-2 cursor-pointer hover:scale-[1.015] active:scale-[0.98] ${
                          isPassed
                            ? "bg-emerald-50/10 dark:bg-emerald-950/5 border-emerald-300/40 dark:border-emerald-800/20 hover:border-emerald-400"
                            : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-850 hover:border-red-400/80 dark:hover:border-red-500/80 hover:shadow-md"
                        }`}
                      >
                        {/* Title Row */}
                        <div className="flex items-start justify-between gap-1.5">
                          <span className="text-[11px] font-black font-mono text-zinc-400 dark:text-zinc-500 tracking-wider">
                            EXAM #{exam.num}
                          </span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${lvlBadge}`}>
                            JLPT {exam.lvl}
                          </span>
                        </div>

                        {/* Middle Focus Type */}
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xl">{exam.icon}</span>
                          <div className="flex flex-col">
                            <span className="text-xs font-extrabold text-zinc-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                              {exam.label}
                            </span>
                            <span className="text-[9px] text-zinc-400 font-sans tracking-wide">
                              10 Questions · 🪙 +50 XP
                            </span>
                          </div>
                        </div>

                        {/* Description */}
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans mt-1">
                          {exam.desc}
                        </p>

                        {/* Passed Banner / Hover Action Button */}
                        <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/80 pt-2.5 mt-auto">
                          {isPassed ? (
                            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-extrabold text-[10px]">
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                              <span>தேர்ச்சி (PASSED)</span>
                            </div>
                          ) : (
                            <span className="text-[10px] text-zinc-400 group-hover:text-red-500 transition-colors">
                              துவக்கப்படாதது (Not Attempted)
                            </span>
                          )}
                          <span className="text-[10px] font-black text-red-600 dark:text-red-400 group-hover:translate-x-1 transition-transform">
                            PLAY ▶
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 px-4 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                  <div className="text-4xl">🔍</div>
                  <h3 className="font-bold text-zinc-800 dark:text-white mt-2.5">மன்னிக்கவும், தேர்வுகள் ஏதும் கிடைக்கவில்லை.</h3>
                  <p className="text-xs text-zinc-500 mt-1">விளக்கங்களைத் மாற்றி வேறு சொற்களைத் தேடுங்கள்.</p>
                </div>
              )}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 pt-4 mt-2">
                  <span className="text-xs text-zinc-500">
                    Showing <strong>{((catalogPage - 1) * itemsPerPage) + 1} - {Math.min(catalogPage * itemsPerPage, filteredPresetExams.length)}</strong> of <strong>{filteredPresetExams.length}</strong> Exams
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCatalogPage(p => Math.max(1, p - 1))}
                      disabled={catalogPage === 1}
                      className="p-1.5 border border-zinc-200 dark:border-zinc-700 hover:border-red-500 dark:hover:border-red-500 disabled:opacity-40 disabled:hover:border-zinc-200 rounded-lg cursor-pointer transition-colors"
                      title="முந்தைய பக்கம்"
                    >
                      <ChevronLeft className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                    </button>
                    <span className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200 font-mono px-2">
                      {catalogPage} / {totalPages}
                    </span>
                    <button
                      onClick={() => setCatalogPage(p => Math.min(totalPages, p + 1))}
                      disabled={catalogPage === totalPages}
                      className="p-1.5 border border-zinc-200 dark:border-zinc-700 hover:border-red-500 dark:hover:border-red-500 disabled:opacity-40 disabled:hover:border-zinc-200 rounded-lg cursor-pointer transition-colors"
                      title="அடுத்த பக்கம்"
                    >
                      <ChevronRight className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* VIEW MODE 2: THE ORIGINAL CUSTOM LEVEL QUICK PRACTICE FLOW */}
          {viewMode === "quick" && (
            <div className="flex flex-col gap-6 animate-fade-in animate-duration-300">
              
              {/* Mode Selector Tabs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { id: "vocab", label: "சொல்வளம்", desc: "JP → Tamil", icon: "📚" },
                  { id: "kanji", label: "கன்ஜி", desc: "Kanji → Tamil", icon: "漢" },
                  { id: "grammar", label: "இலக்கணம்", desc: "Grammar → Tamil", icon: "📖" },
                  { id: "reverse", label: "தலைகீழ்", desc: "Tamil → JP", icon: "🔄" }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`p-4 rounded-xl border text-left flex flex-col gap-1 transition-all select-none hover:border-red-400 cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-red-50/50 dark:bg-red-950/10 border-red-500 shadow-sm"
                        : "bg-transparent border-zinc-200 dark:border-zinc-800"
                    }`}
                  >
                    <span className="text-2xl">{tab.icon}</span>
                    <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white mt-1">
                      {tab.label}
                    </span>
                    <span className="text-[10px] text-zinc-500 font-sans">
                      {tab.desc}
                    </span>
                  </button>
                ))}
              </div>

              {/* Start CTA */}
              <div className="bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                  <span className="text-xs bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold px-2 py-0.5 rounded-full">
                    ACTIVE LEVEL: {currentLevel}
                  </span>
                  <h3 className="font-bold text-zinc-900 dark:text-white text-sm sm:text-base mt-2">
                    10 கேள்விகள் கொண்ட விரைவு மாதிரித் தேர்வு
                  </h3>
                  <p className="text-xs text-zinc-500">
                    தற்போதைய {currentLevel} மட்டத்தில் தற்காலிக வினாக்களைத் தேர்ந்தெடுத்துப் பயிற்சி செய்கிறீர்கள்.
                  </p>
                </div>
                <button
                  onClick={handleStartQuiz}
                  className="w-full sm:w-auto px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-sm hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-md shadow-red-600/20"
                >
                  ▶ விரைவுத் தேர்வு தொடங்கு
                </button>
              </div>

            </div>
          )}

        </div>
      ) : quizFinished ? (
        /* Quiz Finished Summary View */
        <div className="flex flex-col items-center justify-center text-center py-8 px-4 gap-6 animate-fade-in animate-duration-300">
          
          <div className="text-6xl sm:text-7xl animate-bounce">
            {getMotivationalMessage().em}
          </div>

          <div className="flex flex-col gap-2">
            {quizSource === "preset" && currentExamNumber && (
              <span className="text-[11px] font-black font-mono text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-full uppercase tracking-wider self-center mb-1">
                EXAM #{currentExamNumber} RESULTS
              </span>
            )}
            <h2 className="text-2xl sm:text-3xl font-bold text-red-600 font-serif">
              {getMotivationalMessage().msg}
            </h2>
            <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">
              {getMotivationalMessage().sub}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
            <div className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700/80 rounded-2xl p-4">
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">
                மதிப்பெண்கள் (Score)
              </span>
              <span className={`text-xl sm:text-2xl font-bold font-mono mt-1 block ${score >= 7 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
                {score} / 10
              </span>
              <span className="text-[9px] text-zinc-400 mt-1 block">
                {score >= 7 ? "✓ PASSED (தேர்ச்சி)" : "✗ FAILED (மறுபடியும் முயல்க)"}
              </span>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700/80 rounded-2xl p-4">
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">
                சம்பாதித்த XP
              </span>
              <span className="text-xl sm:text-2xl font-bold font-mono text-amber-500 mt-1 block">
                🪙 +{(score * 10) + (quizSource === "preset" && score >= 7 ? 50 : 0)} XP
              </span>
              {quizSource === "preset" && score >= 7 && (
                <span className="text-[9px] text-amber-600 dark:text-amber-400 font-extrabold block mt-1 animate-pulse">
                  ⭐ +50 XP Passing Bonus!
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 w-full max-w-sm mt-2">
            <button
              onClick={handleRestart}
              className="flex-1 px-5 py-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-950 font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all shadow hover:scale-105 active:scale-95 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>மீண்டும் முயற்சி</span>
            </button>

            <button
              onClick={() => setIsPlaying(false)}
              className="flex-1 px-5 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs sm:text-sm transition-all shadow hover:scale-105 active:scale-95 cursor-pointer"
            >
              ← வெளியேறு (Exit)
            </button>
          </div>

        </div>
      ) : (
        /* Active Test Question Card */
        <div className="flex flex-col gap-6 animate-fade-in animate-duration-300">
          
          {/* Header Progress */}
          <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                {quizSource === "preset" ? `EXAM #${currentExamNumber} (JLPT N${Math.ceil((currentExamNumber ?? 1) / 60)})` : `JLPT ${currentLevel} EXAM`}
              </span>
              <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">
                கேள்வி {currentIndex + 1} of {questions.length}
              </h3>
            </div>
            <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 font-bold px-2.5 py-1 rounded text-xs font-mono">
              Score: {score}
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-red-600 rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question area */}
          <div className="bg-zinc-50 dark:bg-zinc-800/40 rounded-2xl p-6 sm:p-8 text-center border border-zinc-100 dark:border-zinc-800 flex flex-col items-center justify-center gap-3 relative select-none">
            
            <button
              onClick={speakActiveJP}
              className="absolute top-4 right-4 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-2 rounded-full hover:scale-110 active:scale-90 transition-all text-zinc-600 dark:text-zinc-300 shadow-sm cursor-pointer"
              title="ஒலி 🔊"
            >
              🔊
            </button>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-zinc-950 dark:text-white font-serif tracking-wide leading-none">
              {questions[currentIndex]?.questionText}
            </h2>

            {/* Hint */}
            {questions[currentIndex]?.hint && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono mt-1 font-semibold uppercase tracking-wider">
                {questions[currentIndex]?.hint}
              </p>
            )}
          </div>

          {/* Option Choices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {questions[currentIndex]?.options.map((option, index) => {
              const isCorrect = option === questions[currentIndex].correctAnswer;
              const isSelected = option === selectedOption;

              let btnStyle = "border-zinc-200 dark:border-zinc-850 bg-transparent text-zinc-900 dark:text-white hover:border-red-400";
              
              if (answerChecked) {
                if (isCorrect) {
                  btnStyle = "border-transparent bg-emerald-500 text-white font-bold";
                } else if (isSelected) {
                  btnStyle = "border-transparent bg-red-500 text-white font-bold";
                } else {
                  btnStyle = "border-zinc-100 dark:border-zinc-850 bg-transparent text-zinc-400 dark:text-zinc-600 opacity-60";
                }
              } else if (isSelected) {
                btnStyle = "border-red-500 bg-red-50/50 dark:bg-red-950/10 text-red-600 dark:text-red-400 font-bold shadow-inner";
              }

              return (
                <button
                  key={index}
                  onClick={() => handleOptionSelect(option)}
                  disabled={answerChecked}
                  className={`p-4 rounded-xl border text-left flex items-center justify-between transition-all text-xs sm:text-sm font-semibold leading-relaxed cursor-pointer hover:scale-[1.01] active:scale-95 ${btnStyle}`}
                >
                  <span className="font-sans flex-1 pr-2">{option}</span>
                  {answerChecked && isCorrect && <Check className="w-4 h-4 text-white flex-shrink-0" />}
                  {answerChecked && isSelected && !isCorrect && <X className="w-4 h-4 text-white flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Action Footer Button */}
          <div className="flex justify-between items-center pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <button
              onClick={() => {
                if (confirm("தேர்வில் இருந்து வெளியேற விரும்புகிறீர்களா? உங்களின் தற்போதைய முன்னேற்றம் சேமிக்கப்படாது.")) {
                  setIsPlaying(false);
                }
              }}
              className="px-4 py-2 text-xs text-zinc-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors cursor-pointer"
            >
              ← விலகு (Abandon)
            </button>
            
            {!answerChecked ? (
              <button
                onClick={handleCheckAnswer}
                disabled={!selectedOption}
                className={`px-6 py-3 font-bold rounded-xl text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow ${
                  selectedOption
                    ? "bg-red-600 hover:bg-red-500 text-white hover:scale-105 active:scale-95 cursor-pointer shadow-red-600/20"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed"
                }`}
              >
                <span>சரிபார் (Submit Answer)</span>
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="px-6 py-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-950 font-bold rounded-xl text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>{currentIndex < questions.length - 1 ? "அடுத்த கேள்வி →" : "தேர்வு முடிவுகள்"}</span>
              </button>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
