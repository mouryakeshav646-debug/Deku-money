import { motion } from 'framer-motion';
import { Play, LucideIcon } from 'lucide-react';

interface GameCardProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  tag: string;
  accent: 'gold' | 'green';
}

export default function GameCard({ title, subtitle, icon: Icon, tag, accent }: GameCardProps) {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="relative group cursor-pointer"
    >
      <div className="bg-gradient-to-br from-card to-bg border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl transition-all duration-300 group-hover:border-gold/20 p-8 flex flex-col items-center text-center">
        {/* Minimalist Icon container */}
        <div className={`w-24 h-24 rounded-3xl mb-6 flex items-center justify-center relative transition-all duration-500 group-hover:rotate-6 ${
          accent === 'gold' ? 'bg-gold/10 ring-1 ring-gold/20' : 'bg-neon-green/10 ring-1 ring-neon-green/20'
        }`}>
          <div className={`absolute inset-0 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity ${
            accent === 'gold' ? 'bg-gold' : 'bg-neon-green'
          }`} />
          <Icon className={`relative z-10 transition-transform duration-500 group-hover:scale-110 ${
            accent === 'gold' ? 'text-gold' : 'text-neon-green'
          }`} size={42} strokeWidth={1.5} />
        </div>

        <div className="space-y-1 mb-6">
          <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-[0.2em] inline-block mb-3 ${
            accent === 'gold' ? 'bg-gold/20 text-gold' : 'bg-neon-green/20 text-neon-green'
          }`}>
            {tag}
          </span>
          <h3 className="text-2xl font-black text-white group-hover:text-gold transition-colors">{title}</h3>
          <p className="text-muted text-xs font-bold uppercase tracking-widest opacity-60">{subtitle}</p>
        </div>

        <div className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 transition-all duration-300 border border-white/5 ${
          accent === 'gold' ? 'hover:bg-gold hover:text-black group-hover:border-gold/30' : 'hover:bg-neon-green hover:text-black group-hover:border-neon-green/30'
        }`}>
          <Play className="fill-current" size={16} />
          <span className="text-sm font-black uppercase tracking-widest">Play Now</span>
        </div>
      </div>
    </motion.div>
  );
}
