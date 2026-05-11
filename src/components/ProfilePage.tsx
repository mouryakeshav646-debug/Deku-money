import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Shield, Zap, History, Settings, LogOut, ChevronRight, Trophy, Star, Wallet, Phone, ArrowUpCircle, ArrowDownCircle, Coins, X, Target, Crown, Volume2, VolumeX, Bell, BellOff, Edit3, Camera } from 'lucide-react';
import { apiFetch } from '../lib/api';
import DailyTasks from './DailyTasks';
import EditProfileModal from './EditProfileModal';
import AdminApprovalPanel from './AdminApprovalPanel';
import AdminPaymentSettings from './AdminPaymentSettings';
import { useSound } from '../lib/soundSystem';

interface ProfilePageProps {
  user: any;
  onLogout: () => void;
  onOpenWithdraw: () => void;
  onOpenDeposit: () => void;
  onUserUpdate: (updatedUser: any) => void;
}

export default function ProfilePage({ user, onLogout, onOpenWithdraw, onOpenDeposit, onUserUpdate }: ProfilePageProps) {
  if (!user) return null;

  const { isMuted, notificationsEnabled, toggleMute, toggleNotifications, playSound } = useSound();
  const [showHistory, setShowHistory] = React.useState(false);
  const [showVipModal, setShowVipModal] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);
  const [showEditProfile, setShowEditProfile] = React.useState(false);

  const getVipTier = (level: number) => {
    if (level >= 16) return { name: 'Platinum', color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20' };
    if (level >= 6) return { name: 'Gold', color: 'text-gold', bg: 'bg-gold/10', border: 'border-gold/20' };
    return { name: 'Silver', color: 'text-zinc-400', bg: 'bg-zinc-400/10', border: 'border-zinc-400/20' };
  };

  const currentVip = getVipTier(user.level || 1);

  const stats = [
    { label: 'Total Deposits', value: `₹${user.totalDeposits?.toLocaleString()}`, icon: ArrowUpCircle, color: 'text-green-400' },
    { label: 'Total Bets', value: `₹${user.totalBets?.toLocaleString()}`, icon: Coins, color: 'text-gold' },
    { label: 'Withdrawals', value: `₹${user.totalWithdrawals?.toLocaleString()}`, icon: ArrowDownCircle, color: 'text-blue-400' },
  ];

  const handleClaimTask = async (taskId: string) => {
    try {
      const res = await apiFetch('/api/tasks/claim', {
        method: 'POST',
        body: JSON.stringify({ taskId })
      });
      const data = await res.json();
      if (res.ok) {
        onUserUpdate(data.user);
      }
    } catch (err) {
      console.error('Task claim failed', err);
    }
  };

  const menuItems = [
    { label: 'Transaction History', subtitle: 'View all bets & bonuses', icon: History, action: () => setShowHistory(true) },
    { label: 'Withdraw Funds', subtitle: 'Transfer money to your account', icon: Wallet, action: onOpenWithdraw },
    { label: 'Deposit Cash', subtitle: 'Instant top-up via UPI/QR', icon: ArrowUpCircle, action: onOpenDeposit },
    { label: 'Security Settings', subtitle: '2FA & Password management', icon: Shield, action: () => { playSound('click'); } },
    { label: 'Support & Help', subtitle: '24/7 Live concierge', icon: Phone, action: () => { playSound('click'); } },
    { label: 'App Settings', subtitle: 'Mute sounds & notifications', icon: Settings, action: () => { playSound('click'); setShowSettings(true); } },
  ];

  const expProgress = (user.exp % 1000) / 10;
  
  const vipLevels = [
    { name: 'Silver', level: '1-5', benefits: ['1.1x EXP Multiplier'] },
    { name: 'Gold', level: '6-15', benefits: ['1.2x EXP Multiplier', '1% Cashback'] },
    { name: 'Platinum', level: '16+', benefits: ['1.5x EXP Multiplier', '5% Cashback', 'Priority Support'] }
  ];

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 space-y-8 pb-32 relative">
      <AnimatePresence>
        {showHistory && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-[#121214] border border-white/10 rounded-[2.5rem] p-8 shadow-2xl flex flex-col max-h-[80vh]"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Transaction History</h3>
                  <p className="text-[10px] font-bold text-muted uppercase tracking-widest mt-1">LATEST ACTIVITY</p>
                </div>
                <button onClick={() => setShowHistory(false)} className="p-2 text-muted hover:text-white transition-colors">
                  <X />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
                {user.history && user.history.length > 0 ? (
                  user.history.map((tx: any) => (
                    <div key={tx.id} className="bg-white/5 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          tx.type === 'bonus' ? 'bg-gold/10 text-gold' : 
                          tx.type === 'bet' ? 'bg-red-500/10 text-red-500' : 
                          tx.type === 'win' ? 'bg-neon-green/10 text-neon-green' : 
                          'bg-white/10 text-white'
                        }`}>
                          {tx.type === 'bonus' ? <Star size={20} /> : 
                           tx.type === 'bet' ? <Coins size={20} /> : 
                           tx.type === 'win' ? <Trophy size={20} /> : 
                           <History size={20} />}
                        </div>
                        <div>
                          <p className="text-xs font-black text-white uppercase tracking-wider">{tx.description}</p>
                          <p className="text-[9px] text-muted font-bold uppercase tracking-widest">{new Date(tx.time).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-black italic ${
                          tx.type === 'bet' ? 'text-red-500' : 'text-neon-green'
                        }`}>
                          {tx.type === 'bet' ? '-' : '+'}{tx.amount.toLocaleString()}
                        </p>
                        <p className="text-[8px] font-black text-muted/50 uppercase tracking-widest tracking-[0.2em]">SUCCESS</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="h-40 flex flex-col items-center justify-center text-center text-muted">
                    <History size={48} className="opacity-10 mb-4" />
                    <p className="text-[10px] font-bold uppercase tracking-widest">No transactions yet</p>
                  </div>
                )}
              </div>

              <button 
                onClick={() => setShowHistory(false)}
                className="w-full bg-white/5 border border-white/10 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest mt-8 hover:bg-white/10 transition-all"
              >
                Close History
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-[#121214] border border-white/10 rounded-[2.5rem] p-8 shadow-2xl overflow-hidden"
            >
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                    <Settings className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">App Settings</h3>
                    <p className="text-[9px] font-bold text-muted uppercase tracking-widest mt-1">Personalization</p>
                  </div>
                </div>
                <button onClick={() => { playSound('click'); setShowSettings(false); }} className="p-2 text-muted hover:text-white transition-colors">
                  <X />
                </button>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-3xl border border-white/5">
                  <div className="flex items-center gap-3">
                    {isMuted ? <VolumeX className="text-muted" size={20} /> : <Volume2 className="text-white" size={20} />}
                    <div>
                      <p className="text-xs font-black text-white uppercase tracking-wider">Mute All Sounds</p>
                      <p className="text-[8px] font-bold text-muted uppercase">Silence game SFX</p>
                    </div>
                  </div>
                  <button 
                     onClick={() => { playSound('click'); toggleMute(); }}
                     className={`w-12 h-6 rounded-full transition-all duration-300 relative ${!isMuted ? 'bg-white/10' : 'bg-neon-green shadow-lg shadow-neon-green/20'}`}
                  >
                    <motion.div 
                      animate={{ x: !isMuted ? 4 : 28 }}
                      className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-sm"
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-white/5 rounded-3xl border border-white/5">
                   <div className="flex items-center gap-3">
                    {notificationsEnabled ? <Bell className="text-white" size={20} /> : <BellOff className="text-muted" size={20} />}
                    <div>
                      <p className="text-xs font-black text-white uppercase tracking-wider">Notifications</p>
                      <p className="text-[8px] font-bold text-muted uppercase">In-app alerts & tips</p>
                    </div>
                  </div>
                  <button 
                     onClick={() => { playSound('click'); toggleNotifications(); }}
                     className={`w-12 h-6 rounded-full transition-all duration-300 relative ${!notificationsEnabled ? 'bg-white/10' : 'bg-neon-green shadow-lg shadow-neon-green/20'}`}
                  >
                    <motion.div 
                      animate={{ x: !notificationsEnabled ? 4 : 28 }}
                      className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-sm"
                    />
                  </button>
                </div>
              </div>

              <button 
                onClick={() => { playSound('click'); setShowSettings(false); }}
                className="w-full bg-white text-black py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest mt-8 hover:scale-[1.02] transition-all font-sans"
              >
                SAVE PREFERENCES
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showVipModal && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowVipModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-[#121214] border border-white/10 rounded-[2.5rem] p-8 shadow-2xl overflow-hidden"
            >
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gold/10 flex items-center justify-center">
                    <Crown className="text-gold" size={24} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">VIP Tiers</h3>
                    <p className="text-[10px] font-bold text-muted uppercase tracking-widest mt-1">LIFETIME BENEFITS</p>
                  </div>
                </div>
                <button onClick={() => setShowVipModal(false)} className="p-2 text-muted hover:text-white transition-colors">
                  <X />
                </button>
              </div>

              <div className="space-y-4">
                {vipLevels.map((lvl) => (
                  <div key={lvl.name} className={`p-5 rounded-3xl border ${lvl.name === currentVip.name ? 'bg-gold/5 border-gold/20' : 'bg-white/5 border-white/5 opacity-60'}`}>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className={`text-lg font-black uppercase italic ${lvl.name === 'Platinum' ? 'text-blue-400' : lvl.name === 'Gold' ? 'text-gold' : 'text-zinc-400'}`}>
                          {lvl.name} Level
                        </h4>
                        <p className="text-[9px] font-bold text-muted uppercase tracking-widest mt-1">REACH LEVEL {lvl.level}</p>
                      </div>
                      {lvl.name === currentVip.name && (
                         <span className="bg-gold text-black text-[8px] font-black px-2 py-1 rounded-full uppercase">Current Tier</span>
                      )}
                    </div>
                    <ul className="space-y-2">
                       {lvl.benefits.map((benefit, bIdx) => (
                         <li key={bIdx} className="flex items-center gap-2 text-[10px] text-zinc-300 font-medium">
                            <div className="w-1 h-1 rounded-full bg-gold" />
                            {benefit}
                         </li>
                       ))}
                    </ul>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => setShowVipModal(false)}
                className="w-full bg-gold text-black py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest mt-8 hover:scale-[1.02] shadow-xl shadow-gold/20 transition-all font-sans"
              >
                GOT IT
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Profile Header */}
      <div className="flex items-center gap-6">
        <div className="relative">
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-[2rem] bg-gradient-to-br from-gold to-orange-500 p-1 shadow-lg shadow-gold/20">
            <div className="w-full h-full rounded-[1.8rem] bg-bg flex items-center justify-center overflow-hidden">
              <img 
                src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`} 
                alt="Avatar" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <button 
            onClick={() => setShowEditProfile(true)}
            className="absolute -top-1 -right-1 w-8 h-8 bg-gold text-black rounded-xl flex items-center justify-center shadow-lg border-2 border-bg hover:scale-110 active:scale-95 transition-all z-10"
          >
            <Edit3 size={14} />
          </button>
          <div className={`absolute -bottom-1 -right-1 ${currentVip.color} ${currentVip.bg} text-[10px] font-black px-2 py-0.5 rounded-full border-2 border-bg`}>
            {currentVip.name}
          </div>
        </div>
        <div className="flex-1">
          <h2 className="text-2xl md:text-3xl font-black text-white italic uppercase tracking-tighter">{user.displayName || user.id}</h2>
          <div className="flex items-center gap-2 mt-1">
            <div className={`w-2 h-2 ${user.online ? 'bg-neon-green' : 'bg-neon-green'} rounded-full animate-pulse`} />
            <span className="text-[10px] font-bold text-muted uppercase tracking-widest">{user.phone} • Verified</span>
          </div>
          
          {/* EXP Bar */}
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between items-end">
              <span className="text-[9px] font-black text-gold uppercase tracking-[0.2em]">Level {user.level || 1} Progress</span>
              <span className="text-[9px] font-black text-white uppercase tracking-widest">{user.exp % 1000} / 1000 XP</span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${expProgress}%` }}
                className={`h-full bg-gradient-to-r ${user.level >= 16 ? 'from-blue-600 to-blue-400' : 'from-gold to-orange-500'} shadow-[0_0_10px_rgba(255,184,0,0.3)]`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Balance Glass Card */}
      <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-6 backdrop-blur-xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] font-black text-gold uppercase tracking-[0.3em]">Available Balance</p>
            <div className={`px-2 py-0.5 rounded-lg border ${currentVip.border} ${currentVip.bg} ${currentVip.color} text-[8px] font-black uppercase`}>
              {currentVip.name} Account
            </div>
          </div>
          <h3 className="text-4xl font-black text-white tracking-tighter italic">₹{user.balance?.toLocaleString()}.00</h3>
          <div className="flex gap-3 mt-6">
            <button 
              onClick={onOpenDeposit}
              className="flex-1 bg-white text-black py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"
            >
              Deposit
            </button>
            <button 
              onClick={onOpenWithdraw}
              className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-white/10 transition-all"
            >
              Withdraw
            </button>
          </div>
        </div>
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-gold/10 rounded-full blur-3xl" />
      </div>

      {/* Daily Tasks Section */}
      <DailyTasks user={user} onClaim={handleClaimTask} />

      {/* Admin Panel (ONLY FOR ADMINS) */}
      {user.isAdmin && (
        <div className="pt-8 space-y-8">
          <AdminApprovalPanel />
          
          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-6">
             <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center border border-gold/20 text-gold">
                  <Settings size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white italic uppercase tracking-tighter">Payment Settings</h3>
                  <p className="text-[10px] font-bold text-muted uppercase tracking-widest">DEPOSIT CONFIGURATION</p>
                </div>
             </div>

             <AdminPaymentSettings />
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s, i) => (
          <motion.div 
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card/40 backdrop-blur-md border border-white/5 rounded-3xl p-4 flex flex-col items-center text-center gap-2 shadow-xl hover:border-white/10 transition-colors"
          >
            <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${s.color}`}>
              <s.icon size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-white italic truncate w-full">{s.value}</p>
              <p className="text-[8px] font-bold text-muted uppercase tracking-wider">{s.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* VIP Card */}
      <div className={`bg-gradient-to-r ${user.level >= 16 ? 'from-blue-900/40 to-indigo-900/40' : 'from-purple-900/40 to-blue-900/40'} border border-white/10 rounded-[2.5rem] p-6 relative overflow-hidden group backdrop-blur-md`}>
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <Star className="text-gold fill-gold" size={16} />
            <span className="text-[10px] font-black text-gold uppercase tracking-[0.3em]">{currentVip.name} STATUS</span>
          </div>
          <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">LIFETIME REWARDS</h3>
          <p className="text-[10px] text-muted font-bold uppercase tracking-widest max-w-[200px]">Unlock daily cashbacks and priority withdrawals.</p>
          <button 
            onClick={() => setShowVipModal(true)}
            className="mt-4 bg-white/10 border border-white/20 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all"
          >
            Check Benefits
          </button>
        </div>
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <Trophy size={140} className="-rotate-12" />
        </div>
      </div>

      {/* Menu List */}
      <div className="space-y-3">
        <p className="text-xs font-black text-muted uppercase tracking-widest px-2">Account Settings</p>
        <div className="bg-card/40 backdrop-blur-md border border-white/5 rounded-[2.5rem] overflow-hidden divide-y divide-white/5 shadow-2xl">
          {menuItems.map((item) => (
            <button 
              key={item.label}
              onClick={item.action}
              className="w-full p-5 flex items-center justify-between hover:bg-white/[0.05] transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-white/5 rounded-2xl flex items-center justify-center text-muted group-hover:text-white group-hover:bg-white/10 transition-all">
                  <item.icon size={20} />
                </div>
                <div className="text-left">
                  <p className="font-black text-sm text-white uppercase tracking-wider">{item.label}</p>
                  <p className="text-[10px] text-muted font-medium">{item.subtitle}</p>
                </div>
              </div>
              <ChevronRight size={18} className="text-muted group-hover:text-white transform group-hover:translate-x-1 transition-all" />
            </button>
          ))}
        </div>
      </div>

      {/* Logout Button */}
      <button 
         onClick={onLogout}
         className="w-full p-5 bg-red-500/5 border border-red-500/10 rounded-[2rem] flex items-center justify-center gap-3 text-red-500/60 hover:bg-red-500/10 hover:text-red-500 transition-all active:scale-[0.98] backdrop-blur-md"
      >
        <LogOut size={20} />
        <span className="font-black uppercase text-xs tracking-[0.2em]">Logout Account</span>
      </button>

      <EditProfileModal 
        isOpen={showEditProfile} 
        onClose={() => setShowEditProfile(false)} 
        user={user}
        onUpdate={onUserUpdate}
      />

      <p className="text-center text-[10px] font-bold text-muted uppercase tracking-[0.3em] pb-8">
        App Version 2.4.0 • Deku Lottery
      </p>
    </div>
  );
}
