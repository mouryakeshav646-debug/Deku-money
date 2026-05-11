import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gem, Bomb, Wallet, Info, AlertCircle, CheckCircle2, X, Plus, Minus, Trophy, Sparkles, TrendingUp } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useSound } from '../lib/soundSystem';

interface MinesGameUIProps {
  onBalanceUpdate: (newBalance: number, updatedUser?: any) => void;
  currentUserBalance: number;
  onUnauthorized?: () => void;
}

interface TileState {
  isRevealed: boolean;
  isMine: boolean;
}

const MOCK_CASHOUTS = [
  { user: 'Rahul88', amount: 450, multiplier: 3.5 },
  { user: 'Sanjay_X', amount: 1200, multiplier: 12.4 },
  { user: 'Priya72', amount: 320, multiplier: 2.1 },
  { user: 'Amit_99', amount: 850, multiplier: 5.8 },
  { user: 'Vikram_G', amount: 2100, multiplier: 1.5 },
];

export default function MinesGameUI({ onBalanceUpdate, currentUserBalance, onUnauthorized }: MinesGameUIProps) {
  const { playSound } = useSound();
  const [betAmount, setBetAmount] = useState(100);
  const [mineCount, setMineCount] = useState(3);
  const [isPlaying, setIsPlaying] = useState(false);
  const [tiles, setTiles] = useState<TileState[]>(Array(25).fill({ isRevealed: false, isMine: false }));
  const [multiplier, setMultiplier] = useState(1.0);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState<any[]>([]);
  const [recentCashouts, setRecentCashouts] = useState(MOCK_CASHOUTS);

  const addToast = (message: string, type: 'error' | 'success' = 'error') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  // Fake live cashouts feed
  useEffect(() => {
    const interval = setInterval(() => {
      const newUser = `User${Math.floor(Math.random() * 9000)}`;
      const newAmt = Math.floor(Math.random() * 2000) + 100;
      const newMult = Number((1 + Math.random() * 10).toFixed(2));
      setRecentCashouts(prev => [{ user: newUser, amount: newAmt, multiplier: newMult }, ...prev].slice(0, 5));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const startGame = async () => {
    if (currentUserBalance < betAmount) {
      addToast('Insufficient Balance!', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch('/api/mines/start', {
        method: 'POST',
        body: JSON.stringify({ bet: betAmount, mineCount })
      });
      const data = await res.json();
      
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      
      if (!res.ok) throw new Error(data.error);

      onBalanceUpdate(data.balance);
      setIsPlaying(true);
      setTiles(Array(25).fill({ isRevealed: false, isMine: false }));
      setMultiplier(1.0);
      playSound('click');
      addToast('Bet Placed!', 'success');
    } catch (err: any) {
      addToast(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTileClick = async (index: number) => {
    if (!isPlaying || tiles[index].isRevealed || loading) return;

    setLoading(true);
    try {
      const res = await apiFetch('/api/mines/pick', {
        method: 'POST',
        body: JSON.stringify({ index })
      });
      const data = await res.json();

      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }

      if (data.isMine) {
        playSound('error');
        setIsPlaying(false);
        const newTiles = [...tiles];
        data.allMines.forEach((mIndex: number) => {
          newTiles[mIndex] = { isRevealed: true, isMine: true };
        });
        setTiles(newTiles);
        addToast('BOMB! Game Over', 'error');
      } else {
        playSound('success');
        const newTiles = [...tiles];
        newTiles[index] = { isRevealed: true, isMine: false };
        setTiles(newTiles);
        setMultiplier(data.multiplier);
      }
    } catch (err: any) {
      addToast(err.message);
    } finally {
      setLoading(false);
    }
  };

  const cashout = async () => {
    if (!isPlaying || tiles.filter(t => t.isRevealed).length === 0) return;

    setLoading(true);
    try {
      const res = await apiFetch('/api/mines/cashout', { method: 'POST' });
      const data = await res.json();

      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }

      if (!res.ok) throw new Error(data.error);

      playSound('game_win');
      onBalanceUpdate(data.balance);
      setIsPlaying(false);
      addToast(`CASHOUT! Won ₹${data.win}`, 'success');
    } catch (err: any) {
      addToast(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-bg relative overflow-hidden">
      {/* Toast Overlay */}
      <div className="absolute top-4 inset-x-4 z-50 flex flex-col items-center gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`px-4 py-3 rounded-2xl border shadow-2xl backdrop-blur-xl flex items-center gap-3 pointer-events-auto ${
                t.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-neon-green/10 border-neon-green/20 text-neon-green'
              }`}
            >
              {t.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              <span className="text-[10px] font-black uppercase tracking-widest">{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="flex-1 p-6 md:p-8 flex flex-col lg:flex-row gap-8 overflow-y-auto scrollbar-hide">
        {/* Betting Panel */}
        <div className="w-full lg:w-80 space-y-6">
          <div className="bg-surface/30 border border-white/5 p-6 rounded-[2rem] space-y-6 backdrop-blur-xl">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-muted uppercase tracking-[0.3em]">Bet Amount</label>
              <div className="relative group">
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(Number(e.target.value))}
                  disabled={isPlaying}
                  className="w-full bg-bg border border-white/5 p-4 rounded-xl text-white font-black group-hover:border-gold/30 transition-all focus:outline-none focus:ring-2 focus:ring-gold/20"
                />
                <Wallet className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-gold transition-colors" size={20} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setBetAmount(Math.max(10, betAmount / 2))} disabled={isPlaying} className="py-2 bg-white/5 rounded-lg text-[10px] font-black uppercase hover:bg-white/10 transition-all">1/2</button>
                <button onClick={() => setBetAmount(betAmount * 2)} disabled={isPlaying} className="py-2 bg-white/5 rounded-lg text-[10px] font-black uppercase hover:bg-white/10 transition-all">2x</button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-black text-muted uppercase tracking-[0.3em]">Mines</label>
                <span className="text-sm font-black text-gold">{mineCount}</span>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setMineCount(Math.max(1, mineCount - 1))} 
                  disabled={isPlaying}
                  className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center hover:bg-white/10"
                >
                  <Minus size={16} />
                </button>
                <input 
                  type="range" 
                  min="1" 
                  max="24" 
                  value={mineCount} 
                  onChange={(e) => setMineCount(Number(e.target.value))}
                  disabled={isPlaying}
                  className="flex-1 accent-gold"
                />
                <button 
                  onClick={() => setMineCount(Math.min(24, mineCount + 1))} 
                  disabled={isPlaying}
                  className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center hover:bg-white/10"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {!isPlaying ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={startGame}
                disabled={loading}
                className="w-full py-4 bg-gold text-black rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-gold/20 flex items-center justify-center gap-2"
              >
                {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : 'Bet'}
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={cashout}
                disabled={loading || tiles.filter(t => t.isRevealed).length === 0}
                className="w-full py-4 bg-neon-green text-black rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-neon-green/20 disabled:opacity-50 flex flex-col items-center leading-none"
              >
                <span className="text-xs mb-1">Cashout</span>
                <span className="text-xl">₹{(betAmount * multiplier).toFixed(2)}</span>
              </motion.button>
            )}
          </div>

          <div className="bg-surface/30 border border-white/5 p-6 rounded-[2rem] space-y-4 backdrop-blur-xl">
            <h3 className="text-[10px] font-black text-muted uppercase tracking-[0.3em] flex items-center gap-2">
              <TrendingUp size={12} /> Live Feed
            </h3>
            <div className="space-y-3">
              {recentCashouts.map((c, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-gold/10 rounded-lg flex items-center justify-center text-[10px] font-black text-gold">U</div>
                    <span className="text-[10px] font-bold text-white/60">{c.user}</span>
                  </div>
                  <div className="text-right leading-none">
                    <div className="text-[10px] font-black text-neon-green">₹{c.amount}</div>
                    <div className="text-[8px] font-bold text-white/20">{c.multiplier}x</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Game Grid */}
        <div className="flex-1 flex flex-col items-center justify-center gap-8">
          <div className="relative">
            <div className="grid grid-cols-5 gap-3 p-4 bg-surface/30 border border-white/10 rounded-[2.5rem] shadow-2xl backdrop-blur-2xl">
              {tiles.map((tile, i) => (
                <motion.button
                  key={i}
                  whileHover={!tile.isRevealed && isPlaying ? { scale: 1.05, y: -2 } : {}}
                  whileTap={!tile.isRevealed && isPlaying ? { scale: 0.95 } : {}}
                  onClick={() => handleTileClick(i)}
                  className={`w-12 h-12 md:w-16 md:h-16 rounded-[1rem] flex items-center justify-center transition-all duration-300 relative group overflow-hidden ${
                    tile.isRevealed 
                      ? tile.isMine 
                        ? 'bg-red-500/20 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]' 
                        : 'bg-neon-green/20 border-neon-green shadow-[0_0_20px_rgba(0,255,204,0.3)]'
                      : 'bg-white/5 border border-white/10 hover:border-gold/50'
                  } border-[3px]`}
                >
                  <AnimatePresence mode="wait">
                    {tile.isRevealed ? (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className={tile.isMine ? 'text-red-500' : 'text-neon-green'}
                      >
                        {tile.isMine ? <Bomb size={28} /> : <Gem size={28} className="drop-shadow-[0_0_8px_rgba(0,255,204,0.8)]" />}
                      </motion.div>
                    ) : (
                      <div className="w-2 h-2 bg-white/20 rounded-full group-hover:bg-gold transition-colors" />
                    )}
                  </AnimatePresence>
                  
                  {/* Glass highlight */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
                </motion.button>
              ))}
            </div>
             
             {/* Stats Overlay */}
             <div className="mt-8 flex items-center justify-center gap-12">
               <div className="text-center">
                 <div className="text-[10px] font-black text-muted uppercase tracking-[0.3em] mb-1">Multiplier</div>
                 <div className="text-4xl font-black text-gold flex items-baseline gap-1">
                   {multiplier}
                   <span className="text-sm">x</span>
                 </div>
               </div>
               <div className="text-center">
                 <div className="text-[10px] font-black text-muted uppercase tracking-[0.3em] mb-1">Profit</div>
                 <div className="text-4xl font-black text-neon-green flex items-baseline gap-1 leading-none">
                   ₹{(betAmount * multiplier - betAmount).toFixed(2)}
                 </div>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
