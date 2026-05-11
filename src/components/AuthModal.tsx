import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Phone, Lock, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle2, Shield, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useSound } from '../lib/soundSystem';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode: 'login' | 'signup';
  onAuthSuccess?: (user: any) => void;
}

export default function AuthModal({ isOpen, onClose, initialMode, onAuthSuccess }: AuthModalProps) {
  const { playSound } = useSound();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [bonusCredited, setBonusCredited] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setSuccess(false);
      setBonusCredited(false);
    }
  }, [isOpen, initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'forgot') {
      setSuccess(true);
      setTimeout(() => setMode('login'), 3000);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const res = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify({ phone, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      
      // Save token to localStorage
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      
      if (mode === 'signup') {
        setBonusCredited(true);
        playSound('notification');
        // Wait a bit to show the bonus message
        setTimeout(() => {
          onAuthSuccess?.(data.user);
          onClose();
        }, 3000);
      } else {
        onAuthSuccess?.(data.user);
        onClose();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/95 backdrop-blur-xl"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md bg-[#121214]/80 border border-white/5 rounded-[3rem] p-8 md:p-10 shadow-2xl overflow-hidden backdrop-blur-2xl"
          >
            {/* Bonus Popup */}
            <AnimatePresence>
              {bonusCredited && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center text-center p-8"
                >
                  <div className="w-24 h-24 bg-gold/20 rounded-full flex items-center justify-center mb-6 animate-bounce">
                    <CheckCircle2 size={48} className="text-gold" />
                  </div>
                  <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter mb-2">Congratulations!</h3>
                  <p className="text-xl font-black text-gold mb-6 italic italic">₹50 Bonus Credited</p>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10 w-full">
                    <p className="text-[10px] font-bold text-muted uppercase tracking-widest leading-relaxed">
                      Your journey begins with a headstart. <br /> Good luck in the games!
                    </p>
                  </div>
                  <div className="mt-8 text-[10px] font-black text-white/20 uppercase tracking-[0.3em] flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
                    Redirecting to Dashboard...
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {/* Glassmorphism background elements */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-gold/10 rounded-full blur-[80px]" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-gold/5 rounded-full blur-[80px]" />
            
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 text-muted hover:text-white transition-colors z-10"
            >
              <X size={24} />
            </button>

            <div className="mb-10 text-center relative z-10">
              <h2 className="text-4xl font-black text-white mb-1 italic tracking-tighter uppercase">
                {mode === 'login' ? 'WELCOME TO ' : mode === 'signup' ? 'JOIN ' : 'RECOVER '}
                <span className="text-gold block">{mode === 'forgot' ? 'ACCOUNT' : 'DEKU LOTTERY'}</span>
              </h2>
              <p className="text-muted text-xs font-bold uppercase tracking-widest leading-relaxed mt-2">
                {mode === 'login' ? 'Enter your details to access your vault' : 
                 mode === 'signup' ? 'Start your winning journey with us today' : 
                 'Enter your number to receive a reset link'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-center gap-3 text-red-400 text-xs font-bold animate-in fade-in slide-in-from-top-2">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-neon-green/10 border border-neon-green/20 rounded-2xl p-4 flex items-center gap-3 text-neon-green text-xs font-bold animate-in fade-in slide-in-from-top-2">
                  <CheckCircle2 size={16} />
                  Reset link sent successfully!
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] ml-4">
                  Mobile Number
                </label>
                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-muted transition-colors group-focus-within:text-gold">
                    <Phone size={18} />
                  </div>
                  <input 
                    type="tel" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter Mobile Number"
                    required
                    className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-14 pr-6 text-white font-bold outline-none focus:border-gold/30 focus:bg-white/10 transition-all placeholder:text-white/10"
                  />
                  <div className="absolute left-11 top-1/2 -translate-y-1/2 h-4 w-[1px] bg-white/10" />
                </div>
              </div>

              {mode !== 'forgot' && (
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] ml-4">
                    Password
                  </label>
                  <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-muted transition-colors group-focus-within:text-gold">
                      <Lock size={18} />
                    </div>
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter Password"
                      required
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-14 pr-12 text-white font-bold outline-none focus:border-gold/30 focus:bg-white/10 transition-all placeholder:text-white/10"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-muted hover:text-white"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'login' && (
                <div className="flex justify-end">
                  <button 
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-[10px] font-black text-muted uppercase tracking-widest hover:text-gold transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gold hover:bg-gold/90 text-black py-5 rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-gold/20 flex items-center justify-center gap-3 mt-4 disabled:opacity-50 transition-all"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    {mode === 'login' ? 'Login Now' : mode === 'signup' ? 'Create Account' : 'Send Link'}
                    <ArrowRight size={18} />
                  </>
                )}
              </motion.button>

              <div className="text-center mt-8">
                <p className="text-[10px] font-bold text-muted uppercase tracking-widest">
                  {mode === 'login' ? "Don't have an account?" : 
                   mode === 'signup' ? "Already have an account?" : 
                   "Remembered your password?"}{' '}
                  <button 
                    type="button"
                    onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                    className="text-gold font-black hover:underline underline-offset-4 decoration-gold/30"
                  >
                    {mode === 'login' ? 'Sign Up' : 'Login'}
                  </button>
                </p>
              </div>
            </form>

            <div className="mt-12 pt-6 border-t border-white/5 flex flex-col items-center gap-4">
              <div className="flex items-center justify-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-gold rounded-full" />
                  <span className="text-[9px] font-black text-muted/50 uppercase tracking-widest">SSL SECURE</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-gold rounded-full" />
                  <span className="text-[9px] font-black text-muted/50 uppercase tracking-widest">18+ ONLY</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/5">
                <ShieldCheck size={14} className="text-neon-green" />
                <span className="text-[8px] font-black text-white uppercase tracking-widest">100% Fair Play Verified</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
