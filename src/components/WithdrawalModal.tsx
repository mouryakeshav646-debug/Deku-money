import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Landmark, Smartphone, ChevronRight, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useSound } from '../lib/soundSystem';

interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
  balance: number;
  onSuccess?: (newBalance: number) => void;
}

type WithdrawalMethod = 'UPI' | 'IMPS' | 'CARD';

export default function WithdrawalModal({ isOpen, onClose, balance, onSuccess }: WithdrawalModalProps) {
  const { playSound } = useSound();
  const [step, setStep] = useState<'method' | 'form' | 'confirm' | 'pending' | 'success'>('method');
  const [method, setMethod] = useState<WithdrawalMethod | null>(null);
  const [amount, setAmount] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState({ upiId: '', accNumber: '', ifsc: '', name: '', bankName: '' });

  const methods = [
    { id: 'UPI' as WithdrawalMethod, label: 'UPI Transfer', icon: Smartphone, color: 'text-purple-400', desc: 'Instant withdrawal to PhonePe/GPay' },
    { id: 'IMPS' as WithdrawalMethod, label: 'Bank Transfer (IMPS)', icon: Landmark, color: 'text-blue-400', desc: 'Secure direct to bank account' },
  ];

  const handleMethodSelect = (m: WithdrawalMethod) => {
    playSound('click');
    setMethod(m);
    setStep('form');
  };

  const handleWithdraw = () => {
    playSound('click');
    if (parseFloat(amount) > balance) return;
    setStep('confirm');
  };

  const finalizeWithdrawal = async () => {
    playSound('click');
    setLoading(true);
    
    try {
      const res = await apiFetch('/api/transaction/request', {
        method: 'POST',
        body: JSON.stringify({
          type: 'withdrawal',
          amount: parseFloat(amount),
          bankDetails: {
            upiId: details.upiId,
            bankName: details.bankName,
            accountNumber: details.accNumber,
            ifscCode: details.ifsc,
            holderName: details.name
          }
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Withdrawal failed');
      }

      const data = await res.json();
      onSuccess?.(data.balance);
      playSound('success');
      setStep('success');

      setTimeout(() => {
        onClose();
        setTimeout(() => {
          setStep('method');
          setAmount('');
        }, 500);
      }, 3000);
    } catch (err: any) {
      alert(err.message);
      setStep('form');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    const val = parseFloat(amount);
    if (!val || val < 200 || val > balance) return false;
    if (method === 'UPI') return details.upiId.includes('@');
    if (method === 'IMPS') return details.accNumber.length > 8 && details.ifsc.length === 11 && details.name && details.bankName;
    return true;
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
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[500]"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-x-0 bottom-0 max-h-[90vh] bg-[#121214] border-t border-white/10 rounded-t-[2.5rem] z-[501] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-6 pb-2 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center border border-gold/20">
                  <Landmark className="text-gold" size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white uppercase italic tracking-tighter">Withdraw Funds</h3>
                  <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Balance: ₹{balance.toLocaleString()}</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-muted transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {step === 'method' && (
                <motion.div 
                  initial="hidden"
                  animate="visible"
                  variants={{
                    visible: { transition: { staggerChildren: 0.1 } }
                  }}
                  className="space-y-3"
                >
                  <p className="text-xs font-bold text-muted uppercase tracking-widest px-1">Select Transfer Method</p>
                  {methods.map((m) => (
                    <motion.button
                      key={m.id}
                      variants={{
                        hidden: { opacity: 0, x: -20 },
                        visible: { opacity: 1, x: 0 }
                      }}
                      whileHover={{ x: 8 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleMethodSelect(m.id)}
                      className="w-full p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between hover:bg-white/10 hover:border-gold/30 transition-all group"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center ${m.color} border border-current opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all`}>
                          <m.icon size={24} />
                        </div>
                        <div className="text-left">
                          <p className="font-black text-sm text-white uppercase tracking-wider group-hover:text-gold transition-colors">{m.label}</p>
                          <p className="text-[10px] text-muted font-medium">{m.desc}</p>
                        </div>
                      </div>
                      <ChevronRight size={20} className="text-muted group-hover:text-gold transition-colors" />
                    </motion.button>
                  ))}
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex gap-3"
                  >
                    <ShieldCheck className="text-blue-400 shrink-0" size={18} />
                    <p className="text-[10px] text-blue-200 leading-relaxed">Your transaction is protected by 256-bit encryption. Settlements are processed within 24 hours.</p>
                  </motion.div>
                </motion.div>
              )}

              {step === 'form' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted uppercase tracking-[0.2em] px-1">Withdraw Amount</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gold font-bold text-lg">₹</span>
                      <input 
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="1,000"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-10 pr-4 text-xl font-black text-white focus:border-gold/50 outline-none transition-all placeholder:text-muted/20"
                      />
                    </div>
                    <div className="flex justify-between px-1">
                      <p className="text-[9px] font-bold text-muted">MIN: ₹200</p>
                      <button onClick={() => { playSound('click'); setAmount(balance.toString()); }} className="text-[9px] font-black text-gold border-b border-gold/30">WITHDRAW ALL</button>
                    </div>
                  </div>

                  <div className="space-y-4 pt-2 border-t border-white/5">
                    <p className="text-xs font-bold text-white uppercase tracking-widest">{method} Details</p>
                    {method === 'UPI' ? (
                      <div className="space-y-4">
                        <input 
                          type="text"
                          placeholder="Example@upi"
                          value={details.upiId}
                          onChange={(e) => setDetails({ ...details, upiId: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm font-bold text-white outline-none focus:border-white/20"
                        />
                        <input 
                          type="text"
                          placeholder="Account Holder Name"
                          value={details.name}
                          onChange={(e) => setDetails({ ...details, name: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm font-bold text-white outline-none focus:border-white/20"
                        />
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4">
                        <input 
                          type="text"
                          placeholder="Bank Name"
                          value={details.bankName}
                          onChange={(e) => setDetails({ ...details, bankName: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm font-bold text-white outline-none"
                        />
                        <input 
                          type="text"
                          placeholder="Account Holder Name"
                          value={details.name}
                          onChange={(e) => setDetails({ ...details, name: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm font-bold text-white outline-none"
                        />
                        <input 
                          type="text"
                          placeholder="Account Number"
                          value={details.accNumber}
                          onChange={(e) => setDetails({ ...details, accNumber: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm font-bold text-white outline-none"
                        />
                        <input 
                          type="text"
                          placeholder="IFSC Code"
                          value={details.ifsc}
                          onChange={(e) => setDetails({ ...details, ifsc: e.target.value.toUpperCase() })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm font-bold text-white outline-none text-uppercase"
                        />
                      </div>
                    )}
                  </div>

                  <button 
                    disabled={!isFormValid()}
                    onClick={handleWithdraw}
                    className="w-full bg-gold text-black py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-sm shadow-xl shadow-gold/20 active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    Review Withdrawal
                  </button>
                </div>
              )}

              {step === 'confirm' && (
                <div className="space-y-6 text-center animate-in zoom-in-95 duration-200">
                  <div className="w-20 h-20 bg-orange-500/10 rounded-full flex items-center justify-center border border-orange-500/20 mx-auto">
                    <AlertCircle className="text-orange-400" size={40} />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-white italic uppercase tracking-tighter">Are you sure?</h4>
                    <p className="text-xs text-muted font-medium mt-1">You are about to withdraw ₹{amount} from your wallet.</p>
                  </div>
                  
                  <div className="bg-white/5 rounded-2xl p-6 text-left space-y-3">
                    <div className="flex justify-between">
                      <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Amount</span>
                      <span className="text-sm font-black text-white">₹{amount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Fee</span>
                      <span className="text-sm font-black text-green-400">₹0.00 (FREE)</span>
                    </div>
                    <div className="pt-3 border-t border-white/10 flex justify-between">
                      <span className="text-[10px] font-bold text-white uppercase tracking-widest">Settlement</span>
                      <span className="text-sm font-black text-gold">₹{amount}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={finalizeWithdrawal}
                      className="w-full bg-neon-green text-black py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-sm shadow-lg shadow-neon-green/20"
                    >
                      Confirm Now
                    </button>
                    <button 
                      onClick={() => setStep('form')}
                      className="w-full py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-xs text-muted hover:text-white transition-colors"
                    >
                      Go Back
                    </button>
                  </div>
                </div>
              )}

              {step === 'success' && (
                <div className="py-12 space-y-6 text-center animate-in fade-in">
                  <div className="w-24 h-24 bg-neon-green/10 rounded-full flex items-center justify-center border border-neon-green/20 mx-auto relative">
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute inset-0 border-2 border-neon-green rounded-full opacity-20"
                    />
                    <CheckCircle2 className="text-neon-green" size={56} />
                  </div>
                  <div>
                    <h4 className="text-2xl font-black text-white italic uppercase tracking-tighter">Success!</h4>
                    <p className="text-xs text-muted font-medium mt-2 max-w-[250px] mx-auto leading-relaxed">
                      Your withdrawal request has been submitted. Funds will reflect in your account shortly.
                    </p>
                  </div>
                  <div className="text-[10px] font-black text-muted uppercase tracking-[0.3em] py-8">
                    Processing Transaction ID: #LS-{Math.random().toString(36).substr(2, 9).toUpperCase()}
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
