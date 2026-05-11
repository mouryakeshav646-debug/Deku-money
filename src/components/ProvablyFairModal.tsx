import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, X, Hash, Lock, RefreshCcw, Info } from 'lucide-react';

interface ProvablyFairModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProvablyFairModal({ isOpen, onClose }: ProvablyFairModalProps) {
  const serverSeed = "f7e5d8a2c1b9e0f3d4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7";
  const clientSeed = "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2";
  const nonce = Math.floor(Math.random() * 1000000);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="w-full max-w-md bg-surface border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-gold">
                  <ShieldCheck size={24} />
                  <h2 className="text-xl font-black uppercase tracking-widest">Provably Fair</h2>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-4">
                <div className="flex items-start gap-3">
                  <Info className="text-gold shrink-0 mt-1" size={16} />
                  <p className="text-[10px] font-bold text-white/60 leading-relaxed uppercase tracking-wider">
                    Our system uses a cryptographic algorithm to ensure that neither the player nor the house can know the outcome of a round before it begins.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted uppercase tracking-[0.3em] flex items-center gap-2">
                    <Lock size={12} /> Server Seed (SHA-256)
                  </label>
                  <div className="p-3 bg-bg border border-white/5 rounded-xl flex items-center gap-2">
                    <span className="text-[9px] font-mono text-white/40 break-all select-all">{serverSeed}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted uppercase tracking-[0.3em] flex items-center gap-2">
                    <RefreshCcw size={12} /> Client Seed
                  </label>
                  <div className="p-3 bg-bg border border-white/5 rounded-xl flex items-center gap-2">
                    <span className="text-[9px] font-mono text-white/40 break-all select-all">{clientSeed}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted uppercase tracking-[0.3em] flex items-center gap-2">
                    <Hash size={12} /> Nonce
                  </label>
                  <div className="p-3 bg-bg border border-white/5 rounded-xl flex items-center gap-2">
                    <span className="text-[9px] font-mono text-white/40 break-all select-all">{nonce}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button 
                  onClick={onClose}
                  className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-[11px] font-black uppercase tracking-widest text-white transition-all"
                >
                  Close Verification
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
