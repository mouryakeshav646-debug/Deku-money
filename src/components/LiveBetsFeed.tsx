import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Trophy, TrendingUp } from 'lucide-react';

interface Bet {
  id: string;
  user: string;
  amount: number;
  multiplier: number;
  win: number;
  timestamp: string;
}

const USERNAMES = [
  'Rohan_88', 'AlphaGamer', 'Deepak_K', 'DekuWin', 'Vikram_X', 
  'Ninja_Boy', 'Killer_1', 'PlayerZero', 'Rahul_99', 'Aman_DX',
  'Sanjay_King', 'Priya_Win', 'Deku_Main', 'Dev_Master'
];

export default function LiveLeaderboard() {
  const [bets, setBets] = useState<Bet[]>([]);

  useEffect(() => {
    const generateBet = () => {
      const user = USERNAMES[Math.floor(Math.random() * USERNAMES.length)];
      const amount = Math.floor(Math.random() * 1000) + 100;
      const mult = (Math.random() * 2 + 0.1).toFixed(2);
      const isWin = Math.random() > 0.4;
      
      const newBet: Bet = {
        id: Math.random().toString(36).substring(2, 9),
        user,
        amount,
        multiplier: parseFloat(mult),
        win: isWin ? Math.floor(amount * parseFloat(mult)) : 0,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setBets(prev => [newBet, ...prev].slice(0, 15));
    };

    for(let i=0; i<10; i++) {
        setTimeout(generateBet, i * 200);
    }

    const interval = setInterval(generateBet, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface/30 border-b border-white/5">
            <th className="px-4 py-3 text-[10px] font-black text-muted uppercase tracking-[0.2em]">Game</th>
            <th className="px-4 py-3 text-[10px] font-black text-muted uppercase tracking-[0.2em]">User</th>
            <th className="px-4 py-3 text-[10px] font-black text-muted uppercase tracking-[0.2em]">Time</th>
            <th className="px-4 py-3 text-[10px] font-black text-muted uppercase tracking-[0.2em]">Wager</th>
            <th className="px-4 py-3 text-[10px] font-black text-muted uppercase tracking-[0.2em]">Multi</th>
            <th className="px-4 py-3 text-[10px] font-black text-muted uppercase tracking-[0.2em] text-right">Payout</th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
            {bets.map((bet) => (
              <motion.tr
                key={bet.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="group border-b border-white/5 hover:bg-white/[0.03] transition-all"
              >
                <td className="px-4 py-4 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-muted/40 rounded-full group-hover:bg-gold transition-colors" />
                  <span className="text-xs font-black text-white/60 group-hover:text-white uppercase tracking-wider">Aviator</span>
                </td>
                <td className="px-4 py-4">
                  <span className="text-xs font-bold text-white/80 group-hover:text-white">{bet.user}</span>
                </td>
                <td className="px-4 py-4">
                   <span className="text-[10px] font-bold text-muted">{bet.timestamp}</span>
                </td>
                <td className="px-4 py-4">
                  <span className="text-xs font-bold text-white/60">₹{bet.amount.toLocaleString()}</span>
                </td>
                <td className="px-4 py-4">
                  <span className="text-xs font-bold text-white/40 group-hover:text-gold transition-colors">{bet.multiplier.toFixed(2)}x</span>
                </td>
                <td className="px-4 py-4 text-right">
                  {bet.win > 0 ? (
                    <span className="text-xs font-black text-neon-green drop-shadow-[0_0_10px_rgba(0,231,1,0.3)]">
                      ₹{bet.win.toLocaleString()}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-muted/20">—</span>
                  )}
                </td>
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}
