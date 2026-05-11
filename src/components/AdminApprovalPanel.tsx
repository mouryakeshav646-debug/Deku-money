import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Clock, ArrowUpCircle, ArrowDownCircle, Landmark, Smartphone, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface Transaction {
  _id: string;
  userId: string;
  userPhone: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  utr?: string;
  screenshot?: string;
  bankDetails?: {
    upiId?: string;
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    holderName?: string;
  };
  createdAt: string;
}

export default function AdminApprovalPanel() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showScreenshot, setShowScreenshot] = useState<string | null>(null);

  const fetchTransactions = async () => {
    try {
      const res = await apiFetch('/api/admin/transactions');
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
    const interval = setInterval(fetchTransactions, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    if (!window.confirm(`Are you sure you want to ${action} this transaction?`)) return;
    
    try {
      const res = await apiFetch('/api/admin/transaction/action', {
        method: 'POST',
        body: JSON.stringify({ requestId: id, action })
      });
      if (res.ok) {
        fetchTransactions();
      } else {
        const data = await res.json();
        alert(data.error || 'Action failed');
      }
    } catch (err) {
      alert('Network error');
    }
  };

  const pendingCount = transactions.filter(t => t.status === 'pending').length;

  if (loading) return (
    <div className="p-8 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-gold/20 border-t-gold rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <div>
          <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Admin Approval</h3>
          <p className="text-[10px] font-bold text-muted uppercase tracking-widest mt-1">
            {pendingCount} PENDING REQUESTS
          </p>
        </div>
        <button 
          onClick={fetchTransactions}
          className="p-2 bg-white/5 rounded-lg text-muted hover:text-white transition-colors"
        >
          <Clock size={16} />
        </button>
      </div>

      <div className="space-y-4">
        {transactions.length === 0 ? (
          <div className="h-40 flex flex-col items-center justify-center bg-white/5 rounded-[2rem] border border-white/5 text-muted">
            <Clock size={40} className="opacity-10 mb-4" />
            <p className="text-[10px] font-bold uppercase tracking-widest">No transaction requests found</p>
          </div>
        ) : (
          transactions.map((tx) => (
            <motion.div 
              key={tx._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-5 rounded-[2rem] border ${
                tx.status === 'pending' ? 'bg-white/5 border-white/10' : 'bg-black/20 border-white/5 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    tx.type === 'deposit' ? 'bg-green-500/10 text-green-400' : 'bg-blue-500/10 text-blue-400'
                  }`}>
                    {tx.type === 'deposit' ? <ArrowUpCircle size={24} /> : <ArrowDownCircle size={24} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                       <h4 className="text-sm font-black text-white uppercase tracking-wider">{tx.type}</h4>
                       <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase ${
                         tx.status === 'pending' ? 'bg-gold/20 text-gold' : 
                         tx.status === 'approved' ? 'bg-green-500/20 text-green-400' : 
                         'bg-red-500/20 text-red-500'
                       }`}>
                         {tx.status}
                       </span>
                    </div>
                    <p className="text-[10px] text-muted font-bold uppercase tracking-widest mt-1">User: {tx.userPhone}</p>
                    <p className="text-[9px] text-muted/50 mt-0.5">{new Date(tx.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                <div className="text-right">
                   <p className={`text-xl font-black italic ${tx.type === 'deposit' ? 'text-green-400' : 'text-blue-400'}`}>
                     ₹{tx.amount.toLocaleString()}
                   </p>
                </div>
              </div>

              {/* Details Section */}
              <div className="bg-black/20 rounded-2xl p-4 mb-4 space-y-3">
                {tx.type === 'deposit' ? (
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-muted font-bold uppercase">UTR Number:</span>
                      <span className="text-gold font-black">{tx.utr || 'N/A'}</span>
                    </div>
                    {tx.screenshot && (
                      <button 
                        onClick={() => setShowScreenshot(tx.screenshot!)}
                        className="flex items-center gap-2 text-[10px] text-blue-400 font-bold uppercase bg-blue-400/10 p-2 rounded-lg hover:bg-blue-400/20 transition-colors"
                      >
                        <ImageIcon size={14} />
                        View Payment Proof
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[10px] text-muted font-bold uppercase border-b border-white/5 pb-1">Payout Details</p>
                    <div className="grid grid-cols-1 gap-2 text-[10px]">
                      {tx.bankDetails?.upiId && (
                        <div className="flex justify-between">
                          <span className="text-muted">UPI ID:</span>
                          <span className="text-white font-black">{tx.bankDetails.upiId}</span>
                        </div>
                      )}
                      {tx.bankDetails?.bankName && (
                        <div className="flex justify-between">
                          <span className="text-muted">Bank:</span>
                          <span className="text-white font-black">{tx.bankDetails.bankName}</span>
                        </div>
                      )}
                      {tx.bankDetails?.accountNumber && (
                        <div className="flex justify-between">
                          <span className="text-muted">Acc No:</span>
                          <span className="text-white font-black">{tx.bankDetails.accountNumber}</span>
                        </div>
                      )}
                      {tx.bankDetails?.ifscCode && (
                        <div className="flex justify-between">
                          <span className="text-muted">IFSC:</span>
                          <span className="text-white font-black">{tx.bankDetails.ifscCode}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {tx.status === 'pending' && (
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleAction(tx._id, 'approve')}
                    className="flex-1 bg-green-500 text-black py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-green-500/10 active:scale-95 transition-all"
                  >
                    <Check size={16} /> Approve
                  </button>
                  <button 
                    onClick={() => handleAction(tx._id, 'reject')}
                    className="flex-1 bg-red-500/20 border border-red-500/30 text-red-500 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all"
                  >
                    <X size={16} /> Reject
                  </button>
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {showScreenshot && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowScreenshot(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-full max-h-[90vh] bg-[#121214] p-2 rounded-3xl overflow-hidden"
            >
              <img src={showScreenshot} alt="Payment Proof" className="max-w-full max-h-[80vh] rounded-2xl object-contain" />
              <button 
                onClick={() => setShowScreenshot(null)}
                className="w-full mt-4 bg-white/10 text-white font-black py-3 rounded-xl uppercase text-xs tracking-widest"
              >
                Close Proof
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
