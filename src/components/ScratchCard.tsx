import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Coins, RefreshCw, ChevronLeft } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ScratchCardProps {
  onWin: (amount: number) => void;
  onBack: () => void;
}

export const ScratchCard: React.FC<ScratchCardProps> = ({ onWin, onBack }) => {
  const [isScratched, setIsScratched] = useState(false);
  const [prizeValue, setPrizeValue] = useState<number>(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [revealPercentage, setRevealPercentage] = useState(0);

  // Generate a random prize on mount
  useEffect(() => {
    const prizes = [0, 0, 5, 10, 50, 100, 0, 0, 5, 0];
    setPrizeValue(prizes[Math.floor(Math.random() * prizes.length)]);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fill with a "vibrant silver" coating
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#d1d5db');
    gradient.addColorStop(0.5, '#9ca3af');
    gradient.addColorStop(1, '#6b7280');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add pattern or text over silver
    ctx.font = 'bold 20px Inter';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.textAlign = 'center';
    for(let i = 20; i < canvas.width; i+=80) {
      for(let j = 30; j < canvas.height; j+=60) {
        ctx.fillText('RASPE', i, j);
      }
    }
  }, []);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || isScratched) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();

    // Check percentage loosely
    if (Math.random() > 0.9) {
      checkPercentage();
    }
  };

  const checkPercentage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let transparent = 0;

    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 128) transparent++;
    }

    const percentage = (transparent / (canvas.width * canvas.height)) * 100;
    setRevealPercentage(percentage);

    if (percentage > 50 && !isScratched) {
      finishScratch();
    }
  };

  const finishScratch = () => {
    setIsScratched(true);
    if (prizeValue > 0) {
      onWin(prizeValue);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const resetGame = () => {
    setIsScratched(false);
    setRevealPercentage(0);
    const prizes = [0, 0, 5, 10, 50, 100, 0, 0, 5, 0];
    setPrizeValue(prizes[Math.floor(Math.random() * prizes.length)]);
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'source-over';
    
    // Refresh canvas coating
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#d1d5db');
    gradient.addColorStop(0.5, '#9ca3af');
    gradient.addColorStop(1, '#6b7280');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = 'bold 20px Inter';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.textAlign = 'center';
    for(let i = 20; i < canvas.width; i+=80) {
      for(let j = 30; j < canvas.height; j+=60) {
        ctx.fillText('RASPE', i, j);
      }
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-8 pb-20">
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 font-bold hover:text-blue-600 transition-colors uppercase text-xs"
        >
          <ChevronLeft className="w-4 h-4" /> Voltar para Roleta
        </button>
        <div className="flex items-center gap-3">
           <Trophy className="w-5 h-5 text-yellow-500 animate-bounce" />
           <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Raspadinha Premiada</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Card Area */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="prize-card p-1 bg-vibrant-gradient rounded-[2.5rem]"
          >
            <div className="bg-white rounded-[2.4rem] p-6 md:p-10 flex flex-col items-center">
               <div className="text-center mb-8">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">Sorteio de Coroatá</div>
                  <h3 className="text-3xl font-black text-slate-800 uppercase tracking-tighter leading-none">RASPE E <span className="text-blue-600">GANHE!</span></h3>
               </div>

               <div className="relative w-full aspect-[4/3] max-w-md bg-slate-100 rounded-3xl overflow-hidden border-4 border-slate-50 shadow-inner group">
                  {/* Prize Underneath */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                    <AnimatePresence>
                      {prizeValue > 0 ? (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="space-y-2"
                        >
                          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">VOCÊ GANHOU!</p>
                          <p className="text-6xl font-black text-slate-800">R$ {prizeValue}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">PIX ENVIADO COM SUCESSO</p>
                        </motion.div>
                      ) : (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="space-y-1"
                        >
                          <p className="text-2xl font-black text-slate-400 uppercase">Não foi dessa vez</p>
                          <p className="text-[10px] font-bold text-slate-300 uppercase">TENTE NOVAMENTE NO PRÓXIMO TICKET</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Silver Coating */}
                  <canvas
                    ref={canvasRef}
                    width={400}
                    height={300}
                    className={`absolute inset-0 w-full h-full cursor-crosshair z-10 transition-opacity duration-1000 ${isScratched ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
                    onMouseDown={() => setIsDrawing(true)}
                    onMouseUp={() => setIsDrawing(false)}
                    onMouseLeave={() => setIsDrawing(false)}
                    onMouseMove={handleMove}
                    onTouchStart={() => setIsDrawing(true)}
                    onTouchEnd={() => setIsDrawing(false)}
                    onTouchMove={handleMove}
                  />
                  
                  {!isScratched && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                       <p className="text-[10px] font-black text-white py-1 px-4 bg-black/20 backdrop-blur-md rounded-full uppercase tracking-widest animate-pulse">
                         Passe o dedo para raspar ({Math.round(revealPercentage)}%)
                       </p>
                    </div>
                  )}
               </div>

               <div className="mt-10 w-full">
                  <button
                    disabled={!isScratched}
                    onClick={resetGame}
                    className={`w-full py-6 rounded-3xl font-black transition-all flex items-center justify-center gap-3 shadow-xl
                      ${isScratched 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/30' 
                        : 'bg-slate-100 text-slate-300 pointer-events-none'}`}
                  >
                    <RefreshCw className={`w-5 h-5 ${!isScratched ? '' : 'animate-spin-slow'}`} />
                    <span className="text-sm uppercase tracking-[0.2em]">GERAR NOVO TICKET</span>
                  </button>
               </div>
            </div>
          </motion.div>
        </div>

        {/* Right Info Area */}
        <div className="lg:col-span-4 flex flex-col gap-6">
           <div className="prize-card p-8 bg-blue-900 text-white">
              <div className="flex items-center gap-3 mb-6">
                 <Coins className="w-5 h-5 text-yellow-400" />
                 <h4 className="text-xs font-black uppercase tracking-[0.3em]">REGRAS</h4>
              </div>
              <ul className="space-y-4">
                 <li className="flex items-start gap-4">
                    <div className="mt-1 w-2 h-2 rounded-full bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,1)]" />
                    <p className="text-[11px] font-bold text-blue-100 line-clamp-2">Raspe mais de 50% da área para revelar o prêmio</p>
                 </li>
                 <li className="flex items-start gap-4">
                    <div className="mt-1 w-2 h-2 rounded-full bg-yellow-400" />
                    <p className="text-[11px] font-bold text-blue-100 line-clamp-2">Ganhos são adicionados ao seu saldo Coroatá</p>
                 </li>
                 <li className="flex items-start gap-4">
                    <div className="mt-1 w-2 h-2 rounded-full bg-yellow-400" />
                    <p className="text-[11px] font-bold text-blue-100 line-clamp-2">Cada ticket tem chance real de até R$ 500,00</p>
                 </li>
              </ul>
           </div>

           <div className="prize-card p-6 border-slate-100 bg-white">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">TABELA DE PRÊMIOS</h4>
              <div className="space-y-3">
                 {[
                   { label: 'Diamante', val: 500, color: 'text-blue-500' },
                   { label: 'Ouro', val: 100, color: 'text-yellow-500' },
                   { label: 'Prata', val: 50, color: 'text-slate-400' },
                   { label: 'Bronze', val: 10, color: 'text-orange-500' },
                 ].map(p => (
                   <div key={p.label} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] font-black uppercase tracking-tight">{p.label}</span>
                      <span className={`text-sm font-black ${p.color}`}>R$ {p.val}</span>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
