import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStore, RankType, StudentDoc } from '../store';
import { useTelegram } from '../hooks/useTelegram';

const rankConfig: Record<RankType, {
  label: string;
  subtitle: string;
  emoji: string;
  gradient: string;
  glow: string;
  textColor: string;
  borderColor: string;
  bgGlow: string;
  description: string;
}> = {
  A: {
    label: 'Ранг A',
    subtitle: 'Элита',
    emoji: '👑',
    gradient: 'from-yellow-400 via-yellow-500 to-amber-600',
    glow: 'rgba(255, 215, 0, 0.4)',
    textColor: 'text-yellow-400',
    borderColor: 'border-yellow-400/50',
    bgGlow: 'bg-yellow-400/5',
    description: 'Вы на вершине пирамиды. Ваше влияние неоспоримо.',
  },
  B: {
    label: 'Ранг B',
    subtitle: 'Привилегированный',
    emoji: '⭐',
    gradient: 'from-gray-300 via-gray-400 to-gray-500',
    glow: 'rgba(192, 192, 192, 0.4)',
    textColor: 'text-gray-300',
    borderColor: 'border-gray-300/50',
    bgGlow: 'bg-gray-300/5',
    description: 'Высокое положение. Вас уважают и ценят.',
  },
  C: {
    label: 'Ранг C',
    subtitle: 'Обычный',
    emoji: '🔷',
    gradient: 'from-amber-600 via-amber-700 to-orange-800',
    glow: 'rgba(205, 127, 50, 0.4)',
    textColor: 'text-amber-500',
    borderColor: 'border-amber-500/50',
    bgGlow: 'bg-amber-500/5',
    description: 'Средний уровень. Всё в ваших руках.',
  },
  D: {
    label: 'Ранг D',
    subtitle: 'Низкий',
    emoji: '⚠️',
    gradient: 'from-red-500 via-red-600 to-red-700',
    glow: 'rgba(255, 68, 68, 0.4)',
    textColor: 'text-red-400',
    borderColor: 'border-red-400/50',
    bgGlow: 'bg-red-400/5',
    description: 'Низкий рейтинг. Время менять стратегию.',
  },
  F: {
    label: 'Ранг F',
    subtitle: 'Изгнанник',
    emoji: '💀',
    gradient: 'from-red-800 via-red-900 to-black',
    glow: 'rgba(139, 0, 0, 0.4)',
    textColor: 'text-red-700',
    borderColor: 'border-red-700/50',
    bgGlow: 'bg-red-700/5',
    description: 'Самый низ пирамиды. Борьба только начинается.',
  },
};

