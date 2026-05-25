import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store';
import { useTelegram } from '../hooks/useTelegram';

export default function SplashScreen() {
  const setScreen = useStore((s) => s.setScreen);
  const setTelegramUser = useStore((s) => s.setTelegramUser);
  const [showSubtext, setShowSubtext] = useState(false);
  const { user, isReady, isAdmin } = useTelegram();

  useEffect(() => {
    // Set Telegram user data in store
    if (isReady && user) {
      setTelegramUser(user.id, user.username || null);
    }
  }, [isReady, user, setTelegramUser]);

  useEffect(() => {
    const subTimer = setTimeout(() => setShowSubtext(true), 1200);
    const navTimer = setTimeout(() => setScreen('auth'), 3500);
    return () => {
      clearTimeout(subTimer);
      clearTimeout(navTimer);
    };
  }, [setScreen]);

  return (
    <div className="fixed inset-0 bg-deep-black flex flex-col items-center justify-center overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'url(/images/pyramid-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-deep-black via-deep-black/80 to-deep-black" />
      {/* Background particles */}
      <div className="particle-bg" />
      
      {/* Decorative pyramid lines */}
      <motion.div
        className="absolute top-1/4 left-1/2 -translate-x-1/2"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 0.1, scale: 1 }}
        transition={{ duration: 2, ease: 'easeOut' }}
      >
        <svg width="400" height="350" viewBox="0 0 400 350" fill="none">
          <path d="M200 20 L380 330 L20 330 Z" stroke="#FFD700" strokeWidth="1" />
          <path d="M200 80 L340 300 L60 300 Z" stroke="#00D4FF" strokeWidth="0.5" />
          <path d="M200 140 L300 270 L100 270 Z" stroke="#FFD700" strokeWidth="0.5" />
        </svg>
      </motion.div>

      {/* Main text */}
      <motion.div
        className="relative z-10 text-center px-6"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
      >
        <motion.h1
          className="font-[Orbitron] text-2xl sm:text-3xl md:text-4xl font-bold gold-gradient-text mb-4 tracking-wider"
          initial={{ opacity: 0, letterSpacing: '0.3em' }}
          animate={{ opacity: 1, letterSpacing: '0.15em' }}
          transition={{ duration: 2, ease: 'easeOut' }}
        >
          Приветствуем в проект
        </motion.h1>
        <motion.h2
          className="font-[Orbitron] text-4xl sm:text-5xl md:text-6xl font-black gold-gradient-text tracking-widest"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, delay: 0.5, ease: 'easeOut' }}
        >
          SHAHRUZ
        </motion.h2>
      </motion.div>

      {/* Telegram user greeting */}
      {user && (
        <motion.p
          className="relative z-10 text-neon-blue/80 text-sm mt-4 font-medium"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
        >
          Привет, {user.firstName}! 👋
        </motion.p>
      )}

      {/* Subtitle */}
      <motion.p
        className="relative z-10 text-neon-blue/60 text-sm mt-4 font-[Orbitron] tracking-[0.3em] uppercase"
        initial={{ opacity: 0 }}
        animate={{ opacity: showSubtext ? 0.6 : 0 }}
        transition={{ duration: 1 }}
      >
        Pyramid Game
      </motion.p>

      {/* Admin badge */}
      {isAdmin && (
        <motion.div
          className="absolute top-4 right-4 px-3 py-1 rounded-full bg-gold/20 border border-gold/40"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2 }}
        >
          <span className="text-gold text-xs font-bold">👑 ADMIN</span>
        </motion.div>
      )}

      {/* Bottom line */}
      <motion.div
        className="absolute bottom-16 left-1/2 -translate-x-1/2 h-[1px] bg-gradient-to-r from-transparent via-gold/50 to-transparent"
        initial={{ width: 0 }}
        animate={{ width: 200 }}
        transition={{ duration: 2, delay: 1, ease: 'easeOut' }}
      />

      {/* Loading dots */}
      <motion.div
        className="absolute bottom-8 flex gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-gold"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, delay: i * 0.2, repeat: Infinity }}
          />
        ))}
      </motion.div>
    </div>
  );
}
