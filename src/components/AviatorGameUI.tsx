import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, Plus, Minus, History, Settings2, Info, AlertCircle, CheckCircle2, X, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../lib/api';
import GameRulesModal from './GameRulesModal';
import ProvablyFairModal from './ProvablyFairModal';
import { useSound } from '../lib/soundSystem';
import { useAviatorStore } from '../store/useAviatorStore';

interface Toast {
  id: number;
  message: string;
  type: 'error' | 'success';
}

interface BetPanelProps {
  id: 1 | 2;
  multiplier: number;
  isPlaying: boolean;
  isCrashed: boolean;
  onBet: (amount: number, autoCashout?: number) => void;
  onCashout: () => void;
  onCancel: () => void;
  panel: { active: boolean; initialAmount: number; win: number | null; autoAt: number | undefined };
  balance: number;
  playSound: (name: any) => void;
}

const BetPanel = ({ id, multiplier, isPlaying, isCrashed, onBet, onCashout, onCancel, panel, balance, playSound }: BetPanelProps) => {
  const [amount, setAmount] = useState(10);
  const [autoCashout, setAutoCashout] = useState<string>('');
  const [isAutoEnabled, setIsAutoEnabled] = useState(false);

  const profit = (amount * multiplier).toFixed(2);

  const handleBetClick = () => {
    if (panel.active && !isPlaying) {
      onCancel();
    } else {
      onBet(amount, isAutoEnabled ? parseFloat(autoCashout) : undefined);
    }
  };

  return (
    <div className="flex-1 bg-white/5 backdrop-blur-md p-2 md:p-3 rounded-2xl border border-white/10 flex flex-col gap-2 min-w-[140px] shadow-2xl">
      <div className="flex items-center gap-1.5">
        <div className="flex-1 bg-black/40 backdrop-blur-sm rounded-lg flex items-center p-0.5 border border-white/5">
          <button 
            onClick={() => { playSound('click'); setAmount(Math.max(1, amount - 1)); }}
            className="p-1.5 hover:bg-white/10 rounded text-muted transition-colors"
          >
            <Minus size={12} />
          </button>
          <input 
            type="number" 
            value={amount}
            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
            className="flex-1 bg-transparent text-center font-black text-sm outline-none w-full text-white"
          />
          <button 
            onClick={() => { playSound('click'); setAmount(amount + 1); }}
            className="p-1.5 hover:bg-white/10 rounded text-muted transition-colors"
          >
            <Plus size={12} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-1 shrink-0">
          {[100, 500].map(v => (
            <button 
              key={v}
              onClick={() => { playSound('click'); setAmount(v); }}
              className="text-[8px] font-black bg-white/10 px-2 py-1 rounded-md hover:bg-white/20 transition-all active:scale-95 border border-white/5"
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="h-12 relative">
        <AnimatePresence mode="wait">
          {!panel.active || isCrashed ? (
            <motion.button
              key="bet"
              onClick={handleBetClick}
              disabled={isPlaying && !isCrashed}
              className={`w-full h-full rounded-xl font-black text-xs uppercase tracking-[0.2em] transition-all border ${
                isPlaying && !isCrashed 
                ? 'bg-white/5 border-white/5 text-zinc-600 cursor-not-allowed opacity-50' 
                : 'bg-green-500 hover:bg-green-600 border-green-400 text-white shadow-[0_0_20px_rgba(34,197,94,0.3)]'
              }`}
              whileHover={!(isPlaying && !isCrashed) ? { scale: 1.02 } : {}}
              whileTap={!(isPlaying && !isCrashed) ? { scale: 0.98 } : {}}
            >
              BET
            </motion.button>
          ) : panel.win ? (
            <motion.div
              key="won"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full h-full bg-green-500/20 border border-green-500/50 rounded-xl flex flex-col items-center justify-center shadow-[0_0_30px_rgba(34,197,94,0.3)]"
            >
              <span className="text-[7px] font-black text-green-400 uppercase tracking-widest leading-none">CASHED OUT</span>
              <span className="text-sm font-black text-white">₹{panel.win.toFixed(2)}</span>
            </motion.div>
          ) : !isPlaying ? (
            <motion.button
              key="cancel"
              onClick={handleBetClick}
              className="w-full h-full bg-red-500 hover:bg-red-600 border border-red-400 text-white rounded-xl font-black text-xs uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(239,68,68,0.3)] flex flex-col items-center justify-center"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="text-white">CANCEL</span>
              <span className="text-[8px] opacity-60">₹{panel.initialAmount}</span>
            </motion.button>
          ) : (
            <motion.button
              key="cashout"
              onClick={() => { playSound('click'); onCashout(); }}
              animate={{ 
                scale: [1, 1.02, 1],
                backgroundColor: ['rgba(255, 113, 0, 1)', 'rgba(255, 140, 0, 1)', 'rgba(255, 113, 0, 1)'],
                boxShadow: [
                  '0 0 20px rgba(255, 113, 0, 0.4)',
                  '0 0 35px rgba(255, 113, 0, 0.6)',
                  '0 0 20px rgba(255, 113, 0, 0.4)'
                ]
              }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-full h-full text-white rounded-xl flex flex-col items-center justify-center group border border-orange-400"
            >
              <span className="text-[7px] font-black opacity-90 uppercase tracking-[0.3em] leading-none mb-1">CASHOUT</span>
              <span className="text-sm font-black leading-none drop-shadow-lg">₹{profit}</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-white/10 mt-auto">
        <div className="flex items-center gap-1.5">
          <input 
            type="checkbox" 
            id={`auto-${id}`}
            checked={isAutoEnabled}
            onChange={(e) => setIsAutoEnabled(e.target.checked)}
            className="w-3 h-3 rounded border-white/20 bg-black/40 accent-[#ff7100]" 
          />
          <label htmlFor={`auto-${id}`} className="text-[8px] font-black text-muted uppercase tracking-widest">Auto</label>
        </div>
        <input 
          type="number" 
          placeholder="2.00x"
          value={autoCashout}
          onChange={(e) => setAutoCashout(e.target.value)}
          className="w-10 bg-black/40 border border-white/10 rounded text-center text-[8px] font-black py-0.5 outline-none focus:border-orange-500/50 text-white"
        />
      </div>
    </div>
  );
};

interface AviatorGameUIProps {
  onBalanceUpdate: (newBalance: number, updatedUser?: any) => void;
  currentUserBalance: number;
  onUnauthorized?: () => void;
}

export default function AviatorGameUI({ onBalanceUpdate, currentUserBalance, onUnauthorized }: AviatorGameUIProps) {
  const { playSound, isMuted } = useSound();
  const {
    multiplier, setMultiplier,
    isPlaying, isCrashed, setGameState,
    history, addToHistory,
    countdown, setCountdown,
    panel1, panel2,
    setPanelBet, setPanelWin, cancelPanelBet, resetPanels, startNewRound
  } = useAviatorStore();

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isFairOpen, setIsFairOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const startTimeRef = useRef(0);
  const crashPointRef = useRef(1.0);
  const particles = useRef<any[]>([]);
  const engineAudioRef = useRef<HTMLAudioElement | null>(null);
  const speedRef = useRef(0.06);
  const multiplierRef = useRef(1.0);

  useEffect(() => {
    engineAudioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/123/123-preview.mp3');
    engineAudioRef.current.loop = true;
    return () => {
      engineAudioRef.current?.pause();
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  useEffect(() => {
    multiplierRef.current = multiplier;
  }, [multiplier]);

  useEffect(() => {
    if (isMuted) {
      engineAudioRef.current?.pause();
    } else if (isPlaying && !isCrashed) {
      engineAudioRef.current?.play().catch(() => {});
    }
  }, [isMuted, isPlaying, isCrashed]);

  const addToast = (message: string, type: 'error' | 'success' = 'error') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const startRound = () => {
    const timeToTwo = 1 + Math.random() * 3;
    speedRef.current = Math.log(2) / (timeToTwo * 1000); 

    crashPointRef.current = 1 + Math.pow(Math.random(), 2) * 20; 
    startTimeRef.current = performance.now();
    startNewRound();
    if (!isMuted) engineAudioRef.current?.play().catch(() => {});

    const tick = (time: number) => {
      const elapsed = time - startTimeRef.current;
      const currentMultiplier = Math.max(1, Math.exp(speedRef.current * elapsed));

      if (currentMultiplier >= crashPointRef.current) {
        handleCrash(currentMultiplier);
        return;
      }

      const m = Math.floor(currentMultiplier * 100) / 100;
      setMultiplier(m);
      multiplierRef.current = m;
      requestRef.current = requestAnimationFrame(tick);
    };

    requestRef.current = requestAnimationFrame(tick);
  };

  const handleCrash = (final: number) => {
    const m = Math.floor(final * 100) / 100;
    setMultiplier(m);
    multiplierRef.current = m;
    setGameState(false, true);
    addToHistory(m);
    setCountdown(5);
    engineAudioRef.current?.pause();
    if (engineAudioRef.current) engineAudioRef.current.currentTime = 0;
    playSound('crash');
  };

  const handleBet = async (panel: 1 | 2, amount: number, autoCashout?: number) => {
    try {
      const res = await apiFetch('/api/wallet/bet', {
        method: 'POST',
        body: JSON.stringify({ amount })
      });
      const data = await res.json();

      if (res.status === 401) {
        onUnauthorized?.();
        addToast('Session expired. Please login again.', 'error');
        return;
      }

      if (!res.ok) throw new Error(data.error || 'Bet rejected. Please try again.');

      onBalanceUpdate(data.balance, data.user);
      addToast('Bet Placed!', 'success');
      setPanelBet(panel, amount, autoCashout);
    } catch (err: any) {
      addToast(err.message, 'error');
    }
  };

  const handleCancel = async (panel: 1 | 2) => {
    const currentPanel = panel === 1 ? panel1 : panel2;
    if (!currentPanel.active || isPlaying) return;

    try {
      const res = await apiFetch('/api/wallet/refund', {
        method: 'POST',
        body: JSON.stringify({ amount: currentPanel.initialAmount })
      });
      const data = await res.json();

      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }

      if (res.ok) {
        onBalanceUpdate(data.balance, data.user);
        cancelPanelBet(panel);
        addToast('Bet Canceled', 'success');
        playSound('click');
      }
    } catch (err: any) {
      addToast('Failed to cancel bet');
    }
  };

  const handleCashout = async (panel: 1 | 2) => {
    if (!isPlaying || isCrashed) return;
    
    const currentPanel = panel === 1 ? panel1 : panel2;
    if (!currentPanel.active || currentPanel.win) return;

    const finalWin = Math.floor(multiplier * currentPanel.initialAmount * 100) / 100;
    
    try {
      const res = await apiFetch('/api/wallet/win', {
        method: 'POST',
        body: JSON.stringify({ amount: finalWin })
      });
      const data = await res.json();

      if (res.status === 401) {
        onUnauthorized?.();
        addToast('Session expired. Please login again.', 'error');
        return;
      }

      if (!res.ok) throw new Error(data.error || 'Cashout failed. System busy.');

      onBalanceUpdate(data.balance, data.user);
      setPanelWin(panel, finalWin);
      addToast(`CASHED OUT ₹${finalWin.toFixed(2)}`, 'success');
      playSound('success');
    } catch (err: any) {
      addToast(err.message, 'error');
    }
  };

  // Canvas Animation Logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame: number;
    let gridOffset = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      if (isPlaying && !isCrashed) gridOffset = (gridOffset + 2 + multiplierRef.current) % 60;
      
      for (let x = -gridOffset; x < w; x += 60) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 60) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      if (isPlaying && !isCrashed) {
        const progress = Math.min(1, (multiplierRef.current - 1) / 10);
        const startX = 100;
        const startY = h - 100;
        const endX = startX + (w - 300) * progress;
        const endY = startY - (h - 300) * progress;

        ctx.shadowBlur = 20;
        ctx.shadowColor = '#d32f2f';
        ctx.strokeStyle = '#e91e63';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        const cpX = startX + (endX - startX) * 0.8;
        const cpY = startY;
        ctx.quadraticCurveTo(cpX, cpY, endX, endY);
        ctx.stroke();
        ctx.shadowBlur = 0;

        if (Math.random() > 0.3) {
          particles.current.push({
            x: endX,
            y: endY,
            size: Math.random() * 5 + 2,
            vx: -Math.random() * 2 - 1,
            vy: Math.random() * 2 - 1,
            life: 1,
            opacity: 0.8
          });
        }

        particles.current.forEach((p, index) => {
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.02;
          p.opacity -= 0.02;
          if (p.life <= 0) {
            particles.current.splice(index, 1);
            return;
          }
          ctx.fillStyle = `rgba(180, 180, 180, ${Math.max(0, p.opacity)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.save();
        ctx.translate(endX, endY);
        ctx.rotate(-Math.PI / 8); 
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(255, 0, 0, 0.5)';
        
        ctx.fillStyle = '#e53935';
        ctx.beginPath();
        ctx.moveTo(35, 0); ctx.lineTo(-15, -15); ctx.lineTo(-5, 0); ctx.lineTo(-15, 15); ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = '#b71c1c';
        ctx.beginPath();
        ctx.moveTo(10, 0); ctx.lineTo(-5, -25); ctx.lineTo(0, -25); ctx.lineTo(15, 0); ctx.closePath();
        ctx.fill();

        ctx.restore();
      }

      animFrame = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animFrame);
  }, [isPlaying, isCrashed]);

  useEffect(() => {
    if (isPlaying && !panel1.win && panel1.autoAt && multiplier >= panel1.autoAt) handleCashout(1);
    if (isPlaying && !panel2.win && panel2.autoAt && multiplier >= panel2.autoAt) handleCashout(2);
  }, [multiplier, isPlaying]);

  useEffect(() => {
    if (countdown > 0) {
      const t = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(t);
    } else if (countdown === 0 && !isPlaying && isCrashed) {
      resetPanels();
      startRound();
    }
  }, [countdown, isPlaying, isCrashed]);

  useEffect(() => {
    const t = setTimeout(startRound, 2000);
    return () => clearTimeout(t);
  }, []);

  const historyColors = (val: number) => {
    if (val < 1.2) return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    if (val < 2.0) return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
    if (val < 10.0) return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
    return 'bg-gold/20 text-gold border-gold/30';
  };

  return (
    <div className="h-full flex flex-col bg-[#121214] overflow-hidden">
      <div className="h-12 flex items-center justify-between px-4 bg-[#141518] border-b border-white/5">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide py-1">
          <History size={16} className="text-muted mr-2 shrink-0" />
          <AnimatePresence>
            {history.map((val, i) => (
              <motion.span 
                key={`${i}-${val}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`text-[11px] font-black px-3 py-1 rounded-full border shadow-sm shrink-0 ${historyColors(val)}`}
              >
                {val.toFixed(2)}x
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-4 text-muted shrink-0 ml-4">
          <ShieldCheck 
            size={16} 
            className="hover:text-gold cursor-pointer transition-colors" 
            onClick={() => setIsFairOpen(true)}
          />
          <Settings2 size={16} className="hover:text-white cursor-pointer" />
          <Info 
            size={16} 
            className="hover:text-white cursor-pointer" 
            onClick={() => setIsRulesOpen(true)}
          />
        </div>
      </div>

      <div className="h-[55vh] md:h-[60vh] shrink-0 relative bg-gradient-to-b from-[#121214] to-[#1b1c20] overflow-hidden flex items-center justify-center border-b border-white/5">
        <div className="absolute top-4 inset-x-4 z-50 flex flex-col items-center gap-2 pointer-events-none">
          <AnimatePresence>
            {toasts.map(toast => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-2xl backdrop-blur-xl ${
                  toast.type === 'error' 
                  ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                  : 'bg-green-500/10 border-green-500/20 text-green-400'
                }`}
              >
                {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                <span className="text-[10px] font-black uppercase tracking-widest leading-none">{toast.message}</span>
                <button 
                  onClick={() => removeToast(toast.id)}
                  className="ml-2 p-1 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={12} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <canvas 
          ref={canvasRef}
          width={1200}
          height={800}
          className="absolute inset-0 w-full h-full"
        />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(0,0,0,0.5)_100%)] pointer-events-none" />

        <div className="relative z-10 pointer-events-none text-center">
          <AnimatePresence mode="wait">
            {isCrashed ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-1"
              >
                <div className="text-red-500 font-black text-2xl italic tracking-[0.2em] uppercase blur-[0.3px]">FLEW AWAY!</div>
                <div className="text-white font-black text-6xl md:text-8xl tabular-nums drop-shadow-2xl">{multiplier.toFixed(2)}x</div>
              </motion.div>
            ) : (
              <motion.div
                animate={multiplier > 10 ? {
                  x: [0, -2, 2, -2, 2, 0],
                  transition: { repeat: Infinity, duration: 0.1 }
                } : {}}
                className={`text-7xl md:text-[8rem] font-black tabular-nums tracking-tighter text-white drop-shadow-[0_0_50px_rgba(255,255,255,0.15)]`}
              >
                {multiplier.toFixed(2)}<span className="text-3xl md:text-5xl">x</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!isPlaying && !isCrashed && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center space-y-4">
             <div className="w-12 h-12 border-4 border-gold/20 border-t-gold rounded-full animate-spin" />
             <div className="text-gold font-black uppercase tracking-[0.3em] text-[10px] animate-pulse">Waiting for Round... {countdown > 0 ? countdown : ''}</div>
          </div>
        )}
      </div>

      <div className="flex-1 bg-black p-3 md:p-4 grid grid-cols-2 gap-3 max-w-[800px] mx-auto w-full content-start">
        <BetPanel 
          id={1}
          multiplier={multiplier}
          isPlaying={isPlaying}
          isCrashed={isCrashed}
          balance={currentUserBalance}
          panel={panel1}
          onBet={(amt, auto) => handleBet(1, amt, auto)}
          onCashout={() => handleCashout(1)}
          onCancel={() => handleCancel(1)}
          playSound={playSound}
        />
        <BetPanel 
          id={2}
          multiplier={multiplier}
          isPlaying={isPlaying}
          isCrashed={isCrashed}
          balance={currentUserBalance}
          panel={panel2}
          onBet={(amt, auto) => handleBet(2, amt, auto)}
          onCashout={() => handleCashout(2)}
          onCancel={() => handleCancel(2)}
          playSound={playSound}
        />
      </div>
      <GameRulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} gameId="aviator" />
      <ProvablyFairModal isOpen={isFairOpen} onClose={() => setIsFairOpen(false)} />
    </div>
  );
}

