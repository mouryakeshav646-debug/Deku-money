import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, X, Check, CheckCheck, Landmark } from 'lucide-react';
import { socket } from '../lib/socket';

interface GlobalChatProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: any;
}

export default function GlobalChat({ isOpen, onClose, currentUser }: GlobalChatProps) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [onlineCount, setOnlineCount] = useState(1458);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    socket.on('init', (data) => {
      setMessages(data.chatHistory);
      setOnlineCount(data.onlineCount);
    });

    socket.on('chat:message', (msg) => {
      setMessages(prev => [...prev.slice(-49), msg]);
    });

    socket.on('game_tick', (data) => {
      setOnlineCount(data.onlineCount);
    });

    return () => {
      socket.off('init');
      socket.off('chat:message');
      socket.off('game_tick');
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const sendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    socket.emit('chat:message', {
      userId: currentUser?.id || 'Guest',
      user: currentUser?.id || 'Guest',
      message: input,
      socketId: socket.id
    });
    setInput('');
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
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[250]"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-[400px] bg-[#1c1c1e] z-[300] flex flex-col shadow-2xl border-l border-white/10"
          >
            {/* iOS Style Header */}
            <div className="pt-12 pb-4 px-6 bg-[#2c2c2e]/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold to-orange-500 flex items-center justify-center font-black text-xs text-black">
                    LS
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-neon-green rounded-full border-2 border-[#1c1c1e]" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">Lobby Chat</h3>
                  <p className="text-[10px] text-neon-green font-bold uppercase tracking-widest">{onlineCount} Online Now</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center bg-white/5 rounded-full text-white/50 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Chat Body with iOS Background */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0a0a0a] relative"
              style={{
                backgroundImage: 'radial-gradient(#ffffff05 1px, transparent 0)',
                backgroundSize: '24px 24px'
              }}
            >
              <div className="flex justify-center mb-6">
                <div className="bg-[#1c1c1e]/60 backdrop-blur-md px-3 py-1 rounded-lg border border-white/5">
                  <p className="text-[9px] font-black text-muted uppercase tracking-[0.2em]">Today</p>
                </div>
              </div>

              {messages.map((msg) => {
                const isMe = (currentUser?.id && msg.userId === currentUser.id) || (!currentUser && msg.socketId === socket.id);
                const isAdmin = msg.user === 'Admin';

                return (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    key={msg.id} 
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      {!isMe && !isAdmin && (
                        <span className="text-[9px] font-black text-muted/60 uppercase tracking-widest mb-1 ml-2">
                          {msg.user}
                        </span>
                      )}
                      {isAdmin && (
                        <span className="text-[9px] font-black text-gold uppercase tracking-widest mb-1 ml-2 flex items-center gap-1">
                          <Landmark size={8} /> SYSTEM
                        </span>
                      )}
                      
                      <div className={`relative px-4 py-2.5 rounded-[1.25rem] shadow-lg transition-all ${
                        isMe 
                        ? 'bg-[#007aff] text-white rounded-tr-none' 
                        : isAdmin
                        ? 'bg-gold/10 border border-gold/20 text-gold rounded-tl-none'
                        : 'bg-[#2c2c2e] text-white rounded-tl-none'
                      }`}>
                        <p className="text-sm font-medium leading-relaxed tracking-tight">{msg.message}</p>
                        <div className={`flex items-center gap-1.5 mt-1 ${isMe ? 'justify-end' : 'justify-start opacity-40'}`}>
                          <span className="text-[8px] font-bold uppercase">{msg.time}</span>
                          {isMe && <CheckCheck size={10} className="text-white/60" />}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* iOS Style Input Area */}
            <div className="p-4 pb-8 bg-[#1c1c1e]/90 backdrop-blur-2xl border-t border-white/5">
              <form onSubmit={sendMessage} className="flex items-center gap-2">
                <div className="flex-1 relative group">
                  <input 
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Message"
                    className="w-full bg-white/5 border border-white/5 rounded-full py-3 px-5 text-sm font-medium text-white outline-none focus:bg-white/10 transition-all placeholder:text-white/20"
                  />
                </div>
                <motion.button 
                  whileTap={{ scale: 0.9 }}
                  type="submit"
                  disabled={!input.trim()}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    input.trim() ? 'bg-[#007aff] text-white' : 'bg-white/5 text-white/20'
                  }`}
                >
                  <Send size={18} />
                </motion.button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
