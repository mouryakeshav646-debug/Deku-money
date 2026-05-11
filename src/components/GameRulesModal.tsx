import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, Info, ShieldCheck, Zap, Trophy } from 'lucide-react';

interface GameRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameId: 'aviator' | 'number-hit' | 'mines';
}

const RULES_CONTENT = {
  aviator: {
    title: 'Aviator Rules',
    subtitle: 'The ultimate game of risk and reward',
    sections: [
      {
        icon: <Zap size={18} className="text-gold" />,
        title: 'How it works',
        text: 'Place your bet and watch the plane take off. As the plane flies higher, the multiplier increases. The higher the plane, the bigger your potential win!'
      },
      {
        icon: < ShieldCheck size={18} className="text-gold" />,
        title: 'Cashing Out',
        text: 'Your goal is to click "CASHOUT" before the plane flies away. If you succeed, your bet is multiplied by the value shown on the screen.'
      },
      {
        icon: <Trophy size={18} className="text-gold" />,
        title: 'Winning & Losing',
        text: 'If you don\'t cash out before the plane flies away, you lose your bet. Timing is everything!'
      }
    ],
    payouts: 'The payout is directly proportional to the multiplier at the moment of cashout. Example: ₹100 bet at 2.50x = ₹250 payout.'
  },
  'number-hit': {
    title: 'Number Hit Rules',
    subtitle: 'Predict the number to win big',
    sections: [
      {
        icon: <Zap size={18} className="text-[#a3ff12]" />,
        title: 'Betting Phase',
        text: 'A new round starts every 30 seconds. During the betting phase, choose any number from 1 to 99 and place your bet.'
      },
      {
        icon: <ShieldCheck size={18} className="text-[#a3ff12]" />,
        title: 'Drawing',
        text: 'Once the timer reaches zero, a random winning number is drawn. Our system uses a Provably Fair algorithm to ensure transparency.'
      },
      {
        icon: <Trophy size={18} className="text-[#a3ff12]" />,
        title: 'Big Payouts',
        text: 'If your number matches the winning number, you win instantly! You can bet on as many numbers as you like in a single round.'
      }
    ],
    payouts: 'Each winning bet pays out at a massive 92x multiplier. Example: ₹10 bet on the winning number = ₹920 payout.'
  },
  mines: {
    title: 'Mines Rules',
    subtitle: 'Navigate the grid for massive multipliers',
    sections: [
      {
        icon: < Zap size={18} className="text-gold" />,
        title: 'Setup',
        text: 'Choose your bet amount and the number of mines (from 1 to 24) to be hidden in the 5x5 grid.'
      },
      {
        icon: <ShieldCheck size={18} className="text-gold" />,
        title: 'Reveal Stars',
        text: 'Click on tiles to reveal what\'s hidden beneath. Each "Star" you find increases your current win multiplier.'
      },
      {
        icon: <Trophy size={18} className="text-gold" />,
        title: 'The Risk',
        text: 'If you reveal a "Mine", the game ends immediately and your bet is lost. You can cash out at any time after finding at least one star.'
      }
    ],
    payouts: 'The multiplier depends on the number of mines selected and how many stars you have revealed. More mines = higher risk = higher rewards.'
  }
};

export default function GameRulesModal({ isOpen, onClose, gameId }: GameRulesModalProps) {
  const content = RULES_CONTENT[gameId];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg bg-card rounded-[2.5rem] border border-white/10 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-8 pb-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gold/10 flex items-center justify-center">
                  <BookOpen className="text-gold" size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight">{content.title}</h2>
                  <p className="text-xs text-muted font-medium">{content.subtitle}</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-8 space-y-6">
              <div className="space-y-4">
                {content.sections.map((section, idx) => (
                  <div key={idx} className="flex gap-4 p-4 rounded-3xl bg-white/5 border border-white/5">
                    <div className="shrink-0 pt-1">{section.icon}</div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-black text-white uppercase tracking-wider">{section.title}</h4>
                      <p className="text-[11px] text-muted leading-relaxed font-medium">
                        {section.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Payout Info */}
              <div className="p-6 rounded-3xl bg-gold/5 border border-gold/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Info size={40} className="text-gold" />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <Trophy size={16} className="text-gold" />
                  <span className="text-[10px] font-black text-gold uppercase tracking-[0.2em]">Payout Guide</span>
                </div>
                <p className="text-[11px] text-zinc-300 font-medium italic">
                   {content.payouts}
                </p>
              </div>

              {/* Close Button */}
              <button
                onClick={onClose}
                className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-white/5"
              >
                GOT IT, THANKS!
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
