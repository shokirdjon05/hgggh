import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStore, StudentDoc } from '../store';
import { useTelegram } from '../hooks/useTelegram';

export default function StudentSelect() {
  const getCurrentRoom = useStore((s) => s.getCurrentRoom);
  const students = useStore((s) => s.students);
  const selectStudent = useStore((s) => s.selectStudent);
  const setScreen = useStore((s) => s.setScreen);
  const setCurrentRoom = useStore((s) => s.setCurrentRoom);
  const subscribeToStudents = useStore((s) => s.subscribeToStudents);
  const currentRoomId = useStore((s) => s.currentRoomId);

  const { user, hapticImpact, hapticSelection } = useTelegram();

  const room = getCurrentRoom();

  // Subscribe to real-time student updates
  useEffect(() => {
    if (currentRoomId) {
      const unsubscribe = subscribeToStudents(currentRoomId);
      return () => unsubscribe();
    }
  }, [currentRoomId, subscribeToStudents]);

  // Auto-select student if already bound to Telegram user
  useEffect(() => {
    if (user && students.length > 0) {
      const boundStudent = students.find((s: StudentDoc) => s.telegramId === user.id);
      if (boundStudent) {
        selectStudent(boundStudent.id);
      }
    }
  }, [user, students, selectStudent]);

  const handleBack = () => {
    hapticImpact('light');
    setCurrentRoom(null);
    setScreen('auth');
  };

  if (!room) {
    return (
      <div className="fixed inset-0 bg-deep-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/40">Комната не найдена</p>
          <button onClick={handleBack} className="btn-gold mt-4 text-sm">
            Назад
          </button>
        </div>
      </div>
    );
  }

  const handleSelectStudent = async (studentId: string) => {
    hapticSelection();
    await selectStudent(studentId);
  };

  return (
    <div className="fixed inset-0 bg-deep-black flex flex-col overflow-hidden">
      <div className="particle-bg" />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-3 px-5 py-4 border-b border-dark-border">
        <button
          onClick={handleBack}
          className="w-10 h-10 rounded-xl bg-dark-surface flex items-center justify-center text-white/60 hover:text-gold transition-colors"
        >
          ←
        </button>
        <div>
          <h1 className="font-[Orbitron] text-base font-bold gold-gradient-text">
            {room.login}
          </h1>
          <p className="text-white/30 text-xs">Выберите своё имя</p>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex-1 overflow-y-auto px-5 py-6">
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <svg width="48" height="42" viewBox="0 0 60 52" fill="none" className="mx-auto mb-3">
              <path d="M30 2 L58 50 L2 50 Z" stroke="#FFD700" strokeWidth="2" fill="none" />
              <path d="M30 15 L48 44 L12 44 Z" stroke="#00D4FF" strokeWidth="1" fill="none" opacity="0.5" />
            </svg>
          </motion.div>
          <p className="text-white/40 text-sm">Кто вы?</p>
          {user && (
            <p className="text-neon-blue/50 text-xs mt-1">
              Telegram: @{user.username || user.firstName}
            </p>
          )}
        </motion.div>

        {students.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-white/30 text-4xl mb-3">😔</p>
            <p className="text-white/40 text-sm">В этой комнате пока нет учеников</p>
            <p className="text-white/20 text-xs mt-1">Обратитесь к администратору</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {students.map((student: StudentDoc, index: number) => {
              const isBound = student.telegramId === user?.id;
              const isBoundToOther = student.telegramId && student.telegramId !== user?.id;
              
              return (
                <motion.button
                  key={student.id}
                  className={`card-dark rounded-xl p-4 flex items-center gap-4 text-left transition-all w-full ${
                    isBound 
                      ? 'border-gold/50 bg-gold/5' 
                      : isBoundToOther 
                        ? 'opacity-50 cursor-not-allowed' 
                        : 'hover:border-gold/40'
                  }`}
                  onClick={() => !isBoundToOther && handleSelectStudent(student.id)}
                  disabled={!!isBoundToOther}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.06 }}
                  whileTap={!isBoundToOther ? { scale: 0.97 } : {}}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-[Orbitron] font-bold text-sm ${
                    isBound 
                      ? 'bg-gradient-to-br from-gold/30 to-gold/10 text-gold' 
                      : 'bg-gradient-to-br from-gold/20 to-neon-blue/10 text-gold/70'
                  }`}>
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-white font-medium truncate">{student.name}</p>
                      {isBound && (
                        <span className="text-xs text-gold bg-gold/10 px-2 py-0.5 rounded-full">Это вы</span>
                      )}
                    </div>
                    <p className="text-white/30 text-xs">
                      {student.hasVoted ? '✓ Уже проголосовал' : '○ Готов к голосованию'}
                      {isBoundToOther && student.telegramUsername && ` • @${student.telegramUsername}`}
                    </p>
                  </div>
                  {!isBoundToOther && <span className="text-gold/40 text-lg">›</span>}
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
