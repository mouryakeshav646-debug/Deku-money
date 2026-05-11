import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, Check, Upload, User, Sparkles } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useSound } from '../lib/soundSystem';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  onUpdate: (updatedUser: any) => void;
}

const BOY_AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&hair=shortCombover',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Max&hair=shortCurly',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Jack&hair=dreadlocks',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Leo&hair=shaggy',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex&hair=shortFlat',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Ryan&hair=buzzCut',
];

const GIRL_AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna&hair=longButNotTooLong',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Zoe&hair=bob',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Mia&hair=curvy',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Ava&hair=straight02',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Ivy&hair=frida',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aria&hair=shavedSides',
];

export default function EditProfileModal({ isOpen, onClose, user, onUpdate }: EditProfileModalProps) {
  const { playSound } = useSound();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || '');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    playSound('confirm');
    try {
      const res = await apiFetch('/api/profile/update', {
        method: 'POST',
        body: JSON.stringify({ displayName, avatar: selectedAvatar })
      });
      const data = await res.json();
      if (res.ok) {
        onUpdate(data.user);
        onClose();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedAvatar(reader.result as string);
        setIsUploading(false);
        playSound('success');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-xl"
          />

          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg bg-card border border-white/10 rounded-[3rem] p-8 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Edit Profile</h3>
                <p className="text-[10px] font-bold text-muted uppercase tracking-widest mt-1">Customize your lucky identity</p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-muted hover:text-white transition-colors bg-white/5 rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-8">
              {/* Profile Pic Header */}
              <div className="flex flex-col items-center gap-4">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-[2rem] bg-white/5 border-2 border-gold/30 p-1 overflow-hidden">
                    <img 
                      src={selectedAvatar} 
                      alt="Avatar" 
                      className="w-full h-full object-cover rounded-[1.8rem]"
                    />
                  </div>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-2 -right-2 w-10 h-10 bg-gold text-black rounded-xl flex items-center justify-center shadow-lg shadow-gold/20 hover:scale-110 active:scale-95 transition-all"
                  >
                    <Camera size={18} />
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileUpload}
                  />
                </div>
              </div>

              {/* Display Name Input */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-white/50 uppercase tracking-widest ml-1">Display Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
                  <input 
                    type="text" 
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white font-bold outline-none focus:border-gold/50 transition-colors"
                    placeholder="Enter display name..."
                  />
                </div>
              </div>

              {/* Avatar Gallery */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={14} className="text-gold" />
                  <span className="text-[10px] font-black text-white/50 uppercase tracking-widest">Premium 3D Gallery</span>
                </div>
                
                <div className="space-y-6 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                  {/* Boys Section */}
                  <div className="space-y-2">
                    <p className="text-[8px] font-black text-muted uppercase tracking-[0.2em]">Boy Style</p>
                    <div className="grid grid-cols-6 gap-3">
                      {BOY_AVATARS.map((url, i) => (
                        <button 
                          key={i}
                          onClick={() => { setSelectedAvatar(url); playSound('click'); }}
                          className={`aspect-square rounded-xl bg-white/5 border transition-all overflow-hidden relative group ${selectedAvatar === url ? 'border-gold border-2 scale-105' : 'border-white/5 hover:border-white/20'}`}
                        >
                          <img src={url} alt={`Boy ${i}`} className="w-full h-full object-cover" />
                          {selectedAvatar === url && (
                            <div className="absolute inset-0 bg-gold/20 flex items-center justify-center">
                              <Check size={12} className="text-gold" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Girls Section */}
                  <div className="space-y-2">
                    <p className="text-[8px] font-black text-muted uppercase tracking-[0.2em]">Girl Style</p>
                    <div className="grid grid-cols-6 gap-3">
                      {GIRL_AVATARS.map((url, i) => (
                        <button 
                          key={i}
                          onClick={() => { setSelectedAvatar(url); playSound('click'); }}
                          className={`aspect-square rounded-xl bg-white/5 border transition-all overflow-hidden relative group ${selectedAvatar === url ? 'border-gold border-2 scale-105' : 'border-white/5 hover:border-white/20'}`}
                        >
                          <img src={url} alt={`Girl ${i}`} className="w-full h-full object-cover" />
                          {selectedAvatar === url && (
                            <div className="absolute inset-0 bg-gold/20 flex items-center justify-center">
                              <Check size={12} className="text-gold" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <button 
                onClick={handleSave}
                className="w-full py-4 bg-gold text-black rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-gold/20 active:scale-95 transition-all mt-4"
              >
                SAVE CHANGES
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
