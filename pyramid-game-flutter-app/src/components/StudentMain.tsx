import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store';
import { useTelegram } from '../hooks/useTelegram';

export default function StudentMain() {
  const getCurrentRoom = useStore((s) => s.getCurrentRoom);
  const getCurrentStudent = useStore((s) => s.getCurrentStudent);
  const students = useStore((s) => s.students);
  const setScreen = useStore((s) => s.setScreen);
  const setCurrentStudent = useStore((s) => s.setCurrentStudent);
  const setCurrentRoom = useStore((s) => s.setCurrentRoom);
  const subscribeToStudents = useStore((s) => s.subscribeToStudents);
  const currentRoomId = useStore((s) => s.currentRoomId);

  const { user, hapticImpact } = useTelegram();

  const room = getCurrentRoom();
  const student = getCurrentStudent();

  // Subscribe to real-time student updates
  useEffect(() => {
    if (currentRoomId) {
      const unsubscribe = subscribeToStudents(currentRoomId);
      return () => unsubscribe();
    }
  }, [currentRoomId, subscribeToStudents]);

  const handleLogout = () => {
    hapticImpact('light');
    setCurrentStudent(null);
    setCurrentRoom(null);
    setScreen('auth');
  };

  const handleMyPlace = () => {
    hapticImpact('medium');
    setScreen('rank-card');
  };

  const handleVoting = () => {
    hapticImpact('light');
    setScreen('voting');
  };

  if (!room || !student) {
    return (
      <div className="fixed inset-0 bg-deep-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/40">Сессия потеряна</p>
          <button onClick={handleLogout} className="btn-gold mt-4 text-sm">
            На главную
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-deep-black flex flex-col overflow-hidden">
      <div className="particle-bg" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-5 py-4 border-b border-dark-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold/20 to-neon-blue/10 flex items-center justify-center font-[Orbitron] font-bold text-gold text-sm">
            {student.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-white font-semibold text-sm">{student.name}</h1>
            <p className="text-white/30 text-xs">{room.login}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="px-3 py-2 rounded-xl bg-dark-surface text-white/40 text-xs hover:text-red-400 transition-colors"
        >
          Выйти
        </button>
      </div>

      {/* Telegram user info */}
      {user && student.telegramId === user.id && (
        <div className="relative z-10 px-5 py-2 bg-neon-blue/5 border-b border-neon-blue/10">
          <p className="text-neon-blue/60 text-xs text-center">
            ✓ Привязано к @{user.username || user.firstName}
          </p>
        </div>
      )}

      {/* Main content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6">
        {/* Pyramid decoration */}
        <motion.div
          className="mb-8"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <svg width="80" height="70" viewBox="0 0 80 70" fill="none">
            <path d="M40 5 L75 65 L5 65 Z" stroke="#FFD700" strokeWidth="1.5" fill="none" />
            <path d="M40 18 L65 56 L15 56 Z" stroke="#00D4FF" strokeWidth="0.8" fill="none" opacity="0.4" />
            <path d="M40 31 L55 48 L25 48 Z" stroke="#FFD700" strokeWidth="0.5" fill="none" opacity="0.6" />
          </svg>
        </motion.div>

        {/* My Place button */}
        <motion.button
          className="w-full max-w-xs relative group"
          onClick={handleMyPlace}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-gold/20 via-gold/10 to-gold/20 blur-xl group-hover:blur-2xl transition-all" />
          <div className="relative gold-border-glow rounded-2xl p-8 bg-gradient-to-br from-dark-card to-deep-black text-center">
            <motion.div
              className="text-5xl mb-4"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              👑
            </motion.div>
            <h2 className="font-[Orbitron] text-2xl font-bold gold-gradient-text mb-2 tracking-wider">
              МОЁ МЕСТО
            </h2>
            <p className="text-white/40 text-sm">Узнайте свой текущий ранг</p>
          </div>
        </motion.button>

        {/* Vote button */}
        <motion.button
          className="mt-6 w-full max-w-xs"
          onClick={handleVoting}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
        >
          <div className="neon-border rounded-2xl p-5 bg-gradient-to-br from-dark-card to-deep-black text-center">
            <div className="flex items-center justify-center gap-3">
              <span className="text-2xl">🗳️</span>
              <div className="text-left">
                <h3 className="font-[Orbitron] text-sm font-bold text-neon-blue tracking-wider">
                  ГОЛОСОВАНИЕ
                </h3>
                <p className="text-white/30 text-xs mt-0.5">
                  {student.hasVoted ? 'Вы уже проголосовали' : 'Распределите 5 голосов'}
                </p>
              </div>
            </div>
          </div>
        </motion.button>

        {/* Stats */}
        <motion.div
          className="mt-8 flex gap-6 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div>
            <p className="text-gold font-[Orbitron] text-xl font-bold">{student.votes}</p>
            <p className="text-white/30 text-xs mt-1">Голосов</p>
          </div>
          <div className="w-px bg-dark-border" />
          <div>
            <p className="text-neon-blue font-[Orbitron] text-xl font-bold">{students.length}</p>
            <p className="text-white/30 text-xs mt-1">В классе</p>
          </div>
        </motion.div>
      </div>

      {/* Bottom decoration */}
      <div className="relative z-10 pb-6 flex justify-center">
        <div className="h-px w-24 bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
      </div>
    </div>
  );
}
