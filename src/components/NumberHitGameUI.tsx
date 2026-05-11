import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hash, Wallet, Trophy, Timer, CheckCircle2, AlertCircle, X, Info, ShieldCheck } from 'lucide-react';
import { socket } from '../lib/socket';
import { apiFetch } from '../lib/api';
import GameRulesModal from './GameRulesModal';
import ProvablyFairModal from './ProvablyFairModal';
import { useSound } from '../lib/soundSystem';

interface Toast {
  id: number;
  message: string;
  type: 'error' | 'success';
}

interface NumberHitProps {
  onBalanceUpdate: (newBalance: number, updatedUser?: any) => void;
  currentUserBalance: number;
  currentUserPhone: string;
  onUnauthorized?: () => void;
}

export default function NumberHitGameUI({ onBalanceUpdate, currentUserBalance, currentUserPhone, onUnauthorized }: NumberHitProps) {
  const { playSound } = useSound();
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [betAmount, setBetAmount] = useState(50);
  const [timeLeft, setTimeLeft] = useState(30);
  const [status, setStatus] = useState('betting');
  const [lastWin, setLastWin] = useState<number | null>(null);
  const [history, setHistory] = useState<{number: number, drawTime: string}[]>([]);
  const [myBets, setMyBets] = useState<{number: number, amount: number}[]>([]);
  const [showWin, setShowWin] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isFairOpen, setIsFairOpen] = useState(false);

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

  useEffect(() => {
    socket.on('init', (data) => {
      setTimeLeft(data.numberHit.timeLeft);
      setStatus(data.numberHit.status);
      setLastWin(data.numberHit.lastWinningNumber);
      if (data.numberHit.history) setHistory(data.numberHit.history);
    });

    socket.on('game_tick', (data) => {
      setTimeLeft(data.numberHit.timeLeft);
      setStatus(data.numberHit.status);
      if (data.numberHit.history) setHistory(data.numberHit.history);
      if (data.numberHit.timeLeft <= 10 && data.numberHit.status === 'betting') {
        playSound('tick');
      }
    });

    socket.on('number_hit:drawing', () => {
      setStatus('drawing');
      addToast('Drawing in progress...', 'success');
    });

    socket.on('number_hit:result', (data) => {
      setLastWin(data.winner);
      if (data.history) setHistory(data.history);
      setStatus('result');
      
      // Check if user won
      const winningBet = myBets.find(b => b.number === data.winner);
      if (winningBet) {
        playSound('success');
        const winAmt = winningBet.amount * 92;
        setShowWin(true);
        addToast(`JACKPOT! YOU WON ₹${winAmt}`, 'success');
        
        // Refresh balance after win (server should have credited it)
        setTimeout(async () => {
          const res = await apiFetch('/api/auth/me');
          if (res.ok) {
            const d = await res.json();
            onBalanceUpdate(d.user.balance, d.user);
          } else if (res.status === 401 && onUnauthorized) {
            onUnauthorized();
          }
        }, 1000);

        setTimeout(() => setShowWin(false), 4000);
      }
    });

    socket.on('number_hit:new_round', () => {
      setStatus('betting');
      setMyBets([]);
      setShowWin(false);
    });

    return () => {
      socket.off('init');
      socket.off('game_tick');
      socket.off('number_hit:result');
      socket.off('number_hit:new_round');
    };
  }, [myBets]);

  const placeBet = async () => {
    playSound('click');
    if (selectedNumber === null || status !== 'betting') return;
    
    if (currentUserBalance < betAmount) {
      addToast('Insufficient Balance!', 'error');
      return;
    }

    try {
      const res = await apiFetch('/api/wallet/bet', {
        method: 'POST',
        body: JSON.stringify({ amount: betAmount })
      });
      const data = await res.json();
      
      if (res.status === 401) {
        if (onUnauthorized) onUnauthorized();
        addToast('Session expired. Please login again.', 'error');
        return;
      }

      if (!res.ok) throw new Error(data.error || 'Bet rejected');

      onBalanceUpdate(data.balance, data.user);
      addToast('Bet Placed!', 'success');

      socket.emit('number_hit:bet', {
        number: selectedNumber,
        amount: betAmount,
        phone: currentUserPhone
      });

      setMyBets(prev => [...prev, { number: selectedNumber, amount: betAmount }]);
      setSelectedNumber(null);
      addToast(`Bet placed on #${selectedNumber}`, 'success');
    } catch (err: any) {
      addToast(err.message, 'error');
    }
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full overflow-hidden relative">
      {/* Drawing Overlay */}
      <AnimatePresence>
        {status === 'drawing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[500] bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              className="w-24 h-24 border-4 border-gold border-t-transparent rounded-full mb-8 shadow-[0_0_50px_rgba(255,215,0,0.3)]"
            />
            <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white mb-2">Drawing Winner</h2>
            <p className="text-gold font-bold uppercase tracking-[0.2em] animate-pulse">Scanning pool for lowest bet amount...</p>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Toast Overlay */}
      <div className="absolute top-4 inset-x-4 z-[1000] flex flex-col items-center gap-2 pointer-events-none">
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
                : 'bg-neon-green/10 border-neon-green/20 text-neon-green'
              }`}
            >
              {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              <span className="text-[10px] font-black uppercase tracking-widest leading-none">{toast.message}</span>
              <button onClick={() => removeToast(toast.id)} className="ml-2 p-1 hover:bg-white/5 rounded-full transition-colors">
                <X size={12} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header Info */}
      <div className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 bg-white/[0.02] border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center border border-gold/20">
            <Timer className="text-gold" size={24} />
          </div>
          <div>
            <span className="text-[10px] font-black text-muted uppercase tracking-[0.3em]">Draw Countdown</span>
            <div className="text-3xl font-black text-white tabular-nums tracking-tighter">
              {formatTime(timeLeft)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="text-center hidden sm:block">
            <span className="text-[10px] font-black text-muted uppercase tracking-[0.3em]">Last Win</span>
            <div className="text-2xl font-black text-gold">
              #{lastWin || '--'}
            </div>
          </div>
          <div className="text-center">
            <span className="text-[10px] font-black text-muted uppercase tracking-[0.3em]">Payout</span>
            <div className="text-2xl font-black text-neon-green">92.00x</div>
          </div>
          <button 
            onClick={() => setIsFairOpen(true)}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 text-muted hover:text-gold"
            title="Provably Fair"
          >
            <ShieldCheck size={20} />
          </button>
          <button 
            onClick={() => setIsRulesOpen(true)}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 text-muted hover:text-gold"
          >
            <Info size={20} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto scrollbar-hide flex flex-col lg:flex-row">
        {/* Grid Area */}
        <div className="flex-1 p-6 md:p-8">
           <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {Array.from({ length: 99 }, (_, i) => i + 1).map((num) => {
              const hasBet = myBets.some(b => b.number === num);
              const isWinner = status === 'result' && lastWin === num;
              
              return (
                <motion.button
                  key={num}
                  whileHover={status === 'betting' ? { scale: 1.1, y: -2 } : {}}
                  whileTap={status === 'betting' ? { scale: 0.95 } : {}}
                  onClick={() => { playSound('click'); status === 'betting' && setSelectedNumber(num); }}
                  className={`aspect-square rounded-xl flex items-center justify-center text-sm font-black transition-all ${
                    isWinner 
                      ? 'bg-neon-green text-black shadow-[0_0_20px_rgba(0,255,204,0.5)] ring-2 ring-white animate-bounce' 
                      : selectedNumber === num 
                      ? 'bg-gold text-black shadow-lg shadow-gold/20'
                      : hasBet
                      ? 'bg-white/10 text-gold border border-gold/30'
                      : 'bg-surface/30 text-white/40 hover:text-white border border-white/5 hover:border-gold/20'
                  } ${status !== 'betting' && !isWinner ? 'opacity-30' : ''}`}
                  disabled={status !== 'betting'}
                >
                  {num}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* History Area */}
        <div className="w-full lg:w-80 p-6 md:p-8 bg-black/20 border-l border-white/5 overflow-y-auto">
           <div className="flex items-center gap-3 mb-6">
             <Trophy className="text-gold" size={20} />
             <h3 className="text-sm font-black uppercase tracking-widest text-white">Draw History</h3>
           </div>
           
           <div className="space-y-4">
             {history.length > 0 ? history.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 group hover:border-gold/30 transition-all">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-muted uppercase tracking-widest mb-1">
                      {new Date(item.drawTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                    <span className="text-[9px] font-bold text-white/40">10:00 PM DRAW</span>
                  </div>
                  <div className="w-12 h-12 bg-gold/10 rounded-xl flex items-center justify-center border border-gold/20 group-hover:scale-110 transition-transform">
                    <span className="text-xl font-black text-gold">#{item.number}</span>
                  </div>
                </div>
             )) : (
               <div className="text-center py-12">
                 <Hash size={32} className="mx-auto text-white/10 mb-2" />
                 <p className="text-[10px] font-black text-muted uppercase tracking-widest">No draws yet</p>
               </div>
             )}
           </div>
        </div>
      </div>

      {/* Betting Controls */}
      <div className="p-6 md:p-8 bg-surface/50 border-t border-white/5 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1 w-full space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-muted uppercase tracking-[0.3em]">Bet Selection</span>
              <span className="text-xs font-bold text-gold">#{selectedNumber || 'None'}</span>
            </div>
            <div className="flex gap-2">
              {[10, 50, 100, 500, 1000].map(amt => (
                <button
                  key={amt}
                  onClick={() => { playSound('click'); setBetAmount(amt); }}
                  className={`flex-1 py-3 rounded-xl text-xs font-black transition-all border ${
                    betAmount === amt ? 'bg-gold/20 border-gold text-gold' : 'bg-bg border-white/5 text-muted hover:text-white'
                  }`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={placeBet}
            disabled={status !== 'betting' || selectedNumber === null}
            className={`h-16 px-12 rounded-2xl font-black text-lg uppercase tracking-widest transition-all w-full md:w-auto shadow-2xl ${
              status === 'betting' && selectedNumber !== null
                ? 'bg-gold text-black shadow-gold/20'
                : 'bg-white/5 text-muted cursor-not-allowed border border-white/10'
            }`}
          >
            {status === 'betting' ? 'Place Bet' : 'Waiting...'}
          </motion.button>
        </div>
      </div>

      {/* Win Notification */}
      <AnimatePresence>
        {showWin && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 50 }}
            className="fixed inset-0 z-[600] flex items-center justify-center pointer-events-none"
          >
            <div className="bg-neon-green text-black px-12 py-10 rounded-[3rem] shadow-[0_0_100px_rgba(0,255,204,0.5)] flex flex-col items-center text-center">
              <CheckCircle2 size={64} className="mb-4 animate-bounce" />
              <h2 className="text-5xl font-black italic tracking-tighter mb-2">JACKPOT HIT!</h2>
              <p className="text-xl font-bold uppercase tracking-widest opacity-80">You won 92x Your Bet</p>
              <div className="mt-4 text-4xl font-black">₹{(myBets.find(b => b.number === lastWin)?.amount || 0) * 92}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <GameRulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} gameId="number-hit" />
      <ProvablyFairModal isOpen={isFairOpen} onClose={() => setIsFairOpen(false)} />
    </div>
  );
}
