import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Coins, RefreshCw, ChevronLeft, Play, Pause, Square, Sparkles, Check, Info } from 'lucide-react';
import confetti from 'canvas-confetti';

interface BingoCardProps {
  onWin: (amount: number, type: string) => void;
  onBack: () => void;
}

interface Cell {
  number: number;
  marked: boolean;
  isFree: boolean;
}

type Card = Cell[][]; // 5x5 grid

export const BingoCard: React.FC<BingoCardProps> = ({ onWin, onBack }) => {
  const [numCards, setNumCards] = useState<number>(2); // 1 to 4 cards
  const [cards, setCards] = useState<Card[]>([]);
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([]);
  const [currentDrawnNumber, setCurrentDrawnNumber] = useState<number | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [drawSpeed, setDrawSpeed] = useState<number>(2000); // ms
  const [autoMark, setAutoMark] = useState<boolean>(true);
  const [wonPrizes, setWonPrizes] = useState<string[]>([]); // To prevent double prize payout
  const [gameStarted, setGameStarted] = useState<boolean>(false);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [ballsLeft, setBallsLeft] = useState<number[]>([]);
  const [recentDrawn, setRecentDrawn] = useState<number[]>([]);

  const drawIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Play a simple retro synth sound
  const playSound = (freq: number, type: OscillatorType = 'sine', duration: number = 0.1) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Audio context might be blocked or not supported
    }
  };

  // Generate numbers for a single card column
  const generateColumn = (min: number, max: number, count: number): number[] => {
    const nums: number[] = [];
    while (nums.length < count) {
      const r = Math.floor(Math.random() * (max - min + 1)) + min;
      if (!nums.includes(r)) {
        nums.push(r);
      }
    }
    return nums.sort((a, b) => a - b);
  };

  // Generate a complete 5x5 card
  const generateCard = (): Card => {
    const colB = generateColumn(1, 15, 5);
    const colI = generateColumn(16, 30, 5);
    const colN = generateColumn(31, 45, 5);
    const colG = generateColumn(46, 60, 5);
    const colO = generateColumn(61, 75, 5);

    const grid: Card = [];
    for (let row = 0; row < 5; row++) {
      const rowCells: Cell[] = [];
      for (let col = 0; col < 5; col++) {
        const isMiddle = row === 2 && col === 2;
        let num = 0;
        if (col === 0) num = colB[row];
        if (col === 1) num = colI[row];
        if (col === 2) num = colN[row];
        if (col === 3) num = colG[row];
        if (col === 4) num = colO[row];

        rowCells.push({
          number: isMiddle ? 0 : num,
          marked: isMiddle ? true : false,
          isFree: isMiddle,
        });
      }
      grid.push(rowCells);
    }
    return grid;
  };

  // Reset/Initialize cards
  const initGame = () => {
    const newCards: Card[] = [];
    for (let i = 0; i < numCards; i++) {
      newCards.push(generateCard());
    }
    setCards(newCards);
    setDrawnNumbers([]);
    setCurrentDrawnNumber(null);
    setIsDrawing(false);
    setWonPrizes([]);
    setGameStarted(false);
    setGameOver(false);
    setRecentDrawn([]);
    // 75 balls
    const balls = Array.from({ length: 75 }, (_, i) => i + 1);
    // Shuffle balls
    for (let i = balls.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [balls[i], balls[j]] = [balls[j], balls[i]];
    }
    setBallsLeft(balls);
    playSound(440, 'triangle', 0.15);
  };

  useEffect(() => {
    initGame();
    return () => {
      if (drawIntervalRef.current) clearInterval(drawIntervalRef.current);
    };
  }, [numCards]);

  // Check card patterns (Rows, Columns, Full Bingo)
  const checkWinningPatterns = (updatedCards: Card[]) => {
    let payout = 0;
    const newWins: string[] = [];

    updatedCards.forEach((card, cardIndex) => {
      // Check rows
      for (let r = 0; r < 5; r++) {
        const rowWon = card[r].every(cell => cell.marked || cell.isFree);
        const winKey = `card-${cardIndex}-row-${r}`;
        if (rowWon && !wonPrizes.includes(winKey)) {
          newWins.push(winKey);
          payout += 100; // R$ 100 for a row
          onWin(100, `Cartela ${cardIndex + 1}: Linha Completada!`);
        }
      }

      // Check columns
      for (let c = 0; c < 5; c++) {
        const colWon = [0, 1, 2, 3, 4].every(r => card[r][c].marked || card[r][c].isFree);
        const winKey = `card-${cardIndex}-col-${c}`;
        if (colWon && !wonPrizes.includes(winKey)) {
          newWins.push(winKey);
          payout += 100; // R$ 100 for a column
          onWin(100, `Cartela ${cardIndex + 1}: Coluna Completada!`);
        }
      }

      // Check Full Card (Bingo!)
      const fullBingo = card.flat().every(cell => cell.marked || cell.isFree);
      const bingoKey = `card-${cardIndex}-bingo`;
      if (fullBingo && !wonPrizes.includes(bingoKey)) {
        newWins.push(bingoKey);
        payout += 1500; // R$ 1500 for Bingo
        onWin(1500, `Cartela ${cardIndex + 1}: BINGO CHEIO!`);
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.5 }
        });
        playSound(880, 'sine', 0.8);
        setGameOver(true);
        setIsDrawing(false);
      }
    });

    if (newWins.length > 0) {
      setWonPrizes(prev => [...prev, ...newWins]);
      if (payout > 0) {
        playSound(523.25, 'sine', 0.4); // Sparkly major note
      }
    }
  };

  // Mark/Daub a cell manually
  const markCell = (cardIndex: number, rowIndex: number, colIndex: number) => {
    if (!gameStarted || gameOver) return;
    const cell = cards[cardIndex][rowIndex][colIndex];
    if (cell.isFree || cell.marked) return;

    // Check if the cell number was actually drawn
    if (drawnNumbers.includes(cell.number)) {
      const newCards = [...cards];
      newCards[cardIndex][rowIndex][colIndex].marked = true;
      setCards(newCards);
      playSound(659.25, 'sine', 0.08); // high tick
      checkWinningPatterns(newCards);
    } else {
      playSound(150, 'sawtooth', 0.15); // buzz for wrong mark
    }
  };

  // Trigger next drawn ball
  const drawNextBall = () => {
    if (ballsLeft.length === 0) {
      setIsDrawing(false);
      setGameOver(true);
      playSound(300, 'sine', 0.5);
      return;
    }

    const nextBalls = [...ballsLeft];
    const number = nextBalls.pop()!;
    setBallsLeft(nextBalls);

    const newDrawn = [...drawnNumbers, number];
    setDrawnNumbers(newDrawn);
    setCurrentDrawnNumber(number);
    setRecentDrawn(prev => [number, ...prev.slice(0, 4)]);

    // Voice simulation sound
    playSound(330, 'triangle', 0.1);

    // Auto mark logic
    if (autoMark) {
      setTimeout(() => {
        const newCards = cards.map(card => {
          return card.map(row => {
            return row.map(cell => {
              if (cell.number === number) {
                return { ...cell, marked: true };
              }
              return cell;
            });
          });
        });
        setCards(newCards);
        checkWinningPatterns(newCards);
      }, 400);
    }
  };

  // Handle Play/Pause Auto Draw
  useEffect(() => {
    if (isDrawing && !gameOver) {
      drawIntervalRef.current = setInterval(() => {
        drawNextBall();
      }, drawSpeed);
    } else {
      if (drawIntervalRef.current) clearInterval(drawIntervalRef.current);
    }

    return () => {
      if (drawIntervalRef.current) clearInterval(drawIntervalRef.current);
    };
  }, [isDrawing, ballsLeft, drawnNumbers, gameOver, cards, autoMark, drawSpeed]);

  const toggleDrawing = () => {
    if (gameOver) {
      initGame();
      return;
    }
    setGameStarted(true);
    setIsDrawing(!isDrawing);
    playSound(587.33, 'sine', 0.1);
  };

  // Determine letter based on ball number
  const getBallLetter = (n: number) => {
    if (n >= 1 && n <= 15) return 'B';
    if (n >= 16 && n <= 30) return 'I';
    if (n >= 31 && n <= 45) return 'N';
    if (n >= 46 && n <= 60) return 'G';
    if (n >= 61 && n <= 75) return 'O';
    return '';
  };

  const getBallColor = (letter: string) => {
    switch (letter) {
      case 'B': return 'bg-blue-600 text-white';
      case 'I': return 'bg-red-600 text-white';
      case 'N': return 'bg-yellow-500 text-slate-900';
      case 'G': return 'bg-green-600 text-white';
      case 'O': return 'bg-purple-600 text-white';
      default: return 'bg-slate-600 text-white';
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 pb-20 px-2 md:px-4">
      {/* Top Bar Navigation */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 font-bold hover:text-blue-600 transition-colors uppercase text-xs"
        >
          <ChevronLeft className="w-4 h-4" /> Voltar para Painel
        </button>
        
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">Cartelas:</span>
          {[1, 2, 3, 4].map(n => (
            <button
              key={n}
              disabled={gameStarted}
              onClick={() => setNumCards(n)}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                numCards === n 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
              } disabled:opacity-50`}
            >
              {n} {n === 1 ? 'Cartela' : 'Cartelas'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid Area */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Left Side: Game Controller & Draw Panel */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          
          {/* Main Control Panel */}
          <div className="bg-white rounded-[2.5rem] p-6 shadow-2xl border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-600 via-red-500 to-yellow-500" />
            
            <div className="text-center mb-6">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">BINGO AO VIVO</span>
              <h3 className="text-3xl font-black text-slate-800 tracking-tighter uppercase mt-1">GLOBO DE SORTEIO</h3>
            </div>

            {/* Simulated Live Ball Draw Screen */}
            <div className="bg-slate-950 rounded-[2rem] p-6 text-center shadow-inner relative overflow-hidden border-4 border-slate-800 min-h-[220px] flex flex-col items-center justify-center">
              
              <AnimatePresence mode="wait">
                {currentDrawnNumber ? (
                  <motion.div
                    key={currentDrawnNumber}
                    initial={{ scale: 0.3, rotate: -180, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    exit={{ scale: 0.5, rotate: 90, opacity: 0 }}
                    transition={{ type: 'spring', damping: 15 }}
                    className="flex flex-col items-center"
                  >
                    <div className={`w-32 h-32 rounded-full flex flex-col items-center justify-center text-white font-black shadow-2xl border-8 border-white/20 relative ${getBallColor(getBallLetter(currentDrawnNumber))}`}>
                      <span className="text-2xl opacity-85 leading-none">{getBallLetter(currentDrawnNumber)}</span>
                      <span className="text-5xl leading-none mt-1">{currentDrawnNumber}</span>
                      <div className="absolute top-2 right-4 w-4 h-4 rounded-full bg-white/20 blur-[1px]" />
                    </div>
                    <span className="text-emerald-400 font-bold text-xs uppercase tracking-widest mt-4 animate-pulse">NÚMERO SORTEADO</span>
                  </motion.div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-slate-400 space-y-2"
                  >
                    <Sparkles className="w-12 h-12 text-yellow-500 mx-auto animate-pulse" />
                    <p className="text-xs uppercase font-black tracking-widest text-slate-300">Aguardando Início do Sorteio</p>
                    <p className="text-[10px] text-slate-500">Clique em INICIAR para girar o globo</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Game Controls */}
            <div className="mt-6 space-y-4">
              <button
                onClick={toggleDrawing}
                className={`w-full py-5 rounded-2xl font-black transition-all flex items-center justify-center gap-3 text-sm tracking-widest uppercase shadow-xl ${
                  isDrawing 
                    ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20' 
                    : 'bg-green-600 hover:bg-green-700 text-white shadow-green-600/30'
                }`}
              >
                {isDrawing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                {isDrawing ? 'Pausar Sorteio' : gameStarted ? 'Retomar Sorteio' : 'Iniciar Sorteio'}
              </button>

              <button
                onClick={initGame}
                className="w-full py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black rounded-2xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 border border-slate-200"
              >
                <RefreshCw className="w-4 h-4" />
                Reiniciar Rodada
              </button>
            </div>

            {/* Settings Toggles */}
            <div className="mt-6 pt-6 border-t border-slate-100 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-slate-700 uppercase">Auto-Marcar Números</h4>
                  <p className="text-[10px] text-slate-400">Marca os acertos automaticamente nas cartelas</p>
                </div>
                <button
                  onClick={() => setAutoMark(!autoMark)}
                  className={`w-12 h-7 rounded-full transition-all relative ${autoMark ? 'bg-green-500' : 'bg-slate-300'}`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all ${autoMark ? 'left-6' : 'left-1'}`} />
                </button>
              </div>

              {/* Speed Controller */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-600">
                  <span className="uppercase text-[10px]">Velocidade do Sorteio:</span>
                  <span>{drawSpeed / 1000}s / bola</span>
                </div>
                <input 
                  type="range" 
                  min="1000" 
                  max="4000" 
                  step="500"
                  value={drawSpeed}
                  onChange={(e) => setDrawSpeed(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>

          </div>

          {/* Recently Drawn Balls Board */}
          <div className="bg-white rounded-[2.5rem] p-6 shadow-2xl border border-slate-100">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">ÚLTIMAS EXTRAÍDAS</h4>
            <div className="flex gap-2 justify-start items-center overflow-x-auto pb-2">
              {recentDrawn.length === 0 ? (
                <p className="text-[10px] text-slate-300 font-bold uppercase italic">Nenhuma bola sorteada ainda</p>
              ) : (
                recentDrawn.map((num, i) => (
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    key={i}
                    className={`min-w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs text-white border-2 border-white shadow-md ${getBallColor(getBallLetter(num))} ${i === 0 ? 'ring-4 ring-yellow-400' : 'opacity-70'}`}
                  >
                    {num}
                  </motion.div>
                ))
              )}
            </div>
            {/* Balls left count */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-xs font-bold text-slate-500">
              <span className="uppercase text-[10px]">Bolas Restantes no Globo:</span>
              <span className="bg-slate-100 px-3 py-1 rounded-full text-slate-700 font-black">{ballsLeft.length}/75</span>
            </div>
          </div>

        </div>

        {/* Right Side: Bingo Cards Play Area */}
        <div className="xl:col-span-8 flex flex-col gap-8">
          
          {/* Main Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cards.map((card, cardIndex) => (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: cardIndex * 0.1 }}
                key={cardIndex}
                className="bg-slate-900 rounded-[2.5rem] p-4 shadow-2xl border-4 border-slate-800 relative overflow-hidden animate-glow"
              >
                {/* Header Banner for Card */}
                <div className="flex justify-between items-center mb-3 px-2">
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-400 font-black text-xs uppercase tracking-widest">Cartela #{cardIndex + 1}</span>
                    {!gameStarted && (
                      <button
                        onClick={() => {
                          const newCards = [...cards];
                          newCards[cardIndex] = generateCard();
                          setCards(newCards);
                          playSound(600, 'sine', 0.1);
                        }}
                        className="p-1 text-slate-400 hover:text-yellow-400 hover:bg-slate-800 rounded-lg transition-colors"
                        title="Mudar números desta cartela"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {!gameStarted && numCards > 1 && (
                      <button
                        onClick={() => {
                          const newCards = cards.filter((_, idx) => idx !== cardIndex);
                          setCards(newCards);
                          setNumCards(newCards.length);
                          playSound(300, 'sine', 0.1);
                        }}
                        className="p-1 text-slate-400 hover:text-red-500 hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-center font-bold text-xs"
                        title="Remover esta cartela"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  </div>
                </div>

                {/* B-I-N-G-O Title Header Columns */}
                <div className="grid grid-cols-5 gap-2 text-center font-black text-lg tracking-tighter text-white mb-2">
                  <div className="bg-blue-600 rounded-xl py-1">B</div>
                  <div className="bg-red-600 rounded-xl py-1">I</div>
                  <div className="bg-yellow-500 text-slate-900 rounded-xl py-1">N</div>
                  <div className="bg-green-600 rounded-xl py-1">G</div>
                  <div className="bg-purple-600 rounded-xl py-1">O</div>
                </div>

                {/* 5x5 Number Cells */}
                <div className="grid grid-cols-5 gap-2">
                  {card.map((row, rowIndex) => 
                    row.map((cell, colIndex) => {
                      const isDrawnAndUnmarked = cell.number !== 0 && drawnNumbers.includes(cell.number) && !cell.marked;
                      
                      return (
                        <button
                          key={`${rowIndex}-${colIndex}`}
                          onClick={() => markCell(cardIndex, rowIndex, colIndex)}
                          disabled={cell.isFree || cell.marked || !gameStarted}
                          className={`aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all overflow-hidden ${
                            cell.isFree 
                              ? 'bg-yellow-500 text-slate-950 font-black text-[10px] uppercase shadow-inner' 
                              : cell.marked 
                                ? 'bg-green-500 text-white font-black text-lg shadow-md border-2 border-white/20' 
                                : isDrawnAndUnmarked 
                                  ? 'bg-red-500 text-white font-black text-lg animate-pulse ring-4 ring-yellow-400 cursor-pointer'
                                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-base'
                          }`}
                        >
                          {cell.isFree ? (
                            <>
                              <Sparkles className="w-4 h-4 mb-0.5 animate-spin-slow" />
                              <span className="text-[8px] leading-none">LIVRE</span>
                            </>
                          ) : (
                            <span>{cell.number}</span>
                          )}

                          {/* Stamp effect for marked cells */}
                          {cell.marked && !cell.isFree && (
                            <motion.div 
                              initial={{ scale: 3, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="absolute inset-0 bg-green-600/90 rounded-2xl flex items-center justify-center"
                            >
                              <Check className="w-6 h-6 stroke-[4px] text-white" />
                            </motion.div>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Bottom hint */}
                {!autoMark && (
                  <div className="text-center mt-3 text-[10px] text-slate-400 font-bold uppercase tracking-wide">
                    Toque nos números destacados para marcar!
                  </div>
                )}
              </motion.div>
            ))}

            {!gameStarted && numCards < 4 && (
              <motion.button
                whileHover={{ scale: 1.02, borderColor: '#3b82f6' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setNumCards(prev => Math.min(4, prev + 1));
                  playSound(500, 'sine', 0.15);
                }}
                className="border-4 border-dashed border-slate-700 bg-slate-900/40 hover:bg-slate-900/60 rounded-[2.5rem] p-8 flex flex-col items-center justify-center min-h-[340px] text-slate-500 hover:text-blue-400 transition-all gap-4 shadow-inner group cursor-pointer"
              >
                <div className="w-16 h-16 rounded-full bg-slate-800 group-hover:bg-blue-900/50 flex items-center justify-center transition-all">
                  <span className="text-3xl font-black text-slate-400 group-hover:text-blue-400">+</span>
                </div>
                <div className="text-center">
                  <span className="text-sm font-black uppercase tracking-wider block text-slate-300 group-hover:text-blue-400">Adicionar Cartela</span>
                  <span className="text-[10px] text-slate-500 font-bold block mt-1">Jogue com até 4 cartelas para mais chances!</span>
                </div>
              </motion.button>
            )}
          </div>

          {/* Game Information Table */}
          <div className="bg-white rounded-[2.5rem] p-6 shadow-xl border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex gap-4 items-start">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                <Info className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-black text-slate-800 uppercase">Tabela de Premiações</h4>
                <p className="text-xs text-slate-500">Múltiplas formas de garantir seu pix premiado no Bingo Coroatá da Sorte</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 justify-end w-full md:w-auto">
              <div className="bg-slate-50 py-3 px-4 rounded-2xl border border-slate-100 text-center min-w-[120px]">
                <p className="text-[9px] font-black text-slate-400 uppercase">LINHA COMPLETA</p>
                <p className="text-base font-black text-blue-600">R$ 100,00</p>
              </div>
              <div className="bg-slate-50 py-3 px-4 rounded-2xl border border-slate-100 text-center min-w-[120px]">
                <p className="text-[9px] font-black text-slate-400 uppercase">COLUNA COMPLETA</p>
                <p className="text-base font-black text-purple-600">R$ 100,00</p>
              </div>
              <div className="bg-slate-50 py-3 px-4 rounded-2xl border border-slate-100 text-center min-w-[120px]">
                <p className="text-[9px] font-black text-yellow-600 uppercase">BINGO CHEIO</p>
                <p className="text-base font-black text-green-600">R$ 1.500,00</p>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
