import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Roulette } from './components/Roulette';
import { RegistrationScreen } from './components/RegistrationScreen';
import { PaymentScreen } from './components/PaymentScreen';
import { ScratchCard } from './components/ScratchCard';
import { BingoCard } from './components/BingoCard';
import { Prize, GameState, AppView, UserData } from './types';
import { Coins, Trophy, RotateCcw, Wallet, LogOut, Trash2, User, Gamepad2, Ticket } from 'lucide-react';

const PRIZES: Prize[] = [
  { id: 1, label: 'R$ 10', value: 10, color: '#004092' },
  { id: 2, label: 'R$ 50', value: 50, color: '#cc0000' },
  { id: 3, label: 'R$ 100', value: 100, color: '#f59e0b' },
  { id: 4, label: 'AZAR!', value: 0, color: '#64748b' },
  { id: 5, label: 'R$ 500', value: 500, color: '#10b981' },
  { id: 6, label: 'MIL REAIS!', value: 1000, color: '#004092' },
  { id: 7, label: 'R$ 20', value: 20, color: '#cc0000' },
  { id: 8, label: 'R$ 5', value: 5, color: '#f59e0b' },
];

export default function App() {
  const [view, setView] = useState<AppView>('registration');
  const [userData, setUserData] = useState<Partial<UserData>>({});
  const [balance, setBalance] = useState<number>(0);
  const [gameState, setGameState] = useState<GameState>('idle');
  const [lastWin, setLastWin] = useState<Prize | null>(null);
  const [history, setHistory] = useState<{user: string, win: number}[]>([
    { user: 'User_412', win: 150 },
    { user: 'AceHunter', win: 50 },
    { user: 'CryptoKid', win: 0 },
    { user: 'SpinQueen', win: 800 },
  ]);
  const [userHistory, setUserHistory] = useState<{ type: 'win' | 'loss', amount: number, time: string }[]>([]);

  const handleRegistrationNext = (data: Partial<UserData>) => {
    setUserData(prev => ({ ...prev, ...data }));
    setView('payment');
  };

  const handlePaymentComplete = (method: string) => {
    setUserData(prev => ({ ...prev, paymentMethod: method }));
    setBalance(userData.betAmount || 0);
    setView('game');
  };

  const handleSpinEnd = useCallback((prize: Prize) => {
    setBalance(prev => prev + prize.value);
    setLastWin(prize);
    
    // Add to user history panel
    setUserHistory(prev => [
      { 
        type: prize.value > 0 ? 'win' : 'loss', 
        amount: prize.value, 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      }, 
      ...prev.slice(0, 9)
    ]);

    if (prize.value > 0) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: [prize.color, '#ffffff', '#10b981']
      });
      setHistory(prev => [{ user: userData.name || 'Você', win: prize.value }, ...prev.slice(0, 4)]);
    } else {
      setHistory(prev => [{ user: userData.name || 'Você', win: 0 }, ...prev.slice(0, 4)]);
    }
    
    setTimeout(() => {
      setGameState('idle');
    }, 3000);
  }, [userData]);

  const handleScratchWin = (amount: number) => {
    if (amount > 0) {
      setBalance(prev => prev + amount);
      setUserHistory(prev => [
        { 
          type: 'win', 
          amount, 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        }, 
        ...prev.slice(0, 9)
      ]);
      setHistory(prev => [{ user: userData.name || 'Você', win: amount }, ...prev.slice(0, 4)]);
    } else {
      setUserHistory(prev => [
        { 
          type: 'loss', 
          amount: 0, 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        }, 
        ...prev.slice(0, 9)
      ]);
    }
  };

  const handleBingoWin = (amount: number, type: string) => {
    if (amount > 0) {
      setBalance(prev => prev + amount);
      setUserHistory(prev => [
        {
          type: 'win',
          amount,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        ...prev.slice(0, 9)
      ]);
      setHistory(prev => [{ user: `${userData.name || 'Você'} (Bingo)`, win: amount }, ...prev.slice(0, 4)]);
    }
  };

  return (
    <main className="min-h-screen w-full flex flex-col bg-animate relative overflow-x-hidden">
      {/* Coroatá Styled Top Header */}
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="w-full h-16 md:h-20 bg-[#003380] flex items-center justify-between px-4 md:px-8 shadow-xl z-50 sticky top-0"
      >
        <div className="flex items-center gap-5">
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="text-white p-2 flex flex-col gap-1"
          >
            <div className="w-6 h-0.5 bg-white"></div>
            <div className="w-6 h-0.5 bg-white"></div>
            <div className="w-6 h-0.5 bg-white"></div>
          </motion.button>
          <div className="flex items-center gap-3">
             <h1 className="text-white font-display text-xl md:text-2xl font-black uppercase tracking-tighter leading-none">
               COROATÁ <span className="text-yellow-400">DA SORTE</span>
             </h1>
          </div>
        </div>

        <div className="flex items-center gap-6">
           <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold text-blue-200 uppercase tracking-widest leading-none">Saldo Disponível</span>
              <span className="text-2xl font-black text-white leading-none mt-1">R$ {balance.toFixed(2)}</span>
           </div>
           <motion.button 
             whileHover={{ scale: 1.1 }}
             whileTap={{ scale: 0.9 }}
             onClick={() => setBalance(0)} 
             className="text-white/70 hover:text-white transition-colors"
           >
             <Trash2 className="w-6 h-6 border-l border-white/20 pl-6 box-content" />
           </motion.button>
        </div>
      </motion.header>

      <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col md:flex-row p-4 md:p-8 gap-10">
        <AnimatePresence mode="wait">
          {view === 'registration' && (
            <div className="w-full flex-1 flex items-center justify-center">
              <RegistrationScreen key="reg" onNext={handleRegistrationNext} />
            </div>
          )}

          {view === 'payment' && (
            <div className="w-full flex-1 flex items-center justify-center">
              <PaymentScreen 
                key="pay" 
                userData={userData} 
                onBack={() => setView('registration')} 
                onComplete={handlePaymentComplete} 
              />
            </div>
          )}

          {view === 'game' && (
            <motion.div
              key="game"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex flex-col md:flex-row gap-8 items-start"
            >
              {/* Main Game Stage */}
              <div className="flex-1 w-full colorful-border p-6 md:p-10 flex flex-col items-center justify-center relative min-h-[500px]">
                <div className="mb-12 text-center">
                   <h2 className="text-4xl md:text-5xl font-display font-black text-slate-800 uppercase tracking-tighter">Gire a Roleta!</h2>
                   <p className="text-slate-400 font-bold mt-2 uppercase tracking-widest text-base">Chance Real de Ganhar</p>
                </div>

                <div className="relative w-full max-w-[420px] aspect-square flex items-center justify-center transition-transform duration-500 mb-20">
                   <Roulette 
                    prizes={PRIZES} 
                    onSpinEnd={handleSpinEnd} 
                    gameState={gameState}
                    setGameState={setGameState}
                  />

                  {/* Win Overlay */}
                  <AnimatePresence>
                    {gameState === 'won' && lastWin && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        className="absolute z-50 pointer-events-none flex flex-col items-center gap-2 drop-shadow-2xl bg-white p-6 md:p-8 rounded-[2rem] border-4 border-yellow-400 text-center"
                      >
                        {lastWin.value > 0 ? (
                          <>
                            <div className="text-red-600 font-display font-black text-xl md:text-3xl uppercase tracking-tighter">
                              PARABÉNS!
                            </div>
                            <div className="text-5xl md:text-7xl font-black text-sbt-blue tracking-tight leading-none">
                              {lastWin.label}
                            </div>
                            <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2 px-4 py-1 bg-slate-100 rounded-full">
                              No seu saldo agora!
                            </div>
                          </>
                        ) : (
                          <div className="text-2xl font-black uppercase text-slate-400 font-display">Tente Novamente!</div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Draw Info */}
                <div className="mt-4 flex flex-wrap justify-center gap-4 md:gap-8 opacity-70">
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Auditado ao Vivo</span>
                   </div>
                   <div className="flex items-center gap-2">
                       <Trophy className="w-3 h-3 text-yellow-500" />
                       <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Prêmios Acumulados</span>
                   </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 w-full flex flex-col items-center">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">SALA DE JOGOS EXTRAS</p>
                   <div className="flex flex-wrap gap-4 justify-center w-full">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setView('scratch')}
                        className="px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl flex items-center gap-3 shadow-xl shadow-slate-900/10 text-xs font-black uppercase tracking-widest"
                      >
                        <Gamepad2 className="w-4 h-4 text-yellow-400" />
                        <span>Raspar Bilhete</span>
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setView('bingo')}
                        className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl flex items-center gap-3 shadow-xl shadow-blue-600/20 text-xs font-black uppercase tracking-widest relative overflow-hidden group"
                      >
                        <Ticket className="w-4 h-4 text-yellow-300 animate-pulse" />
                        <span>Bingo da Sorte</span>
                        <span className="absolute -top-1 -right-3 bg-red-500 text-[8px] font-black px-2 py-0.5 rounded-full text-white rotate-12 scale-90">NOVO</span>
                      </motion.button>
                   </div>
                </div>
              </div>

              {/* Sidebar: Dashboard & History */}
              <aside className="w-full md:w-80 flex flex-col gap-6">
                {/* User Personal Stats Panel */}
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white rounded-[3rem] p-8 shadow-2xl border border-white/50 ring-1 ring-black/5"
                >
                   <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 text-emerald-500 flex items-center justify-center opacity-70">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                        </div>
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">
                           SEU PAINEL (G/P)
                        </h3>
                      </div>
                      <div className="flex gap-1 text-emerald-500 opacity-40">
                         <div className="w-1.5 h-1.5 rounded-full bg-current" />
                         <div className="w-1.5 h-1.5 rounded-full bg-current" />
                         <div className="w-1.5 h-1.5 rounded-full bg-current" />
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="bg-emerald-50 py-4 px-2 rounded-3xl text-center flex flex-col items-center justify-center">
                         <p className="text-[10px] font-black text-emerald-600 uppercase mb-1">Ganhos</p>
                         <p className="text-2xl font-black text-emerald-600">
                           {userHistory.filter(h => h.type === 'win').length}x
                         </p>
                      </div>
                      <div className="bg-red-50 py-4 px-2 rounded-3xl text-center flex flex-col items-center justify-center">
                         <p className="text-[10px] font-black text-red-600 uppercase mb-1">Perdas</p>
                         <p className="text-2xl font-black text-red-600">
                           {userHistory.filter(h => h.type === 'loss').length}x
                         </p>
                      </div>
                   </div>
                   
                   <div className="space-y-4 max-h-[300px] overflow-y-auto no-scrollbar pr-1">
                      {userHistory.length === 0 ? (
                        <div className="text-center py-6 opacity-30 italic font-black text-[10px] uppercase">Aguardando giro...</div>
                      ) : (
                        userHistory.map((h, i) => (
                          <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            key={i} 
                            className={`bg-white border-2 p-4 rounded-3xl flex items-center justify-between shadow-sm ${h.type === 'win' ? 'border-emerald-50/50' : 'border-slate-50'}`}
                          >
                             <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-lg ${h.type === 'win' ? 'bg-emerald-500 shadow-emerald-500/20' : 'bg-slate-300 shadow-slate-300/20'}`}>
                                  {h.type === 'win' ? 'G' : 'P'}
                                </div>
                                <div className="flex flex-col">
                                  <span className={`text-xs font-black uppercase tracking-tight ${h.type === 'win' ? 'text-slate-800' : 'text-slate-400'}`}>
                                    {h.type === 'win' ? 'GANHO!' : 'PERDA'}
                                  </span>
                                  <span className="text-[10px] font-bold text-slate-400">{h.time}</span>
                                </div>
                             </div>
                             <span className={`text-sm font-black ${h.type === 'win' ? 'text-emerald-600' : 'text-slate-400'}`}>
                               {h.type === 'win' ? `R$ ${h.amount}` : '- - -'}
                             </span>
                          </motion.div>
                        ))
                      )}
                   </div>
                </motion.div>

                {/* Global Results Panel */}
                <div className="prize-card p-6">
                   <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                         <RotateCcw className="w-3 h-3" /> Resultados Globais
                      </h3>
                   </div>
                   
                   <div className="space-y-3">
                      {history.map((h, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-white border border-slate-100 shadow-sm">
                           <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-[10px]">
                                {h.user[0]}
                              </div>
                              <span className="text-[10px] font-black text-slate-700 tracking-tight">{h.user}</span>
                           </div>
                           <span className={`text-[10px] font-black ${h.win > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                             {h.win > 0 ? `R$ ${h.win}` : 'AZAR'}
                           </span>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="prize-card p-6 sbt-header-gradient text-white flex flex-col items-center text-center overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                       <Trophy className="w-20 h-20" />
                    </div>
                    <Trophy className="w-10 h-10 text-yellow-400 mb-3 relative z-10" />
                    <h4 className="text-lg font-black uppercase tracking-tight relative z-10">Prêmio do Dia</h4>
                    <p className="text-4xl font-black text-yellow-400 leading-none my-2 relative z-10">R$ 50.000</p>
                    <p className="text-[10px] font-bold text-blue-100/60 uppercase tracking-widest relative z-10">Participe agora mesmo!</p>
                </div>
              </aside>
            </motion.div>
          )}

          {view === 'scratch' && (
            <ScratchCard 
              onWin={handleScratchWin} 
              onBack={() => setView('game')} 
            />
          )}

          {view === 'bingo' && (
            <BingoCard 
              onWin={handleBingoWin} 
              onBack={() => setView('game')} 
            />
          )}
        </AnimatePresence>
      </div>

      <footer className="w-full py-6 text-center text-slate-400 border-t border-slate-200">
         <p className="text-[10px] font-bold uppercase tracking-widest">Coroatá da Sorte © 2026 - Todos os direitos reservados</p>
      </footer>
    </main>

  );
}
