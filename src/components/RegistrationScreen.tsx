import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, Mail, DollarSign, ArrowRight, Trophy } from 'lucide-react';
import { UserData } from '../types';

interface RegistrationScreenProps {
  onNext: (data: Partial<UserData>) => void;
}

export const RegistrationScreen: React.FC<RegistrationScreenProps> = ({ onNext }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    betAmount: '1.00',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext({
      name: formData.name,
      email: formData.email,
      betAmount: parseFloat(formData.betAmount),
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", damping: 20, stiffness: 100 }}
      className="w-full flex flex-col gap-10"
    >
      {/* Banner Section - The "Animated Folder" Hero */}
      <motion.div 
        whileHover={{ y: -5 }}
        className="w-full bg-white rounded-[2.5rem] overflow-hidden sbt-shadow flex flex-col lg:flex-row relative cursor-default group border-t-8 border-yellow-400"
      >
        <div className="lg:w-1/2 p-0 overflow-hidden bg-blue-600 relative min-h-[400px]">
           {/* Animated Background for Banner */}
           <div className="absolute inset-0 bg-gradient-to-tr from-blue-700 via-indigo-900 to-blue-800 animate-pulse bg-[length:200%_200%]" />
           
           {/* Visual "Flare" - Celebrating Person */}
           <div className="absolute inset-x-0 bottom-0 top-0 opacity-40 mix-blend-screen pointer-events-none">
              <img 
                src="https://picsum.photos/seed/happywoman/800/800" 
                className="w-full h-full object-cover object-top filter grayscale contrast-125" 
                alt="Celebração"
                referrerPolicy="no-referrer"
              />
           </div>

           {/* Floating Decorative Elements */}
           <div className="absolute top-10 left-10 text-4xl animate-float opacity-80">🎉</div>
           <div className="absolute bottom-20 right-10 text-5xl animate-float opacity-80" style={{ animationDelay: '1s' }}>💰</div>
           <div className="absolute top-1/2 left-5 text-3xl animate-float opacity-50" style={{ animationDelay: '2s' }}>✨</div>

           <motion.div 
             initial={{ opacity: 0, scale: 0.9 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ delay: 0.2 }}
             className="relative p-10 h-full flex flex-col justify-center items-center text-center z-10"
           >
              <motion.div 
                animate={{ scale: [1, 1.1, 1], rotate: [-2, 2, -2] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="bg-yellow-400 text-blue-900 px-5 py-2 rounded-full font-black text-sm uppercase tracking-[0.2em] mb-6 shadow-xl shadow-yellow-400/40"
              >
                MEGA SORTEIO EM COROATÁ
              </motion.div>
              <h2 className="text-6xl md:text-7xl font-black text-white uppercase tracking-tighter leading-[0.85] mb-4 text-shadow-lg">
                 GANHE <br/> <span className="text-yellow-400">R$ 400 MIL</span>
              </h2>
              <p className="text-blue-100 font-bold uppercase tracking-[0.4em] text-xs mb-10 bg-blue-900/40 px-4 py-1 rounded-full backdrop-blur-sm">O maior prêmio do Maranhão</p>
              
              <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
                 <motion.div 
                   whileHover={{ scale: 1.1, rotate: -2 }}
                   className="bg-vibrant-gradient p-[1px] rounded-3xl shadow-2xl"
                 >
                    <div className="bg-blue-900/80 backdrop-blur-xl px-4 py-4 rounded-3xl h-full flex flex-col items-center justify-center">
                       <p className="text-[10px] text-blue-200 font-bold uppercase mb-1 leading-none tracking-tighter">Aposta Mínima</p>
                       <p className="text-2xl font-black text-white">R$ 0,10</p>
                    </div>
                 </motion.div>
                 <motion.div 
                   whileHover={{ scale: 1.1, rotate: 2 }}
                   className="bg-vibrant-gradient p-[1px] rounded-3xl shadow-2xl"
                 >
                    <div className="bg-blue-900/80 backdrop-blur-xl px-4 py-4 rounded-3xl h-full flex flex-col items-center justify-center">
                       <p className="text-[10px] text-blue-200 font-bold uppercase mb-1 leading-none tracking-tighter">Pix Imediato</p>
                       <p className="text-2xl font-black text-white">10 MIL</p>
                    </div>
                 </motion.div>
              </div>
           </motion.div>
        </div>

        <div className="lg:w-1/2 p-10 md:p-14 flex flex-col justify-center relative">
           <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Trophy className="w-32 h-32 text-blue-900" />
           </div>

           <div className="relative z-10">
             <div className="flex justify-between items-start mb-8">
                <div className="space-y-2">
                   <h3 className="text-2xl font-black text-slate-800 uppercase leading-none tracking-tight">Sorteios Regionais</h3>
                   <p className="text-blue-600 text-xs font-bold uppercase tracking-widest leading-none">adquira seu título por <span className="text-slate-800">R$ 1,99</span></p>
                </div>
             </div>

             <div className="space-y-6 flex-1">
                <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-slate-700 uppercase tracking-[0.1em]">Escolha seu Combo</span>
                    <span className="animate-bounce">🔥</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                   {[
                     { label: '7 TÍTULOS', price: 13.93, val: 7, popular: false },
                     { label: '15 TÍTULOS', price: 29.85, val: 15, popular: true },
                     { label: '25 TÍTULOS', price: 49.75, val: 25, popular: false }
                   ].map((combo) => (
                     <motion.button
                       key={combo.val}
                       whileHover={{ y: -3, scale: 1.02 }}
                       whileTap={{ scale: 0.98 }}
                       onClick={() => setFormData({...formData, betAmount: combo.price.toString()})}
                       className={`p-5 rounded-3xl border-2 transition-all text-center relative
                                  ${formData.betAmount === combo.price.toString() 
                                    ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-lg shadow-blue-600/10' 
                                    : 'border-slate-100 bg-white text-slate-500 hover:border-slate-300'}`}
                     >
                       {combo.popular && (
                         <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-red-600 text-white text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                           Popular
                         </div>
                       )}
                       <div className="text-[10px] font-black uppercase tracking-tighter">{combo.label}</div>
                       <div className="text-lg font-black mt-1">R$ {combo.price}</div>
                     </motion.button>
                   ))}
                </div>

                <div className="pt-8 space-y-6">
                   <div className="flex items-center justify-between gap-6">
                      <div className="flex-1 space-y-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] block">TOTAL ACUMULADO</span>
                        <motion.div 
                          key={formData.betAmount}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="text-4xl font-black text-blue-600"
                        >
                          R$ {formData.betAmount || '1,99'}
                        </motion.div>
                      </div>
                      <div className="flex items-center bg-slate-100 rounded-[2rem] p-1 gap-4 shadow-inner">
                         <motion.button whileTap={{ scale: 0.8 }} type="button" className="w-12 h-12 flex items-center justify-center bg-white rounded-full shadow-md font-bold text-slate-500 hover:text-blue-600">-</motion.button>
                         <div className="flex flex-col items-center px-2">
                            <span className="text-[10px] font-bold text-slate-400 leading-none">TÍTULOS</span>
                            <span className="text-2xl font-black text-slate-800">10</span>
                         </div>
                         <motion.button whileTap={{ scale: 0.8 }} type="button" className="w-12 h-12 flex items-center justify-center bg-white rounded-full shadow-md font-bold text-slate-500 hover:text-blue-600">+</motion.button>
                      </div>
                   </div>
                </div>
             </div>

             <div className="mt-10 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <input
                      required
                      type="text"
                      placeholder="Identificação/Nome"
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 px-6 focus:outline-none focus:border-blue-600 focus:bg-white transition-all text-sm font-bold placeholder:text-slate-300"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    <input
                      required
                      type="email"
                      placeholder="E-mail de Contato"
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 px-6 focus:outline-none focus:border-blue-600 focus:bg-white transition-all text-sm font-bold placeholder:text-slate-300"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSubmit}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-6 rounded-3xl flex items-center justify-center gap-4 transition-all shadow-xl shadow-emerald-500/30"
                >
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <span className="text-sm uppercase tracking-[0.2em] font-display">ADQUIRIR TÍTULO AGORA</span>
                </motion.button>
             </div>
           </div>
        </div>
      </motion.div>

      {/* Latest Winners List */}
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        className="w-full overflow-hidden"
      >
         <div className="flex items-center justify-between mb-6 px-4">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
               <Trophy className="w-4 h-4 text-yellow-500" /> ÚLTIMOS GANHADORES RECENTES
            </h4>
            <div className="h-0.5 flex-1 mx-6 bg-slate-100 hidden sm:block" />
         </div>
         <div className="flex gap-6 overflow-x-auto pb-6 no-scrollbar px-4">
            {[
              { name: 'Maria D. J. R. P.', city: 'MG - Minas Gerais', val: 100, color: 'bg-blue-600' },
              { name: 'Tatiana L.', city: 'SC - Santa Catarina', val: 100, color: 'bg-red-600' },
              { name: 'Juliana A. V.', city: 'SP - São Paulo', val: 100, color: 'bg-yellow-500' },
              { name: 'Valdeilson S. P.', city: 'SP - São Paulo', val: 500, color: 'bg-emerald-600' }
            ].map((winner, i) => (
              <motion.div 
                key={i} 
                whileHover={{ y: -5 }}
                className="min-w-[280px] bg-white p-6 rounded-[2rem] border border-slate-50 flex items-center gap-5 shadow-lg hover:shadow-xl transition-all"
              >
                 <div className={`w-12 h-12 ${winner.color} rounded-2xl flex items-center justify-center text-white text-xl shadow-lg`}>
                    ⚡
                 </div>
                 <div>
                    <div className="text-sm font-black text-slate-800 leading-tight">{winner.name}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{winner.city}</div>
                    <div className="text-xl font-black text-blue-600 mt-2 tracking-tight">R$ {winner.val},00</div>
                 </div>
              </motion.div>
            ))}
         </div>
      </motion.div>
      {/* Happy Winners Celebration Section */}
      <div className="w-full bg-vibrant-gradient rounded-[3rem] overflow-hidden sbt-shadow relative min-h-[450px] flex items-center justify-center p-8 border-4 border-white">
         <img 
           src="https://picsum.photos/seed/winnersgroup/1200/800" 
           alt="Ganhadores Felizes" 
           className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay"
           referrerPolicy="no-referrer"
         />
         
         {/* Floating Elements for Celebration */}
         <div className="absolute top-5 right-10 text-5xl animate-float">🎊</div>
         <div className="absolute bottom-10 left-10 text-5xl animate-float" style={{ animationDelay: '1.5s' }}>🤑</div>

         <div className="relative text-center space-y-8 max-w-2xl bg-white/10 backdrop-blur-md p-10 rounded-[3rem] border border-white/20">
            <motion.div 
               animate={{ y: [0, -10, 0] }}
               transition={{ duration: 3, repeat: Infinity }}
               className="inline-block px-8 py-3 bg-yellow-400 text-blue-900 rounded-full font-black uppercase tracking-[0.2em] text-sm sbt-shadow"
            >
               O PRÓXIMO PODE SER VOCÊ!
            </motion.div>
            <h2 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter leading-[0.8] text-shadow-lg">
               CENTENAS DE <br/> <span className="text-yellow-400 underline decoration-red-500 underline-offset-8">MARANHENSES</span> <br/> JÁ GANHARAM!
            </h2>
            <p className="text-white font-black text-xl uppercase tracking-[0.4em] drop-shadow-md">A SORTE CHEGOU EM COROATÁ</p>
            
            <div className="pt-6 grid grid-cols-2 md:grid-cols-4 gap-6">
               {[1,2,3,4].map(i => (
                  <motion.div 
                    key={i} 
                    whileHover={{ scale: 1.1, rotate: i % 2 === 0 ? 5 : -5 }}
                    className="aspect-square rounded-[2rem] overflow-hidden border-4 border-white shadow-2xl transition-transform"
                  >
                     <img src={`https://picsum.photos/seed/lucky${i}/400/400`} alt="Vencedor" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </motion.div>
               ))}
            </div>
         </div>
      </div>

      {/* Latest Results Section */}
      <div className="w-full pt-10 border-t border-slate-200">
         <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tighter mb-8 px-4 flex items-center gap-3">
            Últimos Resultados <span className="text-sm bg-red-100 text-red-600 px-3 py-1 rounded-full animate-pulse">AO VIVO</span>
         </h2>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-20 px-4">
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="p-8 bg-white rounded-[2.5rem] sbt-shadow border border-slate-100 relative overflow-hidden group"
            >
               <div className="absolute top-0 right-0 p-6">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-black shadow-lg group-hover:rotate-12 transition-transform">CP</div>
               </div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">Ganhador Principal</p>
               <h5 className="text-2xl font-black text-slate-800 leading-tight">ROGERIO L.</h5>
               <p className="text-4xl font-black text-blue-600 mt-3 tracking-tighter">R$ 10.000,00</p>
               <div className="mt-6 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sorteio oficial realizado em Coroatá - MA</div>
               </div>
               
               {/* Background Glow */}
               <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
            </motion.div>

            <div className="p-8 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200 flex flex-col justify-center items-center text-center opacity-60">
               <Trophy className="w-10 h-10 text-slate-300 mb-4" />
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-2">Próximo Sorteio</p>
               <h5 className="text-2xl font-black text-slate-300 leading-tight italic tracking-tighter uppercase">Aguardando Início</h5>
               <p className="text-4xl font-black text-slate-200 mt-3">R$ --.---,--</p>
            </div>
         </div>
      </div>
    </motion.div>
  );
};
