import React, { useRef, useState, useEffect } from 'react';
import { motion, useAnimation } from 'motion/react';
import { Prize, GameState } from '../types';

interface RouletteProps {
  prizes: Prize[];
  onSpinEnd: (prize: Prize) => void;
  gameState: GameState;
  setGameState: (state: GameState) => void;
}

export const Roulette: React.FC<RouletteProps> = ({ prizes, onSpinEnd, gameState, setGameState }) => {
  const controls = useAnimation();
  const wheelRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState(0);

  const spin = async () => {
    if (gameState === 'spinning') return;

    setGameState('spinning');

    // Random turns (10 to 15) + random slice
    const extraDegrees = Math.floor(Math.random() * 360);
    const totalRotation = rotation + (360 * (10 + Math.floor(Math.random() * 5))) + extraDegrees;
    
    setRotation(totalRotation);

    await controls.start({
      rotate: totalRotation,
      transition: {
        duration: 7,
        ease: [0.2, 0, 0.1, 1], // More dramatic slow down ease
      }
    });

    // Calculate prize
    // The visual rotation is clockwise. The pointer is at the top (12 o'clock).
    // The prize segments are also arranged clockwise starting from the first prize.
    // So if the wheel rotates R degrees clockwise:
    // The prize that ends up at the top is the one that was R degrees "behind" 12 o'clock originally.
    const sliceAngle = 360 / prizes.length;
    const finalNormalizedRotation = totalRotation % 360;
    
    // We need to find which index corresponds to the top position.
    // 0 degrees corresponds to index 0.
    // If we rotate 30 degrees clockwise, the top point is now at 330 degrees of the original wheel.
    const winningIndex = Math.floor((360 - finalNormalizedRotation) % 360 / sliceAngle);
    
    setGameState('won');
    onSpinEnd(prizes[winningIndex]);
  };

  useEffect(() => {
    if (gameState === 'idle') {
      // Potentially reset or something
    }
  }, [gameState]);

  return (
    <div className="relative w-full max-w-[500px] aspect-square flex items-center justify-center p-4">
      {/* Outer Glow */}
      <div className="absolute inset-0 rounded-full bg-neon-pink/10 blur-3xl animate-pulse" />
      
      {/* Pointer */}
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-30 drop-shadow-xl">
        <div className="w-12 h-14 bg-gradient-to-b from-yellow-400 to-yellow-500" 
             style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }} />
      </div>

      {/* The Wheel */}
      <motion.div
        ref={wheelRef}
        animate={controls}
        className="relative w-full h-full rounded-full border-[12px] border-slate-100 bg-white overflow-hidden shadow-2xl"
        style={{ transformOrigin: 'center' }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {prizes.map((prize, i) => {
            const angle = 360 / prizes.length;
            const startAngle = i * angle;
            const endAngle = (i + 1) * angle;
            
            const x1 = 50 + 50 * Math.cos((startAngle - 90) * Math.PI / 180);
            const y1 = 50 + 50 * Math.sin((startAngle - 90) * Math.PI / 180);
            const x2 = 50 + 50 * Math.cos((endAngle - 90) * Math.PI / 180);
            const y2 = 50 + 50 * Math.sin((endAngle - 90) * Math.PI / 180);

            return (
              <g key={prize.id}>
                <path
                  d={`M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`}
                  fill={prize.color}
                  stroke="white"
                  strokeWidth="0.8"
                />
                <text
                  x="50"
                  y="15"
                  transform={`rotate(${startAngle + angle / 2}, 50, 50)`}
                  fill="white"
                  fontSize="4"
                  fontWeight="900"
                  textAnchor="middle"
                  className="pointer-events-none select-none uppercase tracking-tighter"
                >
                  {prize.label}
                </text>
              </g>
            );
          })}
        </svg>
        
        {/* Center hub / Cap */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg z-20">
            <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center text-2xl font-black text-white tracking-tighter shadow-md">
                CP
            </div>
        </div>
      </motion.div>

      {/* Button */}
      <motion.button
        onClick={spin}
        disabled={gameState === 'spinning'}
        animate={gameState === 'idle' ? { 
          scale: [1, 1.05, 1],
        } : { scale: 1 }}
        transition={{ 
          duration: 1.5, 
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className={`absolute bottom-[-70px] left-1/2 -translate-x-1/2 z-40
                   w-full max-w-[300px] py-5 rounded-2xl font-display font-black text-xl uppercase tracking-widest
                   transition-all duration-300 transform active:scale-95
                   ${gameState === 'spinning' 
                     ? 'bg-slate-200 text-slate-400 cursor-not-allowed border-b-0' 
                     : 'sbt-button-red shadow-xl border-b-8 border-red-800'}`}
      >
        <span className={gameState === 'spinning' ? 'text-slate-400' : ''}>
          {gameState === 'spinning' ? 'GIRANDO...' : 'GIRAR AGORA'}
        </span>
      </motion.button>
    </div>
  );
};
