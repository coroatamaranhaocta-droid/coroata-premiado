import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CreditCard, QrCode, CheckCircle2, ArrowLeft, Loader2 } from 'lucide-react';
import { UserData } from '../types';

interface PaymentScreenProps {
  userData: Partial<UserData>;
  onBack: () => void;
  onComplete: (method: string) => void;
}

const PAYMENT_METHODS = [
  { id: 'pix', label: 'PIX (Instantâneo)', icon: QrCode, color: '#32bcad' },
  { id: 'card', label: 'Cartão de Crédito', icon: CreditCard, color: '#f80759' },
];

export const PaymentScreen: React.FC<PaymentScreenProps> = ({ userData, onBack, onComplete }) => {
  const [selectedMethod, setSelectedMethod] = useState<string>('pix');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const handlePayment = () => {
    setIsProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      setIsDone(true);
      setTimeout(() => {
        onComplete(selectedMethod);
      }, 1500);
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="w-full max-w-sm flex flex-col items-center gap-8 py-10 bg-white border border-slate-200 p-8 rounded-3xl sbt-shadow relative overflow-hidden"
    >
       <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-600 via-red-500 to-yellow-400" />
       
      <div className="w-full flex items-center justify-between">
        <button onClick={onBack} className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="text-center flex-1 pr-10">
          <h1 className="text-xl font-black text-slate-800 uppercase tracking-tighter font-display">
            Checkout
          </h1>
          <p className="text-blue-600 text-[10px] uppercase font-bold tracking-widest">
            Crédito: R$ {userData.betAmount?.toFixed(2)}
          </p>
        </div>
      </div>

      {!isDone ? (
        <div className="w-full space-y-6">
          <div className="space-y-3">
            {PAYMENT_METHODS.map((method) => (
              <button
                key={method.id}
                onClick={() => setSelectedMethod(method.id)}
                className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl border-2 transition-all
                           ${selectedMethod === method.id 
                             ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-sm' 
                             : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'}`}
              >
                <div className={`p-3 rounded-xl ${selectedMethod === method.id ? 'bg-white shadow-sm' : 'bg-white border border-slate-100'}`} 
                     style={{ color: method.color }}>
                   <method.icon className="w-6 h-6" />
                </div>
                <span className="font-black uppercase tracking-tight text-xs">{method.label}</span>
                {selectedMethod === method.id && (
                  <CheckCircle2 className="w-5 h-5 ml-auto text-blue-600" />
                )}
              </button>
            ))}
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
            <div className="flex justify-between text-slate-500 font-bold text-[10px] uppercase tracking-widest">
              <span>Subtotal:</span>
              <span>R$ {userData.betAmount?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-800 font-black text-xl border-t border-slate-200 pt-3">
              <span>Total:</span>
              <span className="text-red-600">R$ {userData.betAmount?.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={isProcessing}
            className="w-full sbt-button-red py-5 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] shadow-xl border-b-4 border-red-800"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>VALIDANDO...</span>
              </>
            ) : (
              <span>CONFIRMAR COMPRA</span>
            )}
          </button>
        </div>
      ) : (
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center gap-4 py-10"
        >
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center border-4 border-green-500 shadow-lg">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter font-display text-center">Pagamento Aprovado!</h2>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest text-center">Preparando sua Roleta...</p>
        </motion.div>
      )}
    </motion.div>
  );
};