export default function RankCard() {
  const getCurrentRoom = useStore((s) => s.getCurrentRoom);
  const getCurrentStudent = useStore((s) => s.getCurrentStudent);
  const students = useStore((s) => s.students);
  const setScreen = useStore((s) => s.setScreen);
  const subscribeToStudents = useStore((s) => s.subscribeToStudents);
  const currentRoomId = useStore((s) => s.currentRoomId);

  const { hapticImpact, hapticNotification } = useTelegram();

  const room = getCurrentRoom();
  const student = getCurrentStudent();

  // Subscribe to real-time updates
  useEffect(() => {
    if (currentRoomId) {
      const unsubscribe = subscribeToStudents(currentRoomId);
      return () => unsubscribe();
    }
  }, [currentRoomId, subscribeToStudents]);

  // Haptic feedback when rank is shown
  useEffect(() => {
    if (student) {
      if (student.rank === 'A') {
        hapticNotification('success');
      } else if (student.rank === 'F') {
        hapticNotification('error');
      } else {
        hapticImpact('medium');
      }
    }
  }, [student?.rank]);

  if (!room || !student) {
    return (
      <div className="fixed inset-0 bg-deep-black flex items-center justify-center">
        <p className="text-white/40">Данные не найдены</p>
      </div>
    );
  }

  const config = rankConfig[student.rank];

  // Calculate position in class
  const sortedStudents = [...students].sort((a: StudentDoc, b: StudentDoc) => b.votes - a.votes);
  const position = sortedStudents.findIndex((s: StudentDoc) => s.id === student.id) + 1;

  const handleBack = () => {
    hapticImpact('light');
    setScreen('student-main');
  };

  return (
    <div className="fixed inset-0 bg-deep-black flex flex-col items-center justify-center overflow-hidden">
      <div className="particle-bg" />

      {/* Back button */}
      <motion.button
        className="absolute top-5 left-5 z-20 w-10 h-10 rounded-xl bg-dark-surface flex items-center justify-center text-white/60 hover:text-gold transition-colors"
        onClick={handleBack}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        ←
      </motion.button>

      {/* Rank card */}
      <motion.div
        className="relative z-10 w-full max-w-sm px-6"
        initial={{ opacity: 0, scale: 0.6, rotateY: 90 }}
        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Card glow */}
        <div
          className="absolute inset-0 rounded-3xl blur-3xl opacity-30"
          style={{ background: config.glow }}
        />

        {/* Main card */}
        <div className={`relative rounded-3xl p-[1px] bg-gradient-to-br ${config.gradient}`}>
          <div className="rounded-3xl bg-gradient-to-br from-dark-card via-deep-black to-dark-card p-8 text-center">
            {/* Top decoration */}
            <div className="flex justify-center mb-2">
              <svg width="40" height="35" viewBox="0 0 60 52" fill="none">
                <path d="M30 2 L58 50 L2 50 Z" stroke="currentColor" strokeWidth="1.5" fill="none" className={config.textColor} />
              </svg>
            </div>
            <p className="text-white/30 text-xs font-[Orbitron] tracking-[0.3em] uppercase mb-6">
              Pyramid Game
            </p>

            {/* Emoji */}
            <motion.div
              className="text-7xl mb-4"
              animate={{ scale: [1, 1.15, 1], y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              {config.emoji}
            </motion.div>

            {/* Rank letter */}
            <motion.h1
              className={`font-[Orbitron] text-8xl font-black ${config.textColor} mb-2`}
              initial={{ opacity: 0, scale: 2 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.6, ease: 'easeOut' }}
              style={{ textShadow: `0 0 40px ${config.glow}` }}
            >
              {student.rank}
            </motion.h1>

            <motion.h2
              className={`font-[Orbitron] text-lg font-bold ${config.textColor} mb-1 tracking-wider`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {config.subtitle}
            </motion.h2>

            <motion.p
              className="text-white/40 text-sm leading-relaxed mb-6 max-w-[240px] mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              {config.description}
            </motion.p>

            {/* Divider */}
            <div className={`h-px bg-gradient-to-r from-transparent via-current to-transparent ${config.textColor} opacity-20 mb-6`} />

            {/* Stats */}
            <motion.div
              className="flex justify-center gap-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
            >
              <div>
                <p className={`font-[Orbitron] text-2xl font-bold ${config.textColor}`}>
                  {student.votes}
                </p>
                <p className="text-white/30 text-xs mt-1">Голосов</p>
              </div>
              <div className="w-px bg-white/10" />
              <div>
                <p className={`font-[Orbitron] text-2xl font-bold ${config.textColor}`}>
                  #{position}
                </p>
                <p className="text-white/30 text-xs mt-1">Место</p>
              </div>
            </motion.div>

            {/* Student name */}
            <motion.div
              className="mt-6 pt-4 border-t border-white/5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
            >
              <p className="text-white/50 text-sm font-medium">{student.name}</p>
              <p className="text-white/20 text-xs mt-0.5">{room.login}</p>
              {student.rankOverride && (
                <p className="text-neon-blue/40 text-xs mt-1">✦ Ранг установлен администратором</p>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Back button at bottom */}
      <motion.button
        className="relative z-10 mt-8 px-8 py-3 rounded-xl bg-dark-surface text-white/40 text-sm font-medium hover:text-white/60 transition-colors"
        onClick={handleBack}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        whileTap={{ scale: 0.95 }}
      >
        Вернуться назад
      </motion.button>
    </div>
  );
}
