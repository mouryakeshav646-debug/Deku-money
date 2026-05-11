import React, { useState, useEffect, createContext, useContext, useCallback } from 'react';

interface SoundContextType {
  isMuted: boolean;
  notificationsEnabled: boolean;
  toggleMute: () => void;
  toggleNotifications: () => void;
  playSound: (soundName: keyof typeof SOUND_URLS) => void;
}

const SOUND_URLS = {
  click: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
  engine: 'https://assets.mixkit.co/active_storage/sfx/123/123-preview.mp3',
  crash: 'https://assets.mixkit.co/active_storage/sfx/124/124-preview.mp3',
  success: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3',
  tick: 'https://assets.mixkit.co/active_storage/sfx/2544/2544-preview.mp3',
  notification: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3',
};

const SoundContext = createContext<SoundContextType | undefined>(undefined);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [isMuted, setIsMuted] = useState(() => {
    const saved = localStorage.getItem('isMuted');
    return saved ? JSON.parse(saved) : false;
  });

  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    const saved = localStorage.getItem('notificationsEnabled');
    return saved ? JSON.parse(saved) : true;
  });

  const [audioElements, setAudioElements] = useState<Record<string, HTMLAudioElement>>({});

  useEffect(() => {
    const elements: Record<string, HTMLAudioElement> = {};
    Object.entries(SOUND_URLS).forEach(([name, url]) => {
      const audio = new Audio(url);
      audio.preload = 'auto';
      if (name === 'engine') audio.loop = true;
      elements[name] = audio;
    });
    setAudioElements(elements);
  }, []);

  useEffect(() => {
    localStorage.setItem('isMuted', JSON.stringify(isMuted));
  }, [isMuted]);

  useEffect(() => {
    localStorage.setItem('notificationsEnabled', JSON.stringify(notificationsEnabled));
  }, [notificationsEnabled]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev: boolean) => !prev);
    // Stop all looping sounds if muting
    if (!isMuted) {
       Object.values(audioElements).forEach((audio: HTMLAudioElement) => {
         if (audio.loop) {
            audio.pause();
            audio.currentTime = 0;
         }
       });
    }
  }, [isMuted, audioElements]);

  const toggleNotifications = useCallback(() => {
    setNotificationsEnabled((prevValue: boolean) => !prevValue);
  }, []);

  const playSound = useCallback((soundName: keyof typeof SOUND_URLS) => {
    if (isMuted) return;
    const audio = audioElements[soundName];
    if (audio) {
      // For non-looping sounds, reset to start if already playing
      if (!audio.loop) {
        audio.currentTime = 0;
      }
      audio.play().catch(e => console.warn('Audio play failed', e));
    }
  }, [isMuted, audioElements]);

  return (
    <SoundContext.Provider value={{ 
      isMuted, 
      notificationsEnabled, 
      toggleMute, 
      toggleNotifications, 
      playSound
    }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const context = useContext(SoundContext);
  if (context === undefined) {
    throw new Error('useSound must be used within a SoundProvider');
  }
  return context;
}
