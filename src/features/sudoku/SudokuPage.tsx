import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, RotateCcw, Trophy, ChevronDown, BarChart2, Flame, Heart, Infinity as InfinityIcon, Sparkles } from 'lucide-react';
import { generatePuzzle, validateBoard, isComplete, type Board, type Difficulty } from './sudokuEngine';
import { useAuth } from '../../shared/contexts/AuthContext';
import { db } from '../../firebase/config';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { formatTime } from '../../shared/utils/date';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

const DIFFICULTIES: { key: Difficulty; label: string; color: string }[] = [
  { key: 'easy', label: 'Fácil', color: 'text-emerald-400' },
  { key: 'medium', label: 'Médio', color: 'text-amber-400' },
  { key: 'hard', label: 'Difícil', color: 'text-rose-400' },
  { key: 'expert', label: 'Expert', color: 'text-violet-400' },
];

const STORAGE_KEY = 'sudoku_progress';
const STATS_STORAGE_KEY = 'vd_sudoku_stats';
const KISSES_KEY = 'vd_kisses_owed';

export interface SudokuStatsData {
  wins: number;
  losses: number;
  streak: number;
  bestStreak: number;
  bestTimes: Record<Difficulty, number | null>;
}

const defaultStats: SudokuStatsData = {
  wins: 0,
  losses: 0,
  streak: 0,
  bestStreak: 0,
  bestTimes: { easy: null, medium: null, hard: null, expert: null },
};

const getSavedStats = (): SudokuStatsData => {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return defaultStats;
};

const saveLocalStats = (s: SudokuStatsData) => {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(s));
  } catch {}
};

const getKissesOwed = (): number => {
  try {
    const raw = localStorage.getItem(KISSES_KEY);
    if (raw) return parseInt(raw, 10) || 0;
  } catch {}
  return 0;
};

const saveKissesOwed = (count: number) => {
  try {
    localStorage.setItem(KISSES_KEY, count.toString());
  } catch {}
};

const SudokuPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'game' | 'stats'>('game');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [puzzle, setPuzzle] = useState<Board | null>(null);
  const [solution, setSolution] = useState<Board | null>(null);
  const [userBoard, setUserBoard] = useState<Board | null>(null);
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [errors, setErrors] = useState<boolean[][]>([]);

  // Lives & Kiss mechanics
  const [maxLives, setMaxLives] = useState<number>(5);
  const [mistakesCount, setMistakesCount] = useState<number>(0);
  const [infiniteLives, setInfiniteLives] = useState<boolean>(false);
  const [kissesOwed, setKissesOwed] = useState<number>(getKissesOwed);

  const [timer, setTimer] = useState(0);
  const [paused, setPaused] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [stats, setStats] = useState<SudokuStatsData>(getSavedStats);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sync kisses & stats with Firestore if connected
  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, 'sudoku', user.uid)).then((snap) => {
      if (snap.exists()) {
        const remote = snap.data();
        const merged = { ...getSavedStats(), ...remote };
        setStats(merged);
        saveLocalStats(merged);
        if (typeof remote.kissesOwed === 'number') {
          const maxKisses = Math.max(getKissesOwed(), remote.kissesOwed);
          setKissesOwed(maxKisses);
          saveKissesOwed(maxKisses);
        }
      }
    }).catch(() => {});
  }, [user]);

  // Load saved game or start new
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const { puzzle: p, solution: s, userBoard: u, difficulty: d, timer: t, mistakes: m, infinite: inf, maxL: mL } = JSON.parse(saved);
        setPuzzle(p);
        setSolution(s);
        setUserBoard(u);
        setDifficulty(d);
        setTimer(t);
        setMistakesCount(m ?? 0);
        setInfiniteLives(inf ?? false);
        setMaxLives(mL ?? 5);
        setErrors(validateBoard(u, s));
        return;
      } catch {}
    }
    startNewGame(difficulty);
  }, []);

  // Timer
  useEffect(() => {
    if (paused || completed || gameOver || activeTab !== 'game') return;
    timerRef.current = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [paused, completed, gameOver, activeTab]);

  // Save progress
  useEffect(() => {
    if (!puzzle || !solution || !userBoard || completed || gameOver) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        puzzle,
        solution,
        userBoard,
        difficulty,
        timer,
        mistakes: mistakesCount,
        infinite: infiniteLives,
        maxL: maxLives,
      })
    );
  }, [userBoard, timer, mistakesCount, infiniteLives, maxLives, completed, gameOver]);

  const addKisses = (amount: number) => {
    const updated = kissesOwed + amount;
    setKissesOwed(updated);
    saveKissesOwed(updated);
    if (user) {
      setDoc(doc(db, 'sudoku', user.uid), { kissesOwed: updated, updatedAt: serverTimestamp() }, { merge: true }).catch(() => {});
    }
  };

  const startNewGame = useCallback((diff: Difficulty) => {
    const { puzzle: p, solution: s } = generatePuzzle(diff);
    setPuzzle(p);
    setSolution(s);
    setUserBoard(p.map((row) => [...row]));
    setErrors(p.map((row) => row.map(() => false)));
    setSelectedCell(null);
    setMistakesCount(0);
    setMaxLives(5);
    setTimer(0);
    setCompleted(false);
    setGameOver(false);
    setPaused(false);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const recordWin = (finalTimer: number) => {
    setStats((prev) => {
      const currentBest = prev.bestTimes[difficulty];
      const newBest = currentBest === null || finalTimer < currentBest ? finalTimer : currentBest;
      const newStreak = prev.streak + 1;
      const updated: SudokuStatsData = {
        ...prev,
        wins: prev.wins + 1,
        streak: newStreak,
        bestStreak: Math.max(prev.bestStreak, newStreak),
        bestTimes: { ...prev.bestTimes, [difficulty]: newBest },
      };
      saveLocalStats(updated);
      if (user) {
        setDoc(doc(db, 'sudoku', user.uid), { ...updated, updatedAt: serverTimestamp() }, { merge: true }).catch(() => {});
      }
      return updated;
    });
  };

  const recordLoss = () => {
    setStats((prev) => {
      const updated: SudokuStatsData = {
        ...prev,
        losses: prev.losses + 1,
        streak: 0,
      };
      saveLocalStats(updated);
      if (user) {
        setDoc(doc(db, 'sudoku', user.uid), { ...updated, updatedAt: serverTimestamp() }, { merge: true }).catch(() => {});
      }
      return updated;
    });
  };

  const handleExchangeKissesForHearts = () => {
    const currentLives = maxLives - mistakesCount;
    if (currentLives >= 10) {
      toast.error('Limite de 10 vidas atingido! Só pode pegar mais quando estiver com 3 vidas ou menos 🔒');
      return;
    }
    addKisses(1);
    setMaxLives((prev) => prev + 2);
    if (mistakesCount > 0) {
      setMistakesCount((prev) => Math.max(0, prev - 1));
    }
    toast.success('Ganhou +2 Corações! 💋 (+1 beijo para a conta)');
  };

  const handleReviveForKisses = () => {
    addKisses(10);
    setMistakesCount(0);
    setMaxLives((prev) => prev + 5);
    setGameOver(false);
    toast.success('Revivida com Sucesso! 💋 (+10 beijos que você me deve)');
  };

  const handleCellClick = (r: number, c: number) => {
    if (puzzle?.[r]?.[c] !== null || gameOver || completed) return;
    setSelectedCell([r, c]);
  };

  const handleNumberInput = useCallback((num: number | null) => {
    if (!selectedCell || !userBoard || !puzzle || !solution || gameOver || completed) return;
    const [r, c] = selectedCell;
    if (puzzle[r][c] !== null) return;

    const newBoard = userBoard.map((row) => [...row]);
    newBoard[r][c] = num;
    setUserBoard(newBoard);

    // Validate
    const newErrors = validateBoard(newBoard, solution);
    setErrors(newErrors);

    // Error logic
    if (num !== null && num !== solution[r][c]) {
      const newMistakes = mistakesCount + 1;
      setMistakesCount(newMistakes);

      if (!infiniteLives) {
        toast.error(`Erro! (${newMistakes}/${maxLives} corações)`);
        if (newMistakes >= maxLives) {
          setGameOver(true);
          if (timerRef.current) clearInterval(timerRef.current);
          recordLoss();
          localStorage.removeItem(STORAGE_KEY);
          return;
        }
      } else {
        toast.error('Erro! (Vida Infinita ativa ♾️)');
      }
    }

    // Check if board is completely filled
    let isFull = true;
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (newBoard[row][col] === null) isFull = false;
      }
    }

    if (isFull) {
      if (isComplete(newBoard, solution)) {
        setCompleted(true);
        if (timerRef.current) clearInterval(timerRef.current);
        toast.success(`Sudoku concluído em ${formatTime(timer)}! 🎉`);
        const heart = confetti.shapeFromText({ text: '❤️', scalar: 2 });
        confetti({ particleCount: 100, spread: 70, shapes: [heart], scalar: 2, origin: { y: 0.6 } });
        recordWin(timer);
        localStorage.removeItem(STORAGE_KEY);
      } else {
        if (!infiniteLives) {
          setGameOver(true);
          if (timerRef.current) clearInterval(timerRef.current);
          toast.error('Tabuleiro preenchido com erros! Você perdeu 💔');
          recordLoss();
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    }
  }, [selectedCell, userBoard, puzzle, solution, timer, mistakesCount, maxLives, infiniteLives, gameOver, completed, difficulty]);

  // Keyboard input
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '9') handleNumberInput(parseInt(e.key));
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') handleNumberInput(null);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleNumberInput]);

  if (!puzzle || !userBoard) return null;

  const selectedNum = selectedCell ? userBoard[selectedCell[0]][selectedCell[1]] : null;
  const totalGames = stats.wins + stats.losses;
  const winRate = totalGames > 0 ? Math.round((stats.wins / totalGames) * 100) : 0;
  const isEasyOrMedium = difficulty === 'easy' || difficulty === 'medium';
  const isHardOrExpert = difficulty === 'hard' || difficulty === 'expert';

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white font-serif">🧩 Sudoku</h1>
          <p className="text-white/40 text-sm mt-0.5">O sudoku foi porque você é viciada! 🧩</p>
        </div>

        {/* Tab switch & difficulty */}
        <div className="flex items-center gap-2">
          <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 gap-1">
            <button
              onClick={() => setActiveTab('game')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'game' ? 'bg-rose-500 text-white' : 'text-white/40 hover:text-white/70'
              }`}
            >
              Jogo
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'stats' ? 'bg-rose-500 text-white' : 'text-white/40 hover:text-white/70'
              }`}
            >
              <BarChart2 size={13} />
              Status
            </button>
          </div>

          {activeTab === 'game' && (
            <div className="relative">
              <select
                value={difficulty}
                onChange={(e) => {
                  const d = e.target.value as Difficulty;
                  setDifficulty(d);
                  startNewGame(d);
                }}
                className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-xs font-medium focus:outline-none appearance-none pr-7 cursor-pointer"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d.key} value={d.key} className="bg-[#111113]">{d.label}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
            </div>
          )}
        </div>
      </div>

      {/* Kisses Owed Global Counter */}
      <div className="mb-4 bg-gradient-to-r from-rose-500/10 via-pink-500/10 to-purple-500/10 border border-rose-500/20 rounded-2xl p-3.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl animate-pulse">💋</span>
          <div>
            <p className="text-rose-300 font-semibold text-xs">Contador de Beijos</p>
            <p className="text-white/40 text-[11px]">Beijos que a Larissa me deve:</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-rose-500/20 border border-rose-500/30 px-3 py-1.5 rounded-xl">
          <span className="text-rose-300 font-bold text-lg font-mono">{kissesOwed}</span>
          <span className="text-xs text-rose-400 font-medium">beijos</span>
        </div>
      </div>

      {activeTab === 'stats' ? (
        /* STATS TAB */
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Main stats overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
              <p className="text-white/40 text-xs font-medium">Partidas</p>
              <p className="text-white font-bold text-2xl mt-1">{totalGames}</p>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 text-center">
              <p className="text-emerald-400/80 text-xs font-medium">Vitórias</p>
              <p className="text-emerald-300 font-bold text-2xl mt-1">{stats.wins}</p>
            </div>
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 text-center">
              <p className="text-rose-400/80 text-xs font-medium">Derrotas</p>
              <p className="text-rose-300 font-bold text-2xl mt-1">{stats.losses}</p>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-center">
              <p className="text-amber-400/80 text-xs font-medium">Taxa de Vitória</p>
              <p className="text-amber-300 font-bold text-2xl mt-1">{winRate}%</p>
            </div>
          </div>

          {/* Streaks */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-orange-500/20 text-orange-400">
                <Flame size={24} />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">Sequência Atual</p>
                <p className="text-white/40 text-xs mt-0.5">Vitórias consecutivas</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-orange-400 font-bold text-2xl">{stats.streak}</p>
              <p className="text-white/30 text-xs">Recorde: {stats.bestStreak}</p>
            </div>
          </div>

          {/* Best times per difficulty */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            <h3 className="text-white font-semibold text-sm mb-4 font-serif">🏆 Melhores Tempos</h3>
            <div className="grid grid-cols-2 gap-3">
              {DIFFICULTIES.map((d) => {
                const best = stats.bestTimes[d.key];
                return (
                  <div key={d.key} className="bg-white/5 border border-white/5 rounded-xl p-3.5 flex items-center justify-between">
                    <span className={`text-xs font-semibold ${d.color}`}>{d.label}</span>
                    <span className="text-white font-mono font-bold text-sm">
                      {best !== null ? formatTime(best) : '—'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => setActiveTab('game')}
            className="w-full py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm transition-all shadow-lg"
          >
            Voltar ao Jogo 🧩
          </button>
        </motion.div>
      ) : (
        /* GAME TAB */
        <>
          {/* Controls Bar for Easy/Medium & Hard/Expert */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            {/* Infinite lives toggle for Easy & Medium */}
            {isEasyOrMedium && (
              <button
                onClick={() => setInfiniteLives(!infiniteLives)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                  infiniteLives
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-white/5 border-white/10 text-white/40 hover:text-white'
                }`}
              >
                <InfinityIcon size={14} />
                {infiniteLives ? 'Vida Infinita Ativa ♾️' : 'Ativar Vida Infinita'}
              </button>
            )}

            {/* Exchange kisses for extra hearts on Hard & Expert */}
            {isHardOrExpert && (
              <button
                onClick={handleExchangeKissesForHearts}
                disabled={maxLives - mistakesCount >= 10}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all shadow-sm ${
                  maxLives - mistakesCount >= 10
                    ? 'bg-white/5 border-white/10 text-white/30 cursor-not-allowed'
                    : 'bg-gradient-to-r from-rose-500/20 to-pink-500/20 border-rose-500/30 text-rose-300 hover:bg-rose-500/30'
                }`}
              >
                <Sparkles size={14} className="text-amber-300" />
                {maxLives - mistakesCount >= 10
                  ? 'Limite (10 Vidas) 🔒 (Liberado com ≤3 vidas)'
                  : 'Trocar 1 Beijo por +2 Corações 💋'}
              </button>
            )}
          </div>

          {/* Game Info Bar */}
          <div className="flex items-center justify-between mb-4 bg-white/5 border border-white/10 rounded-2xl px-5 py-3">
            <div className="flex items-center gap-2 text-white/60 text-sm">
              <Timer size={16} className="text-rose-400" />
              <span className="font-mono font-bold text-white">{formatTime(timer)}</span>
            </div>

            {/* Hearts / Mistakes counter */}
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <span className="text-white/40 mr-1">Vidas:</span>
              {infiniteLives ? (
                <span className="text-emerald-400 font-bold text-sm flex items-center gap-1">
                  <InfinityIcon size={16} /> Infinita
                </span>
              ) : maxLives <= 6 ? (
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: maxLives }).map((_, i) => (
                    <span key={i} className="text-base select-none">
                      {i < maxLives - mistakesCount ? '❤️' : '🖤'}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 bg-rose-500/20 border border-rose-500/30 px-2.5 py-1 rounded-xl text-rose-300 font-bold text-sm">
                  <span>❤️</span>
                  <span>{Math.max(0, maxLives - mistakesCount)}</span>
                  <span className="text-white/40 text-xs font-normal">/ {maxLives}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => startNewGame(difficulty)}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw size={14} />
              Reiniciar
            </button>
          </div>

          {/* Sudoku Grid */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4">
            <div className="grid grid-cols-9 gap-px bg-white/10 rounded-xl overflow-hidden">
              {userBoard.map((row, r) =>
                row.map((val, c) => {
                  const isFixed = puzzle[r][c] !== null;
                  const isSelected = selectedCell?.[0] === r && selectedCell?.[1] === c;
                  const isRelated =
                    selectedCell &&
                    (selectedCell[0] === r ||
                      selectedCell[1] === c ||
                      (Math.floor(selectedCell[0] / 3) === Math.floor(r / 3) &&
                        Math.floor(selectedCell[1] / 3) === Math.floor(c / 3)));
                  const isSameNum = selectedNum && val === selectedNum && selectedNum !== null;
                  const hasError = errors[r]?.[c];

                  return (
                    <motion.div
                      key={`${r}-${c}`}
                      onClick={() => handleCellClick(r, c)}
                      whileTap={!isFixed ? { scale: 0.95 } : {}}
                      className={`
                        relative flex items-center justify-center aspect-square text-sm sm:text-base font-bold cursor-pointer select-none transition-colors duration-100
                        ${isSelected ? 'bg-rose-500/40 text-white font-extrabold' :
                          isSameNum ? 'bg-rose-500/20 text-rose-300' :
                          isRelated ? 'bg-white/5 text-white/80' :
                          'bg-[#09090B] text-white/70'}
                        ${hasError ? '!text-rose-400 !bg-rose-500/25 border border-rose-500/50' : ''}
                        ${isFixed ? 'text-white font-extrabold bg-[#111113]' : 'font-semibold'}
                        ${(c + 1) % 3 === 0 && c !== 8 ? 'border-r border-white/20' : ''}
                        ${(r + 1) % 3 === 0 && r !== 8 ? 'border-b border-white/20' : ''}
                      `}
                    >
                      {val ?? ''}
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>

          {/* Number Pad */}
          <div className="grid grid-cols-10 gap-2 mb-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                onClick={() => handleNumberInput(n)}
                disabled={gameOver || completed}
                className="aspect-square rounded-xl bg-white/5 border border-white/10 text-white font-bold text-base hover:bg-rose-500/20 hover:border-rose-500/30 transition-colors flex items-center justify-center disabled:opacity-40"
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => handleNumberInput(null)}
              disabled={gameOver || completed}
              className="aspect-square rounded-xl bg-white/5 border border-white/10 text-white/40 text-xs hover:bg-white/10 transition-colors flex items-center justify-center disabled:opacity-40"
            >
              ⌫
            </button>
          </div>
        </>
      )}

      {/* WIN MODAL */}
      <AnimatePresence>
        {completed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8 }}
              transition={{ type: 'spring', damping: 20 }}
              className="bg-[#111113] border border-emerald-500/30 rounded-3xl p-8 text-center max-w-sm w-full shadow-2xl"
            >
              <div className="text-7xl mb-4">🏆</div>
              <h2 className="text-2xl font-bold text-white font-serif mb-2">Vitória Perfeita! 🎉</h2>
              <p className="text-white/50 text-sm mb-4">Você completou o Sudoku!</p>
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl px-5 py-3 mb-6">
                <p className="text-emerald-300 font-mono font-bold text-2xl">{formatTime(timer)}</p>
                <p className="text-white/40 text-xs mt-1">Tempo final</p>
              </div>
              <button
                onClick={() => startNewGame(difficulty)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold shadow-lg transition-all"
              >
                Jogar Novamente ❤️
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GAME OVER MODAL WITH REVIVE FOR 10 KISSES */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8 }}
              transition={{ type: 'spring', damping: 20 }}
              className="bg-[#111113] border border-rose-500/30 rounded-3xl p-8 text-center max-w-sm w-full shadow-2xl"
            >
              <motion.div
                className="text-7xl mb-4 inline-block"
                animate={{ rotate: [-10, 10, -10] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                💔
              </motion.div>
              <h2 className="text-2xl font-bold text-white font-serif mb-2">Você Perdeu!</h2>
              <p className="text-rose-300/80 text-sm mb-5">
                Suas vidas acabaram nesta partida!
              </p>

              {/* REVIVE OPTION BUTTON */}
              <button
                onClick={handleReviveForKisses}
                className="w-full py-3.5 px-4 mb-3 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-bold text-sm shadow-xl shadow-rose-500/20 border border-rose-400/30 flex items-center justify-center gap-2 transition-all transform hover:scale-105"
              >
                <span>💋</span> Reviver por 10 beijos? (+5 Vidas)
              </button>

              <button
                onClick={() => startNewGame(difficulty)}
                className="w-full py-2.5 rounded-xl border border-white/10 text-white/50 hover:text-white text-xs font-medium transition-all"
              >
                Tentar Novamente (Novo Jogo)
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SudokuPage;
