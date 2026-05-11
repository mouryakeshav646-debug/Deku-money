import { motion } from 'framer-motion';
import { Share2, Users, Gift, ArrowRight, Copy, Check } from 'lucide-react';
import { useState } from 'react';

export default function ReferralDashboard() {
  const [copied, setCopied] = useState(false);
  const referralLink = "https://dekuwin.com/join/DEKU1234";

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 p-6 md:p-12 space-y-12">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Hero */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 bg-gold/10 rounded-[2rem] flex items-center justify-center border border-gold/20 mx-auto mb-6"
          >
            <Gift className="text-gold" size={40} />
          </motion.div>
          <h2 className="text-4xl md:text-6xl font-black italic tracking-tighter text-white">REFER & <span className="text-gold">EARN ₹110</span></h2>
          <p className="text-muted text-lg font-medium max-w-xl mx-auto">Invite your friends to the ultimate gaming arena and get rewarded for every player that joins the action.</p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { step: '01', title: 'Share Link', desc: 'Send your unique referral link to friends and social media.' },
            { step: '02', title: 'Deposit', desc: 'Your friend deposits at least ₹200 to start playing.' },
            { step: '03', title: 'Get Reward', desc: 'Receive ₹110 instantly in your gaming wallet.' }
          ].map((item, idx) => (
            <div key={idx} className="bg-white/[0.02] border border-white/5 p-8 rounded-[2rem] relative overflow-hidden group">
              <span className="text-5xl font-black text-white/5 absolute -top-2 -right-2 tracking-tighter group-hover:text-gold/10 transition-colors uppercase">{item.step}</span>
              <h3 className="text-xl font-black text-gold mb-3">{item.title}</h3>
              <p className="text-muted text-sm font-medium leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Link Box */}
        <div className="bg-card border border-gold/20 rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-gold/5 text-center space-y-8">
          <div className="space-y-2">
            <span className="text-[10px] font-black text-gold uppercase tracking-[0.4em]">Your Unique Link</span>
            <div className="relative max-w-lg mx-auto">
              <div className="w-full bg-bg border border-white/10 rounded-2xl py-5 px-6 text-white font-bold text-lg text-left truncate pr-24">
                {referralLink}
              </div>
              <button 
                onClick={handleCopy}
                className="absolute right-2 top-2 bottom-2 px-6 bg-gold hover:bg-gold-hover text-black rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-2"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
            <div className="bg-white/5 rounded-2xl p-6 text-center">
              <div className="text-2xl font-black text-white">0</div>
              <div className="text-[10px] font-bold text-muted uppercase tracking-widest mt-1">Total Referrals</div>
            </div>
            <div className="bg-white/5 rounded-2xl p-6 text-center">
              <div className="text-2xl font-black text-neon-green">₹0</div>
              <div className="text-[10px] font-bold text-muted uppercase tracking-widest mt-1">Total Earned</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
