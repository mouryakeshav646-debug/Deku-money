/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import WelcomeBonusModal from './components/WelcomeBonusModal';
import AuthModal from './components/AuthModal';
import WithdrawalModal from './components/WithdrawalModal';
import DepositModal from './components/DepositModal';
import GameRulesModal from './components/GameRulesModal';
import GameCard from './components/GameCard';
import LiveWinsTicker from './components/LiveWinsTicker';
import NumberHitGameUI from './components/NumberHitGameUI';
import ReferralDashboard from './components/ReferralDashboard';
import ProfilePage from './components/ProfilePage';
import GlobalChat from './components/GlobalChat';
import AviatorGameUI from './components/AviatorGameUI';
import MinesGameUI from './components/MinesGameUI';
import LiveLeaderboard from './components/LiveBetsFeed';
import LuckyWheel from './components/LuckyWheel';
import Leaderboard from './components/Leaderboard';
import { motion, AnimatePresence } from 'framer-motion';
import { Hash, Plane, Gem, Share2, MessageCircle, User, Trophy, Wallet, PlusCircle, Heart } from 'lucide-react';

import { SoundProvider, useSound } from './lib/soundSystem';
import { socket } from './lib/socket';
import { apiFetch } from './lib/api';

const MOCK_WINS = [
  { user: 'Sanjay88', amount: 4500, game: 'Aviator' },
  { user: 'Rahul_Pro', amount: 12000, game: 'Number Hit' },
  { user: 'Deepak99', amount: 850, game: 'Mines' },
  { user: 'AmitKings', amount: 25000, game: 'Aviator' },
];

function AppNotifications() {
  const { notificationsEnabled, playSound } = useSound();
  const [toasts, setToasts] = useState<any[]>([]);

  useEffect(() => {
    if (!notificationsEnabled) return;

    const handleNewMessage = (msg: any) => {
      // Don't show toast if it's from the system or we are not interested in regular chat
      // but the user asked for it specifically.
      const id = Date.now();
      setToasts(prev => [...prev, { id, type: 'chat', ...msg }]);
      playSound('notification');
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
    };

    socket.on('chat:message', handleNewMessage);

    // Random big wins every 30-60 seconds for engagement
    const winInterval = setInterval(() => {
      const win = MOCK_WINS[Math.floor(Math.random() * MOCK_WINS.length)];
      const id = Date.now();
      setToasts(prev => [...prev, { id, type: 'win', ...win }]);
      playSound('notification');
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5000);
    }, 45000);

    return () => {
      socket.off('chat:message', handleNewMessage);
      clearInterval(winInterval);
    };
  }, [notificationsEnabled, playSound]);

  if (!notificationsEnabled) return null;

  return (
    <>
      <div className="fixed top-20 right-4 z-[999] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.9 }}
              className={`px-4 py-3 rounded-2xl shadow-2xl border backdrop-blur-xl flex items-center gap-3 min-w-[200px] ${
                toast.type === 'win' ? 'bg-gold/10 border-gold/20' : 'bg-blue-500/10 border-blue-500/20'
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                toast.type === 'win' ? 'bg-gold text-black' : 'bg-blue-500 text-white'
              }`}>
                {toast.type === 'win' ? <Trophy size={14} /> : <MessageCircle size={14} />}
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#fff]/50">
                  {toast.type === 'win' ? `Big Win: ${toast.game}` : `New Message`}
                </p>
                <p className="text-xs font-bold text-white">
                  {toast.type === 'win' ? `@${toast.user} won ₹${toast.amount}` : `@${toast.user}: ${toast.message.slice(0, 20)}...`}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}

