import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, QrCode, Smartphone, CreditCard, ChevronRight, CheckCircle2, Copy, AlertCircle, Upload, Clock } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useSound } from '../lib/soundSystem';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (newBalance: number) => void;
}

interface PaymentSettings {
  upiId: string;
  qrCodeUrl: string;
}

export default function DepositModal({ isOpen, onClose, onSuccess }: DepositModalProps) {
  const { playSound } = useSound();
  const [step, setStep] = useState<'amount' | 'payment' | 'submitting' | 'pending' | 'success'>('amount');
  const [amount, setAmount] = useState<string>('');
  const [utr, setUtr] = useState('');
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [loading, setLoading] = useState(false);
  
  const quickAmounts = ['500', '1000', '2000', '5000', '10000', '20000'];

  useEffect(() => {
    if (isOpen) {
      fetchSettings();
    }
  }, [isOpen]);

  const fetchSettings = async () => {
    try {
      const res = await apiFetch('/api/payment/settings');
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch (err) {
      console.error('Failed to fetch payment settings:', err);
    }
  };

  const handleDeposit = () => {
    playSound('click');
    if (!amount || parseFloat(amount) < 100) return;
    setStep('payment');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitRequest = async () => {
    if (!utr) {
      alert('Please enter UTR Number');
      return;
    }
    
    playSound('click');
    setStep('submitting');
    setLoading(true);
    
    try {
      const res = await apiFetch('/api/transaction/request', {
        method: 'POST',
        body: JSON.stringify({ 
          type: 'deposit',
          amount: parseFloat(amount),
          utr,
          screenshot
        })
      });
      
      if (!res.ok) throw new Error('Request failed');
      
      const data = await res.json();
      setStep('pending');
      playSound('success');
      setLoading(false);
      
    } catch (err) {
      console.error(err);
      setStep('payment');
      setLoading(false);
      alert('Failed to submit request. Please try again.');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    playSound('click');
    alert('UPI ID Copied!');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[600]"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-x-0 bottom-0 max-h-[95vh] bg-[#121214] border-t border-white/10 rounded-t-[3rem] z-[601] overflow-hidden flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 pb-2 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-neon-green/10 rounded-xl flex items-center justify-center border border-neon-green/20 text-neon-green">
                  <Smartphone size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white uppercase italic tracking-tighter">Deposit Funds</h3>
                  <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Manual (P2P) Verification</p>
                </div>
              </div>
              <button 
                onClick={() => {
                   onClose();
                   setTimeout(() => {
                     setStep('amount');
                     setAmount('');
                     setUtr('');
                     setScreenshot(null);
                   }, 500);
                }} 
                className="p-2 hover:bg-white/5 rounded-full text-muted transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
              {step === 'amount' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted uppercase tracking-[0.2em] px-1">Deposit Amount</label>
                    <div className="relative group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gold font-bold text-lg">₹</span>
                      <input 
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="1,000"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-10 pr-4 text-2xl font-black text-white focus:border-gold/50 outline-none transition-all placeholder:text-muted/20"
                      />
                    </div>
                    <p className="text-[9px] font-bold text-muted px-1">MIN DEPOSIT: ₹100</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {quickAmounts.map(amt => (
                      <button 
                        key={amt}
                        onClick={() => { playSound('click'); setAmount(amt); }}
                        className={`py-3 rounded-xl text-xs font-black uppercase tracking-wider border transition-all ${
                          amount === amt ? 'bg-gold border-gold text-black' : 'bg-white/5 border-white/5 text-muted hover:border-white/20'
                        }`}
                      >
                        +₹{parseInt(amt).toLocaleString()}
                      </button>
                    ))}
                  </div>

                  <button 
                    disabled={!amount || parseFloat(amount) < 100}
                    onClick={handleDeposit}
                    className="w-full bg-neon-green text-black py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-sm shadow-xl shadow-neon-green/20 active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    View UPI Details
                  </button>
                </div>
              )}

              {step === 'payment' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 pb-10">
                  <div className="text-center animate-in zoom-in-95">
                    <div className="bg-white p-4 rounded-3xl inline-block shadow-2xl relative group mb-4">
                        <img 
                          src={settings?.qrCodeUrl || 'https://placehold.co/300x300?text=Generating+QR...'} 
                          alt="UPI QR" 
                          className="w-48 h-48 rounded-lg relative z-10"
                        />
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-white italic uppercase tracking-tighter">Scan & Pay Any App</h4>
                      <p className="text-[10px] text-muted font-bold uppercase tracking-widest mt-1">Pay exactly: <span className="text-gold text-sm font-black">₹{parseInt(amount).toLocaleString()}</span></p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div 
                      onClick={() => copyToClipboard(settings?.upiId || '')}
                      className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between cursor-pointer active:scale-95 transition-transform"
                    >
                        <div className="flex items-center gap-3 text-muted">
                            <Copy size={16} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Merchant UPI ID</span>
                        </div>
                        <span className="text-xs font-black text-gold">{settings?.upiId || 'Loading...'}</span>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-muted uppercase tracking-[0.2em] px-1">Step 2: Enter Transaction Details</label>
                       <input 
                         type="text"
                         value={utr}
                         onChange={(e) => setUtr(e.target.value)}
                         placeholder="12 Digit UTR / Transaction ID"
                         className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm font-bold text-white focus:border-gold/50 outline-none transition-all"
                       />
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-muted uppercase tracking-[0.2em] px-1">Step 3: Upload Screenshot (Optional)</label>
                       <div className="relative h-24 bg-white/5 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center gap-2 overflow-hidden">
                          {screenshot ? (
                            <img src={screenshot} alt="Screenshot" className="w-full h-full object-cover opacity-50" />
                          ) : (
                            <>
                              <Upload size={20} className="text-muted" />
                              <span className="text-[9px] font-bold text-muted uppercase tracking-widest">Tap to Upload Receipt</span>
                            </>
                          )}
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={handleFileChange}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                       </div>
                    </div>
                  </div>

                  <button 
                    onClick={handleSubmitRequest}
                    disabled={!utr || loading}
                    className="w-full bg-gold text-black py-4 rounded-[2rem] font-black uppercase tracking-[0.2em] text-sm shadow-xl shadow-gold/20 active:scale-95 transition-all disabled:opacity-50"
                  >
                    Submit Transaction
                  </button>
                </div>
              )}

              {step === 'submitting' && (
                <div className="py-20 flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in">
                  <div className="w-20 h-20 border-4 border-gold/10 border-t-gold rounded-full animate-spin" />
                  <div>
                    <h4 className="text-xl font-black text-white uppercase italic tracking-tighter">Submitting Request</h4>
                    <p className="text-[10px] text-muted font-bold uppercase tracking-widest mt-2 px-12">Please do not close the app while we upload your payment proof.</p>
                  </div>
                </div>
              )}

              {step === 'pending' && (
                <div className="py-20 flex flex-col items-center justify-center text-center space-y-6 animate-in zoom-in-95">
                  <div className="w-24 h-24 bg-blue-500/10 rounded-full flex items-center justify-center border border-blue-500/20 text-blue-400 shadow-lg shadow-blue-500/10">
                    <Clock size={56} className="animate-pulse" />
                  </div>
                  <div className="px-8">
                    <h4 className="text-2xl font-black text-white uppercase italic tracking-tighter">Verification Pending</h4>
                    <p className="text-[11px] text-muted font-bold uppercase tracking-widest mt-3 leading-relaxed">
                      Admin is verifying your payment with UTR <span className="text-gold font-black">{utr}</span>. 
                      Balance will be credited automatically within 5-10 minutes.
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      onClose();
                      setTimeout(() => setStep('amount'), 500);
                    }}
                    className="px-10 py-3 bg-white/5 border border-white/10 rounded-full text-[10px] font-black text-white uppercase tracking-widest hover:bg-white/10 transition-colors"
                  >
                    Got It
                  </button>
                </div>
              )}

              {step === 'success' && (
                <div className="py-20 flex flex-col items-center justify-center text-center space-y-6 animate-in zoom-in-95">
                  <div className="w-24 h-24 bg-neon-green/10 rounded-full flex items-center justify-center border border-neon-green/20 text-neon-green shadow-lg shadow-neon-green/10">
                    <CheckCircle2 size={56} className="animate-in scale-in-0 duration-500" />
                  </div>
                  <div>
                    <h4 className="text-3xl font-black text-white uppercase italic tracking-tighter">Success!</h4>
                    <p className="text-xs text-muted font-bold uppercase tracking-widest mt-2">₹{parseInt(amount).toLocaleString()} Added to wallet</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
