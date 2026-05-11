import { motion, AnimatePresence } from 'framer-motion';
import { X, Gift } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSound } from '../lib/soundSystem';

interface WelcomeBonusModalProps {
  onClaim: () => void;
}

export default function WelcomeBonusModal({ onClaim }: WelcomeBonusModalProps) {
  const { playSound } = useSound();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            className="relative w-full max-w-md bg-card border border-gold/30 rounded-3xl p-8 shadow-[0_0_80px_rgba(255,204,0,0.2)] overflow-hidden"
          >
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl -mr-16 -mt-16" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-neon-green/5 rounded-full blur-3xl -ml-16 -mb-16" />
            
            <button 
              onClick={() => { playSound('click'); setIsOpen(false); }}
              className="absolute top-5 right-5 text-muted hover:text-white transition-colors"
            >
              <X size={24} />
            </button>

            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 10, stiffness: 100, delay: 0.2 }}
                className="w-20 h-20 bg-gradient-to-br from-gold to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-gold/20"
              >
                <Gift className="text-black" size={40} />
              </motion.div>

              <h2 className="text-3xl font-black text-white mb-2 tracking-tight">
                WELCOME <span className="text-gold">BONUS!</span>
              </h2>
              <p className="text-muted text-lg mb-8 font-medium">
                Claim <span className="text-neon-green font-bold text-2xl">₹50</span> Cash Instantly
              </p>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  playSound('click');
                  setIsOpen(false);
                  onClaim();
                }}
                className="w-full bg-gold hover:bg-gold-hover text-black font-black py-4 rounded-xl text-xl transition-all shadow-xl shadow-gold/20 flex items-center justify-center gap-3"
              >
                Claim Now
              </motion.button>
              
              <p className="mt-6 text-[10px] text-muted/50 uppercase tracking-[0.2em] font-bold">
                Limited Time Offer • Terms Apply
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
