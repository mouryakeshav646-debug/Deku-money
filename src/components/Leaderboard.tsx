import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Medal, Crown, Star, TrendingUp, User, ArrowUpRight } from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  user: string;
  amount: number;
  change: 'up' | 'down' | 'same';
  level: number;
}

const MOCK_NAMES = ['Rahul', 'Sanjay', 'Amit', 'Deepak', 'Vikram', 'Anil', 'Sumit', 'Vijay', 'Karan', 'Arjun', 'Priya', 'Neha', 'Suresh', 'Anita', 'Rajesh'];

export default function Leaderboard() {
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [timeLeft, setTimeLeft] = useState('23:45:12');

  useEffect(() => {
    // Generate initial leaderboard
    const generateLeaders = () => {
      const top = MOCK_NAMES.slice(0, 10).map((name, i) => ({
        rank: i + 1,
        user: `${name}${Math.floor(10 + Math.random() * 89)}*`,
        amount: Math.floor(25000 / (i + 1)) + Math.floor(Math.random() * 1000),
        change: Math.random() > 0.5 ? 'up' : (Math.random() > 0.5 ? 'down' : 'same'),
        level: Math.floor(Math.random() * 50) + 10
      } as LeaderboardEntry));
      setLeaders(top);
    };

    generateLeaders();

    // Timer logic
    const timer = setInterval(() => {
      const now = new Date();
      const resetTime = new Date();
      resetTime.setHours(24, 0, 0, 0);
      const diff = resetTime.getTime() - now.getTime();
      const h = Math.floor(diff / (1000 * 60 * 60)).toString().padStart(2, '0');
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
      const s = Math.floor((diff % (1000 * 60)) / 1000).toString().padStart(2, '0');
      setTimeLeft(`${h}:${m}:${s}`);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1: return { icon: Crown, color: 'text-gold', bg: 'bg-gold/20', border: 'border-gold/50', label: 'Rank 1' };
      case 2: return { icon: Medal, color: 'text-gray-300', bg: 'bg-white/10', border: 'border-white/20', label: 'Rank 2' };
      case 3: return { icon: Medal, color: 'text-[#CD7F32]', bg: 'bg-[#CD7F32]/20', border: 'border-[#CD7F32]/50', label: 'Rank 3' };
      default: return { icon: User, color: 'text-muted', bg: 'bg-white/5', border: 'border-white/5', label: `Rank ${rank}` };
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Header Info */}
      <div className="bg-gradient-to-br from-gold/10 to-bg border border-gold/10 rounded-[2.5rem] p-8 relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <Trophy className="text-gold" size={20} />
            <span className="text-[10px] font-black text-gold uppercase tracking-[0.3em]">DAILY CHAMPIONSHIP</span>
          </div>
          <h1 className="text-4xl font-black italic tracking-tighter leading-none text-white">TOP WINNERS <br /><span className="text-gold">BOARD</span></h1>
          <div className="flex items-center gap-2 mt-4 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5 w-fit">
            <TrendingUp size={12} className="text-neon-green" />
            <p className="text-[9px] font-black text-white/50 uppercase tracking-widest">Resets in: <span className="text-white">{timeLeft}</span></p>
          </div>
        </div>
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <Trophy size={180} className="text-gold rotate-12" />
        </div>
      </div>

      {/* Top 3 Podium Cards */}
      <div className="grid grid-cols-3 gap-3 items-end pt-4">
        {[2, 1, 3].map((rank) => {
          const leader = leaders.find(l => l.rank === rank);
          if (!leader) return null;
          const style = getRankStyle(rank);
          const Icon = style.icon;

          return (
            <motion.div 
              key={rank}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: rank * 0.1 }}
              className={`relative rounded-3xl p-4 border ${style.border} ${rank === 1 ? 'h-48 bg-gold/5' : 'h-40 bg-white/5'} flex flex-col items-center justify-center text-center`}
            >
              <div className={`w-12 h-12 rounded-2xl ${style.bg} flex items-center justify-center mb-3 shadow-xl`}>
                <Icon className={style.color} size={24} />
              </div>
              <p className="text-[8px] font-black text-muted uppercase tracking-widest mb-1">{style.label}</p>
              <p className="text-xs font-black text-white truncate w-full mb-1">@{leader.user}</p>
              <p className={`text-sm font-black ${rank === 1 ? 'text-gold' : 'text-white'}`}>₹{leader.amount.toLocaleString()}</p>
              
              {rank === 1 && (
                <div className="absolute -top-3 -right-2 bg-neon-green text-black px-2 py-0.5 rounded-lg text-[8px] font-black uppercase rotate-12">
                  King
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Main List */}
      <div className="space-y-3">
        {leaders.slice(3).map((leader) => {
          const style = getRankStyle(leader.rank);
          return (
            <motion.div 
              key={leader.rank}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-card/50 border border-white/5 rounded-2xl p-4 flex items-center justify-between group hover:border-white/10 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center font-black text-muted text-xs">
                  {leader.rank}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-black text-white">@{leader.user}</p>
                    <div className="px-1.5 py-0.5 bg-blue-500/10 rounded text-[8px] font-black text-blue-400 uppercase">LVL {leader.level}</div>
                  </div>
                  <p className="text-[9px] font-bold text-muted uppercase tracking-widest mt-0.5">Top Active Player</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-white">₹{leader.amount.toLocaleString()}</p>
                <div className="flex items-center justify-end gap-1 mt-0.5">
                  <ArrowUpRight size={10} className="text-neon-green" />
                  <p className="text-[8px] font-black text-neon-green uppercase">Daily Gain</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom Sticky User Rank */}
      <div className="fixed bottom-24 inset-x-4 bg-black/80 backdrop-blur-2xl border border-gold/30 rounded-2xl p-4 z-[100] flex items-center justify-between shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center">
            <Medal className="text-gold" size={20} />
          </div>
          <div>
            <p className="text-[8px] font-black text-gold uppercase tracking-[0.2em] mb-0.5">Your Position</p>
            <p className="text-sm font-black text-white italic">RANK #256</p>
          </div>
        </div>
        <button className="bg-gold text-black px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">Compete Now</button>
      </div>
    </div>
  );
}