function RebateAlerter({ user, onClaimed }: { user: any, onClaimed: (updatedUser: any) => void }) {
  const [show, setShow] = useState(false);
  const { playSound } = useSound();

  useEffect(() => {
    if (user && user.dailyNetLoss >= 500) {
      setShow(true);
    }
  }, [user]);

  const handleClaim = async () => {
    try {
      const res = await apiFetch('/api/rebate/claim', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        onClaimed(data.user);
        setShow(false);
        playSound('success');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-sm bg-card border border-white/10 rounded-[2.5rem] p-8 shadow-2xl text-center"
          >
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="text-red-500 fill-red-500" size={32} />
            </div>
            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter mb-2">Loss Rebate!</h3>
            <p className="text-xs text-muted font-bold uppercase tracking-widest mb-6">
               Fair Play Guarantee: Take ₹50 Cash-back to recover your daily losses!
            </p>
            <button 
              onClick={handleClaim}
              className="w-full py-4 bg-gold text-black rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-gold/20"
            >
              CLAIM ₹50 REBATE
            </button>
            <button 
              onClick={() => setShow(false)}
              className="mt-4 text-[10px] font-black text-muted uppercase tracking-widest"
            >
              Maybe Later
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <SoundProvider>
      <AppContent />
    </SoundProvider>
  );
}

function AppContent() {
  const { playSound } = useSound();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [activeTab, setActiveTab] = useState<'games' | 'referral' | 'events' | 'profile'>('games');
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await apiFetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setCurrentUser(data.user);
        } else if (res.status === 401) {
          localStorage.removeItem('token');
        }
      } catch (err) {
        console.error('Auth check failed:', err);
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, []);

  const handleLogout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    localStorage.removeItem('token');
    setCurrentUser(null);
    setActiveTab('games');
    setActiveGame(null);
  };

  const handleClaimBonus = () => {
    if (!currentUser) {
      setAuthMode('signup');
      setIsAuthOpen(true);
    }
  };

  const handleOpenAuth = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const handleWalletToggle = async (mode: 'real' | 'demo') => {
    if (!currentUser) return;
    playSound('click');
    try {
      const res = await apiFetch('/api/wallet/mode', {
        method: 'POST',
        body: JSON.stringify({ mode })
      });
      const data = await res.json();
      if (res.ok) setCurrentUser(data.user);
    } catch (err) {
      console.error(err);
    }
  };

  const navigateToGame = (gameId: string) => {
    setActiveGame(gameId);
    setActiveTab('games');
  };

  if (loading) {
    return (
      <div className="h-screen bg-bg flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-gold/20 border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-bg text-white selection:bg-gold selection:text-black font-sans flex flex-col overflow-hidden">
      {/* Slim Mobile App Header */}
      <header className="h-14 shrink-0 bg-card border-b border-white/5 flex items-center justify-between px-4 z-[100]">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => { playSound('click'); setActiveGame(null); setActiveTab('games'); }}>
          <div className="w-8 h-8 bg-gold rounded-lg flex items-center justify-center shadow-lg shadow-gold/20">
            <span className="text-black font-black text-sm">D</span>
          </div>
          <span className="font-display font-black text-lg tracking-tighter text-white uppercase italic">DEKU<span className="text-gold"> LOTTERY</span></span>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          {currentUser ? (
            <>
              <button 
                onClick={() => { playSound('click'); setIsDepositOpen(true); }}
                className="flex items-center gap-1.5 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gold transition-all"
              >
                <PlusCircle size={18} />
              </button>
              <div 
                className="bg-bg/50 border border-white/10 rounded-full px-3 py-1 flex items-center gap-2 group cursor-pointer" 
                onClick={() => { playSound('click'); setActiveGame(null); setActiveTab('profile'); }}
              >
                <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse" />
                <span className="text-xs font-black text-white">₹{currentUser.balance?.toLocaleString()}</span>
                <div className="w-6 h-6 rounded-full bg-surface flex items-center justify-center border border-white/10 overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.id}`} alt="User" />
                </div>
              </div>
            </>
          ) : (
            <button 
              onClick={() => handleOpenAuth('login')}
              className="px-4 py-2 bg-gold text-black rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-gold/20"
            >
              LOGIN
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-y-auto pb-24">
        <AnimatePresence mode="wait">
          {activeGame ? (
            <motion.div 
              key={`game-${activeGame}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="h-full flex flex-col"
            >
              {activeGame === 'avatar-fly' ? (
                <AviatorGameUI 
                  currentUserBalance={currentUser?.balance || 0}
                  onBalanceUpdate={(newBalance, updatedUser) => {
                    if (updatedUser) setCurrentUser(updatedUser);
                    else setCurrentUser((prev: any) => ({ ...prev, balance: newBalance }));
                  }} 
                  onUnauthorized={() => {
                    handleLogout();
                    handleOpenAuth('login');
                  }}
                />
              ) : (
                <div className="h-full flex flex-col">
                  {activeGame === 'number-hit' ? (
                     <div className="flex-1 min-h-[60vh]">
                        <NumberHitGameUI 
                          currentUserBalance={currentUser?.balance || 0}
                          currentUserPhone={currentUser?.phone || ''}
                          onBalanceUpdate={(newBalance, updatedUser) => {
                            if (updatedUser) setCurrentUser(updatedUser);
                            else setCurrentUser((prev: any) => ({ ...prev, balance: newBalance }));
                          }}
                          onUnauthorized={() => {
                            handleLogout();
                            handleOpenAuth('login');
                          }}
                        />
                     </div>
                  ) : activeGame === 'mines' ? (
                    <MinesGameUI 
                      currentUserBalance={currentUser?.balance || 0}
                      onBalanceUpdate={(newBalance, updatedUser) => {
                        if (updatedUser) setCurrentUser(updatedUser);
                        else setCurrentUser((prev: any) => ({ ...prev, balance: newBalance }));
                      }}
                      onUnauthorized={() => {
                        handleLogout();
                        handleOpenAuth('login');
                      }}
                    />
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                      <div className="w-20 h-20 bg-gold/10 rounded-full flex items-center justify-center border border-gold/20 animate-bounce">
                        <span className="text-3xl">🎮</span>
                      </div>
                      <h2 className="text-2xl font-black text-white uppercase italic">Coming Soon</h2>
                      <p className="text-muted text-sm max-w-xs">We're fine-tuning the odds for this game. Check back in a few moments.</p>
                      <div className="flex gap-3">
                        <button onClick={() => { playSound('click'); setActiveGame(null); }} className="px-6 py-2 bg-white/5 text-white rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10">Back to Lobby</button>
                        <button onClick={() => { playSound('click'); setIsRulesOpen(true); }} className="px-6 py-2 bg-gold text-black rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-gold/20">How to Play</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-4 space-y-8"
            >
              {activeTab === 'games' ? (
                <div className="space-y-6 pb-12 overflow-hidden">
                  <LiveWinsTicker />
                  <div className="bg-gradient-to-br from-gold/20 to-bg border border-gold/10 rounded-[2.5rem] p-8 relative overflow-hidden">
                    <div className="relative z-10 space-y-2">
                      <span className="text-[10px] font-black text-gold uppercase tracking-[0.3em]">PROMOTION</span>
                      <h1 className="text-4xl font-black italic tracking-tighter leading-none">CLAIM <span className="text-gold">₹50</span><br />WELCOME</h1>
                      <button onClick={() => { playSound('click'); handleClaimBonus(); }} className="mt-4 bg-gold text-black px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-gold/20">GET CASH NOW</button>
                    </div>
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <Trophy size={120} className="text-gold rotate-12" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div onClick={() => { playSound('click'); navigateToGame('number-hit'); }}>
                      <GameCard title="1-99 Number Hit" subtitle="Elite Guessing" icon={Hash} tag="92X MULTIPLIER" accent="gold" />
                    </div>
                    <div onClick={() => { playSound('click'); navigateToGame('avatar-fly'); }}>
                      <GameCard title="Avatar Fly" subtitle="Crash Win" icon={Plane} tag="HIGH SPEED" accent="green" />
                    </div>
                    <div onClick={() => { playSound('click'); navigateToGame('mines'); }}>
                      <GameCard title="Mines" subtitle="Strategic Treasure" icon={Gem} tag="POPULAR" accent="gold" />
                    </div>
                  </div>

                  <section className="space-y-4 pt-8">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-4 bg-gold rounded-full" />
                      <h2 className="text-xs font-black uppercase tracking-widest text-white">Live Activity</h2>
                    </div>
                    <div className="bg-card/50 rounded-3xl border border-white/5 overflow-hidden shadow-2xl">
                      <LiveLeaderboard />
                    </div>
                  </section>
                </div>
              ) : activeTab === 'referral' ? (
                <ReferralDashboard />
              ) : activeTab === 'events' ? (
                <Leaderboard />
              ) : activeTab === 'profile' ? (
                <ProfilePage 
                  user={currentUser} 
                  onLogout={handleLogout} 
                  onOpenWithdraw={() => setIsWithdrawOpen(true)}
                  onOpenDeposit={() => setIsDepositOpen(true)}
                  onUserUpdate={(updatedUser) => setCurrentUser(updatedUser)}
                />
              ) : (
                <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-8">
                   <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-4">
                      <User className="text-gold opacity-50" size={32} />
                   </div>
                   <h2 className="text-xl font-black uppercase text-white mb-2">24/7 Support</h2>
                   <p className="text-muted text-xs uppercase tracking-widest font-bold">
                     Contact us via Telegram @DEKULOTTERY_SUPPORT
                   </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Support Widgets */}
      <div className="fixed right-6 bottom-44 flex flex-col gap-3 z-[400]">
        <motion.a
          href="https://t.me/deku_lottery"
          target="_blank"
          whileHover={{ scale: 1.1, x: -5 }}
          whileTap={{ scale: 0.9 }}
          className="w-12 h-12 bg-[#0088cc] text-white rounded-full flex items-center justify-center shadow-xl shadow-blue-500/20 border-2 border-[#121214]"
        >
          <img src="https://upload.wikimedia.org/wikipedia/commons/8/82/Telegram_logo.svg" alt="Telegram" className="w-6 h-6 invert" />
        </motion.a>
        <motion.a
          href="https://wa.me/919876543210"
          target="_blank"
          whileHover={{ scale: 1.1, x: -5 }}
          whileTap={{ scale: 0.9 }}
          className="w-12 h-12 bg-[#25d366] text-white rounded-full flex items-center justify-center shadow-xl shadow-green-500/20 border-2 border-[#121214]"
        >
          <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" alt="WhatsApp" className="w-6 h-6" />
        </motion.a>
      </div>

      {/* Floating Chat Trigger */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsChatOpen(true)}
        className="fixed right-6 bottom-24 w-14 h-14 bg-[#25d366] text-white rounded-full flex items-center justify-center shadow-2xl z-[400] shadow-[#25d366]/30 border-4 border-[#121214]"
      >
        <MessageCircle size={28} />
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-[#121214] flex items-center justify-center">
            <span className="text-[8px] font-black">9+</span>
        </div>
      </motion.button>

      {/* Floating Bottom Nav Bar */}
      <footer className="fixed bottom-4 inset-x-4 h-16 bg-card/80 backdrop-blur-xl border border-white/10 rounded-2xl z-[150] flex items-center justify-between px-2 shadow-2xl overflow-hidden shadow-black">
        <NavButton active={!activeGame && activeTab === 'events'} onClick={() => { playSound('click'); setActiveGame(null); setActiveTab('events'); }} icon={Trophy} label="Board" />
        <NavButton active={isChatOpen} onClick={() => { playSound('click'); setIsChatOpen(!isChatOpen); }} icon={MessageCircle} label="Chat" />
        <NavButton active={!activeGame && activeTab === 'games'} onClick={() => { playSound('click'); setActiveGame(null); setActiveTab('games'); }} icon={Hash} label="Games" />
        <NavButton active={!activeGame && activeTab === 'referral'} onClick={() => { playSound('click'); setActiveGame(null); setActiveTab('referral'); }} icon={Share2} label="Refer" />
        <NavButton active={!activeGame && activeTab === 'profile'} onClick={() => { playSound('click'); setActiveGame(null); setActiveTab('profile'); }} icon={User} label="Profile" />
      </footer>

      <AppNotifications />
      <RebateAlerter user={currentUser} onClaimed={(u) => setCurrentUser(u)} />
      {currentUser && <LuckyWheel user={currentUser} onWin={(amt, u) => setCurrentUser(u)} />}
      <GlobalChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} currentUser={currentUser} />
      {!currentUser && <WelcomeBonusModal onClaim={handleClaimBonus} />}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} initialMode={authMode} onAuthSuccess={(user) => setCurrentUser(user)} />
      <WithdrawalModal 
        isOpen={isWithdrawOpen} 
        onClose={() => setIsWithdrawOpen(false)} 
        balance={currentUser?.balance || 0} 
        onSuccess={(newBalance) => setCurrentUser((prev: any) => ({ ...prev, balance: newBalance }))}
      />
      <DepositModal 
        isOpen={isDepositOpen} 
        onClose={() => setIsDepositOpen(false)} 
        onSuccess={(newBalance) => setCurrentUser((prev: any) => ({ ...prev, balance: newBalance }))}
      />
      <GameRulesModal 
        isOpen={isRulesOpen} 
        onClose={() => setIsRulesOpen(false)} 
        gameId="mines"
      />
    </div>
  );
}

const NavButton = ({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) => (
  <button onClick={onClick} className={`flex-1 flex flex-col items-center justify-center gap-1 transition-all h-full rounded-xl ${active ? 'bg-gold/10 font-black' : 'opacity-50 font-bold'}`}>
    <Icon size={18} className={active ? 'text-gold scale-110' : 'text-white'} />
    <span className={`text-[8px] uppercase tracking-widest ${active ? 'text-gold' : 'text-white'}`}>{label}</span>
  </button>
);
