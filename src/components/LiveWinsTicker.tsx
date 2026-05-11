import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ShieldCheck, Wallet } from 'lucide-react';

const METHODS = ['UPI', 'Bank Transfer', 'Paytm', 'PhonePe'];
const AMOUNTS = [500, 1000, 2000, 3500, 5000, 1500, 8000, 12000, 450, 9500];
const NAMES = ['Rahul', 'Sanjay', 'Amit', 'Deepak', 'Vikram', 'Anil', 'Sumit', 'Vijay', 'Karan', 'Arjun'];

interface Payout {
  id: number;
  user: string;
  amount: number;
  method: string;
  time: string;
}

export default function RecentPayoutsTicker() {
  const [payouts, setPayouts] = useState<Payout[]>([]);

  useEffect(() => {
    // Initial data
    const initial = Array.from({ length: 5 }).map((_, i) => ({
      id: Date.now() - i * 10000,
      user: `${NAMES[Math.floor(Math.random() * NAMES.length)]}${Math.floor(10 + Math.random() * 89)}*`,
      amount: AMOUNTS[Math.floor(Math.random() * AMOUNTS.length)],
      method: METHODS[Math.floor(Math.random() * METHODS.length)],
      time: 'Just now'
    }));
    setPayouts(initial);

    const interval = setInterval(() => {
      const newPayout = {
        id: Date.now(),
        user: `${NAMES[Math.floor(Math.random() * NAMES.length)]}${Math.floor(10 + Math.random() * 89)}*`,
        amount: AMOUNTS[Math.floor(Math.random() * AMOUNTS.length)],
        method: METHODS[Math.floor(Math.random() * METHODS.length)],
        time: 'Just now'
      };
      setPayouts(prev => [newPayout, ...prev.slice(0, 4)]);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full bg-white/5 border-y border-white/5 py-3 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-4">
        <div className="flex items-center gap-2 shrink-0 bg-neon-green/10 px-3 py-1 rounded-full border border-neon-green/20">
          <div className="w-1.5 h-1.5 bg-neon-green rounded-full animate-pulse" />
          <span className="text-[10px] font-black text-neon-green uppercase tracking-widest">Live Payouts</span>
        </div>
        
        <div className="flex-1 flex gap-8 overflow-hidden relative h-6">
          <AnimatePresence mode="popLayout">
            {payouts.map((payout, idx) => (
              <motion.div
                key={payout.id}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="flex items-center gap-2 whitespace-nowrap"
                style={{ position: idx === 0 ? 'relative' : 'absolute', left: idx * 250 }}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-white/50">User@{payout.user}</span>
                  <span className="text-[11px] font-black text-white italic">withdrew ₹{payout.amount.toLocaleString()}</span>
                  <span className="text-[9px] font-black bg-white/10 px-1.5 rounded text-gold uppercase">{payout.method}</span>
                </div>
                <ArrowUpRight size={12} className="text-neon-green" />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="hidden md:flex items-center gap-1 text-[10px] font-black text-white/30 uppercase tracking-tighter">
          <ShieldCheck size={12} />
          <span>Verified by Bank Protocol</span>
        </div>
      </div>
    </div>
  );
}
