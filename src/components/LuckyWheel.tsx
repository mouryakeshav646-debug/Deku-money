import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Gift, Trophy, Star, Zap, Coins } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useSound } from '../lib/soundSystem';

interface LuckyWheelProps {
  onWin: (amount: number, newUser: any) => void;
  user: any;
}

const REWARDS = [
  { amount: 1, color: '#FFD700', label: '₹1' },
  { amount: 2, color: '#C0C0C0', label: '₹2' },
  { amount: 5, color: '#CD7F32', label: '₹5' },
  { amount: 1, color: '#FFD700', label: '₹1' },
  { amount: 10, color: '#FF1493', label: '₹10' },
  { amount: 1, color: '#FFD700', label: '₹1' },
  { amount: 2, color: '#C0C0C0', label: '₹2' },
  { amount: 5, color: '#CD7F32', label: '₹5' },
];

export default function LuckyWheel({ onWin, user }: LuckyWheelProps) {
  const { playSound } = useSound();
  const [isOpen, setIsOpen] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canSpin = () => {
    if (!user.lastSpin) return true;
    const now = Date.now();
    const last = new Date(user.lastSpin).getTime();
    return now - last >= 24 * 60 * 60 * 1000;
  };

  const handleSpin = async () => {
    if (isSpinning || !canSpin()) return;
    setIsSpinning(true);
    playSound('click');

    try {
      const res = await apiFetch('/api/daily-spin', { method: 'POST' });
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error);
        setIsSpinning(false);
        return;
      }

      // Find index of reward to land on
      const rewardIndex = REWARDS.findIndex(r => r.amount === data.winAmount);
      const sectorAngle = 360 / REWARDS.length;
      
      // Calculate rotation to stop at rewardIndex
      // 360 * 5 for extra spins + sector offset
      const extraSpins = 5;
      const targetRotation = (360 * extraSpins) + (360 - (rewardIndex * sectorAngle)) - (sectorAngle / 2);
      
      setRotation(targetRotation);
      
      setTimeout(() => {
        setIsSpinning(false);
        setResult(data.winAmount);
        playSound('success');
        onWin(data.winAmount, data.user);
      }, 5000);

    } catch (err) {
      setError('Something went wrong. Try again later.');
      setIsSpinning(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed left-4 bottom-24 z-[140] w-14 h-14 bg-gold rounded-2xl flex items-center justify-center shadow-xl shadow-gold/20 hover:scale-110 active:scale-95 transition-all group border-2 border-white/20"
      >
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-neon-green"></span>
        </span>
        <Zap className="text-black group-hover:rotate-12 transition-transform" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSpinning && setIsOpen(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />

            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-card border border-white/10 rounded-[2.5rem] p-8 shadow-2xl overflow-hidden text-center"
            >
              {!result ? (
                <>
                  <div className="mb-6">
                    <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Daily Deku Wheel</h3>
                    <p className="text-[10px] font-bold text-muted uppercase tracking-widest mt-1">Free Spin Every 24 Hours</p>
                  </div>

                  <div className="relative w-64 h-64 mx-auto mb-8 flex items-center justify-center">
                    {/* Wheel Notch */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
                      <div className="w-4 h-6 bg-white rounded-b-full shadow-lg" />
                    </div>

                    <motion.div 
                      animate={{ rotate: rotation }}
                      transition={{ duration: 5, ease: [0.45, 0.05, 0.55, 0.95] }}
                      className="w-full h-full rounded-full border-4 border-white/10 overflow-hidden relative"
                      style={{ transformOrigin: 'center center' }}
                    >
                      {REWARDS.map((reward, i) => (
                        <div 
                          key={i}
                          className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full"
                          style={{ 
                            transform: `rotate(${i * (360 / REWARDS.length)}deg)`, 
                            clipPath: 'polygon(50% 50%, 0% 0%, 100% 0%)',
                            backgroundColor: reward.color,
                            opacity: 0.8
                          }}
                        >
                          <span className="absolute top-8 left-1/2 -translate-x-1/2 font-black text-black text-lg rotate-180" style={{ writingMode: 'vertical-rl' }}>
                            {reward.label}
                          </span>
                        </div>
                      ))}
                    </motion.div>

                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 bg-white rounded-full shadow-2xl flex items-center justify-center z-10">
                        <Star className="text-black fill-black" size={20} />
                      </div>
                    </div>
                  </div>

                  {error ? (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl mb-6">
                      <p className="text-xs font-bold text-red-500 uppercase tracking-widest leading-relaxed">
                        {error}
                      </p>
                    </div>
                  ) : (
                    <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-6">
                      Possible Wins: ₹1, ₹2, ₹5, ₹10
                    </p>
                  )}

                  <button 
                    onClick={handleSpin}
                    disabled={isSpinning || !canSpin()}
                    className={`w-full py-4 rounded-2xl font-black uppercase text-sm tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${
                      isSpinning || !canSpin() 
                        ? 'bg-white/5 text-muted' 
                        : 'bg-gold text-black shadow-xl shadow-gold/20 hover:scale-[1.02]'
                    }`}
                  >
                    {isSpinning ? 'SPINNING...' : canSpin() ? 'SPIN NOW FREE' : 'COOLDOWN ACTIVE'}
                  </button>
                </>
              ) : (
                <div className="py-12 flex flex-col items-center">
                  <div className="w-24 h-24 bg-neon-green/20 rounded-full flex items-center justify-center mb-6 relative">
                    <Trophy className="text-neon-green" size={48} />
                    <motion.div 
                      animate={{ scale: [1, 1.5, 1], opacity: [0, 0.5, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute inset-0 bg-neon-green/30 rounded-full"
                    />
                  </div>
                  <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">CONGRATS!</h2>
                  <p className="text-muted font-bold text-xs uppercase tracking-widest mb-8">You won ₹{result} Bonus Cash</p>
                  <button 
                    onClick={() => { playSound('click'); setIsOpen(false); setResult(null); setRotation(0); }}
                    className="px-12 py-4 bg-white text-black rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-white/10"
                  >
                    CLAIM & CONTINUE
                  </button>
                </div>
              )}

              <button 
                onClick={() => !isSpinning && setIsOpen(false)} 
                className="absolute top-6 right-6 p-2 text-muted hover:text-white transition-colors"
                disabled={isSpinning}
              >
                <X />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
