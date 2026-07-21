import React, { useState, useEffect } from "react";
import { Volume2, Award } from "lucide-react";
import { KANA_ROWS, KANA_COMBOS } from "../data/kana";

interface KanaBoardProps {
  onAddXp: (xp: number) => void;
}

export function KanaBoard({ onAddXp }: KanaBoardProps) {
  const [activeTab, setActiveTab] = useState<"hira" | "kata" | "combo" | "game">("hira");
  const [gameScore, setGameScore] = useState(0);
  const [gameTotal, setGameTotal] = useState(0);
  const [currentChallenge, setCurrentGameChallenge] = useState<{ hira: string; kata: string; rom: string; ta: string } | null>(null);
  const [gameChoices, setGameChoices] = useState<string[]>([]);
  const [gameResult, setGameResult] = useState<"correct" | "wrong" | null>(null);
  const [selectedGameChoice, setSelectedGameChoice] = useState<string | null>(null);

  // Speak function for Japanese
  const speakKana = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    u.rate = 0.8;
    window.speechSynthesis.speak(u);
  };

  // Generate game question
  const startNewGameQuestion = () => {
    const flatPool = KANA_ROWS.flatMap(r => r.cells.filter(c => c.rom.trim() !== ""));
    if (flatPool.length === 0) return;

    const answer = flatPool[Math.floor(Math.random() * flatPool.length)];
    const wrongs = flatPool
      .filter(item => item.rom !== answer.rom)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const choices = [answer.rom, ...wrongs.map(w => w.rom)].sort(() => Math.random() - 0.5);

    setCurrentGameChallenge(answer);
    setGameChoices(choices);
    setGameResult(null);
    setSelectedGameChoice(null);

    // Speak it out!
    speakKana(answer.hira);
  };

  const handleGameSelect = (choice: string) => {
    if (gameResult !== null) return;
    setSelectedGameChoice(choice);

    const isCorrect = choice === currentChallenge?.rom;
    if (isCorrect) {
      setGameResult("correct");
      setGameScore(prev => prev + 1);
      onAddXp(2); // +2 XP for quick kana test
    } else {
      setGameResult("wrong");
    }
    setGameTotal(prev => prev + 1);

    setTimeout(() => {
      startNewGameQuestion();
    }, 1500);
  };

  // Initialize game on first tab select
  useEffect(() => {
    if (activeTab === "game") {
      startNewGameQuestion();
    }
  }, [activeTab]);

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col gap-6" id="kana_board_card">
      
      {/* Tab selection */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white font-sans flex items-center gap-2">
            <span className="p-1 bg-red-100 text-red-600 rounded">あ</span>
            <span>கனா பயிற்சி (Kana Board)</span>
          </h2>
          <p className="text-xs text-zinc-500 font-sans">
            ஹிராகனா மற்றும் கட்டகனா எழுத்துக்களை ஒலியுடன் எளிமையாகக் கற்றுக்கொள்ளுங்கள்.
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl w-full sm:w-auto">
          {[
            { id: "hira", label: "あ ஹிராகனா" },
            { id: "kata", label: "ア கட்டகனா" },
            { id: "combo", label: "இணை ஒலிகள்" },
            { id: "game", label: "📝 வினாடி-வினா" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 sm:flex-none text-xs px-3.5 py-2 rounded-lg font-bold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid displays */}
      {activeTab === "hira" && (
        <div className="flex flex-col gap-5">
          <div className="text-xs sm:text-sm bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 p-4 rounded-xl font-sans border border-red-100/50 dark:border-red-900/10">
            <strong>ஹிராகனா (Hiragana - 平仮名):</strong> ஜப்பானிய உள்நாட்டு மற்றும் இலக்கண வார்த்தைகளை எழுதப் பயன்படும் பிரதான எழுத்துமுறையாகும். இதில் 46 அடிப்படை எழுத்துக்கள் உள்ளன. ஏதேனும் ஒரு எழுத்தைத் தொட்டு அதன் ஒலியைக் கேளுங்கள்!
          </div>

          <div className="flex flex-col gap-4">
            {KANA_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold text-zinc-400 font-mono tracking-wider uppercase">
                  {row.row}
                </span>
                <div className="grid grid-cols-5 gap-2 sm:gap-3">
                  {row.cells.map((cell, cIdx) => {
                    if (cell.hira.trim() === "") return <div key={cIdx} className="invisible" />;
                    return (
                      <button
                        key={cIdx}
                        onClick={() => speakKana(cell.hira)}
                        className="bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all hover:border-red-400 hover:scale-105 active:scale-95 shadow-sm group"
                      >
                        <span className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white font-serif group-hover:text-red-600 dark:group-hover:text-red-400">
                          {cell.hira}
                        </span>
                        <span className="text-[10px] font-bold text-zinc-400 font-mono uppercase tracking-wider">
                          {cell.rom}
                        </span>
                        <span className="text-[10px] text-emerald-600 font-bold font-sans">
                          {cell.ta}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "kata" && (
        <div className="flex flex-col gap-5">
          <div className="text-xs sm:text-sm bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-400 p-4 rounded-xl font-sans border border-amber-100/50 dark:border-amber-900/10">
            <strong>கட்டகனா (Katakana - 片仮名):</strong> பிற நாட்டு வார்த்தைகள், பெயர்கள், மற்றும் உணவு வகைகளை (உதாரணம்: காபி, இந்தியா, கம்ப்யூட்டர்) எழுதப் பயன்படுத்தப்படும் கோண வடிவ எழுத்துமுறையாகும்.
          </div>

          <div className="flex flex-col gap-4">
            {KANA_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold text-zinc-400 font-mono tracking-wider uppercase">
                  {row.row}
                </span>
                <div className="grid grid-cols-5 gap-2 sm:gap-3">
                  {row.cells.map((cell, cIdx) => {
                    if (cell.kata.trim() === "") return <div key={cIdx} className="invisible" />;
                    return (
                      <button
                        key={cIdx}
                        onClick={() => speakKana(cell.kata)}
                        className="bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all hover:border-amber-500 hover:scale-105 active:scale-95 shadow-sm group"
                      >
                        <span className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white font-serif group-hover:text-amber-500">
                          {cell.kata}
                        </span>
                        <span className="text-[10px] font-bold text-zinc-400 font-mono uppercase tracking-wider">
                          {cell.rom}
                        </span>
                        <span className="text-[10px] text-amber-600 font-bold font-sans">
                          {cell.ta}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "combo" && (
        <div className="flex flex-col gap-5">
          <div className="text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800/40 text-zinc-700 dark:text-zinc-300 p-4 rounded-xl font-sans border border-zinc-200 dark:border-zinc-800">
            <strong>இணை ஒலிகள் (Combination Sounds):</strong> அடிப்படை மெய்யெழுத்துடன் சிறிய 'ya', 'yu', அல்லது 'yo' சேர்த்து உருவாக்கப்படும் புதிய ஒலிகள் (எ.கா: き + ゃ = きゃ - Kya).
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold text-zinc-400 font-mono uppercase tracking-wider">
              ஹிராகனா இணைப்புகள்
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
              {KANA_COMBOS.map((combo, idx) => (
                <button
                  key={idx}
                  onClick={() => speakKana(combo.hira)}
                  className="bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-red-400 hover:scale-105 transition-all shadow-sm group"
                >
                  <span className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white font-serif group-hover:text-red-600 dark:group-hover:text-red-400">
                    {combo.hira}
                  </span>
                  <span className="text-[10px] font-bold text-zinc-400 font-mono uppercase">
                    {combo.rom}
                  </span>
                </button>
              ))}
            </div>

            <h3 className="text-xs font-bold text-zinc-400 font-mono uppercase tracking-wider mt-4">
              கட்டகனா இணைப்புகள்
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
              {KANA_COMBOS.map((combo, idx) => (
                <button
                  key={idx}
                  onClick={() => speakKana(combo.kata)}
                  className="bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-amber-500 hover:scale-105 transition-all shadow-sm group"
                >
                  <span className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white font-serif group-hover:text-amber-500">
                    {combo.kata}
                  </span>
                  <span className="text-[10px] font-bold text-zinc-400 font-mono uppercase">
                    {combo.rom}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mini typing / recognition game */}
      {activeTab === "game" && currentChallenge && (
        <div className="flex flex-col items-center justify-center py-6 px-4 gap-6 select-none animate-fade-in">
          
          <div className="text-center flex flex-col gap-2">
            <span className="text-[10px] text-zinc-400 font-bold tracking-widest uppercase">
              KANA SPEED TEST
            </span>
            <div className="flex items-center gap-4 justify-center">
              <span className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-bold px-2 py-1 rounded">
                SCORE: {gameScore} / {gameTotal}
              </span>
            </div>
          </div>

          {/* Card slide */}
          <div className="bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/80 rounded-2xl p-8 sm:p-10 w-full max-w-sm text-center relative flex flex-col items-center justify-center gap-3">
            <button
              onClick={() => speakKana(currentChallenge.hira)}
              className="absolute top-4 right-4 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-2 rounded-full text-zinc-500 shadow-sm cursor-pointer hover:scale-110 active:scale-95 transition-all"
            >
              🔊
            </button>
            <h1 className="text-6xl sm:text-7xl font-bold text-zinc-950 dark:text-white font-serif animate-bounce">
              {currentChallenge.hira} / {currentChallenge.kata}
            </h1>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">
              இந்த கனா எழுத்துக்கான ஒலிப்பு (Phonetic Romaji) என்ன?
            </p>
          </div>

          {/* Option blocks */}
          <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
            {gameChoices.map((choice, index) => {
              const isSelected = selectedGameChoice === choice;
              const isCorrect = choice === currentChallenge.rom;

              let btnStyle = "border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-950 dark:text-white hover:border-red-400";

              if (gameResult !== null) {
                if (isCorrect) {
                  btnStyle = "bg-emerald-500 border-transparent text-white font-bold";
                } else if (isSelected) {
                  btnStyle = "bg-red-500 border-transparent text-white font-bold";
                } else {
                  btnStyle = "border-zinc-100 dark:border-zinc-800 bg-transparent text-zinc-400 dark:text-zinc-600 opacity-60";
                }
              }

              return (
                <button
                  key={index}
                  onClick={() => handleGameSelect(choice)}
                  disabled={gameResult !== null}
                  className={`p-4 rounded-xl border font-mono font-bold text-sm sm:text-base text-center transition-all cursor-pointer hover:scale-[1.02] active:scale-95 ${btnStyle}`}
                >
                  {choice.toUpperCase()}
                </button>
              );
            })}
          </div>

          {gameResult !== null && (
            <div className={`text-xs font-bold font-sans tracking-wide py-1 px-3 rounded-full ${
              gameResult === "correct" 
                ? "bg-emerald-100 text-emerald-600 border border-emerald-200" 
                : "bg-red-100 text-red-600 border border-red-200"
            }`}>
              {gameResult === "correct" 
                ? "✓ அற்புதம்! சரியான பதில்! (+2 XP)" 
                : `✗ தவறான பதில்! சரியான உச்சரிப்பு: ${currentChallenge.rom.toUpperCase()} (${currentChallenge.ta})`
              }
            </div>
          )}

        </div>
      )}

    </div>
  );
}
