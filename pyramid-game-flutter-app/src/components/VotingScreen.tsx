import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStore, StudentDoc } from '../store';
import { useTelegram } from '../hooks/useTelegram';

export default function VotingScreen() {
  const getCurrentRoom = useStore((s) => s.getCurrentRoom);
  const getCurrentStudent = useStore((s) => s.getCurrentStudent);
  const students = useStore((s) => s.students);
  const submitVotesAction = useStore((s) => s.submitVotes);
  const setScreen = useStore((s) => s.setScreen);
  const subscribeToStudents = useStore((s) => s.subscribeToStudents);
  const currentRoomId = useStore((s) => s.currentRoomId);
  const currentStudentId = useStore((s) => s.currentStudentId);
  const isLoading = useStore((s) => s.isLoading);

  const { hapticImpact, hapticNotification, hapticSelection } = useTelegram();

  const [votes, setVotes] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const room = getCurrentRoom();
  const student = getCurrentStudent();

  // Subscribe to real-time updates
  useEffect(() => {
    if (currentRoomId) {
      const unsubscribe = subscribeToStudents(currentRoomId);
      return () => unsubscribe();
    }
  }, [currentRoomId, subscribeToStudents]);

  const totalVotesUsed = useMemo(() => {
    return Object.values(votes).reduce((sum, v) => sum + v, 0);
  }, [votes]);

  const remainingVotes = 5 - totalVotesUsed;

  if (!room || !student) {
    return (
      <div className="fixed inset-0 bg-deep-black flex items-center justify-center">
        <p className="text-white/40">Сессия потеряна</p>
      </div>
    );
  }

  const otherStudents = students.filter((s: StudentDoc) => s.id !== currentStudentId);

  const addVote = (studentId: string) => {
    if (remainingVotes <= 0) return;
    hapticSelection();
    setVotes((prev) => ({
      ...prev,
      [studentId]: (prev[studentId] || 0) + 1,
    }));
  };

  const removeVote = (studentId: string) => {
    setVotes((prev) => {
      const current = prev[studentId] || 0;
      if (current <= 0) return prev;
      hapticSelection();
      const next = { ...prev };
      if (current === 1) {
        delete next[studentId];
      } else {
        next[studentId] = current - 1;
      }
      return next;
    });
  };

  const handleSubmit = async () => {
    if (totalVotesUsed === 0) return;
    hapticImpact('medium');
    await submitVotesAction(votes);
    setSubmitted(true);
    hapticNotification('success');
    setTimeout(() => setScreen('student-main'), 2000);
  };

  const handleBack = () => {
    hapticImpact('light');
    setScreen('student-main');
  };

  if (student.hasVoted || submitted) {
    return (
      <div className="fixed inset-0 bg-deep-black flex flex-col items-center justify-center">
        <div className="particle-bg" />
        <motion.div
          className="relative z-10 text-center px-6"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <motion.div
            className="text-6xl mb-6"
            animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            ✅
          </motion.div>
          <h2 className="font-[Orbitron] text-xl font-bold gold-gradient-text mb-2">
            Голос принят!
          </h2>
          <p className="text-white/40 text-sm">Ваши голоса записаны анонимно</p>
          <motion.button
            className="btn-gold mt-8 text-sm"
            onClick={() => setScreen('student-main')}
            whileTap={{ scale: 0.95 }}
          >
            Вернуться
          </motion.button>
        </motion.div>
      </div>
    );
  }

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
        <div className="flex-1">
          <h1 className="font-[Orbitron] text-sm font-bold gold-gradient-text">ГОЛОСОВАНИЕ</h1>
          <p className="text-white/30 text-xs">Анонимное распределение голосов</p>
        </div>
      </div>

      {/* Votes remaining */}
      <div className="relative z-10 px-5 py-3 border-b border-dark-border/50">
        <div className="flex items-center justify-between">
          <p className="text-white/50 text-sm">Осталось голосов:</p>
          <div className="flex gap-1.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <motion.div
                key={i}
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-[Orbitron] transition-colors ${
                  i < remainingVotes
                    ? 'bg-gold/20 text-gold border border-gold/30'
                    : 'bg-dark-surface text-white/20 border border-dark-border'
                }`}
                animate={i < remainingVotes ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 1, delay: i * 0.1, repeat: Infinity }}
              >
                ★
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Students list */}
      <div className="relative z-10 flex-1 overflow-y-auto px-5 py-4">
        <div className="space-y-2">
          {otherStudents.map((s: StudentDoc, index: number) => {
            const givenVotes = votes[s.id] || 0;
            return (
              <motion.div
                key={s.id}
                className={`card-dark rounded-xl p-4 flex items-center gap-3 transition-colors ${
                  givenVotes > 0 ? 'border-gold/30' : ''
                }`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold/10 to-neon-blue/5 flex items-center justify-center font-[Orbitron] font-bold text-gold/60 text-sm">
                  {s.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate text-sm">{s.name}</p>
                  {givenVotes > 0 && (
                    <motion.div
                      className="flex gap-0.5 mt-1"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      {Array.from({ length: givenVotes }).map((_, i) => (
                        <span key={i} className="text-gold text-xs">★</span>
                      ))}
                    </motion.div>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => removeVote(s.id)}
                    disabled={givenVotes <= 0}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg font-bold transition-colors ${
                      givenVotes > 0
                        ? 'bg-red-900/30 text-red-400 hover:bg-red-900/50'
                        : 'bg-dark-surface text-white/15 cursor-not-allowed'
                    }`}
                  >
                    −
                  </button>
                  <span className="w-7 text-center font-[Orbitron] text-sm text-white font-bold">
                    {givenVotes}
                  </span>
                  <button
                    onClick={() => addVote(s.id)}
                    disabled={remainingVotes <= 0}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg font-bold transition-colors ${
                      remainingVotes > 0
                        ? 'bg-gold/20 text-gold hover:bg-gold/30'
                        : 'bg-dark-surface text-white/15 cursor-not-allowed'
                    }`}
                  >
                    +
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Submit button */}
      <div className="relative z-10 px-5 py-4 border-t border-dark-border">
        <motion.button
          className={`w-full py-4 rounded-xl font-[Orbitron] text-sm font-bold tracking-wider transition-all flex items-center justify-center gap-2 ${
            totalVotesUsed > 0
              ? 'btn-gold'
              : 'bg-dark-surface text-white/20 cursor-not-allowed'
          }`}
          onClick={handleSubmit}
          disabled={totalVotesUsed === 0 || isLoading}
          whileTap={totalVotesUsed > 0 ? { scale: 0.98 } : {}}
        >
          {isLoading ? (
            <span className="inline-block w-5 h-5 border-2 border-deep-black/30 border-t-deep-black rounded-full animate-spin" />
          ) : (
            `ПОДТВЕРДИТЬ (${totalVotesUsed}/5 голосов)`
          )}
        </motion.button>
      </div>
    </div>
  );
}
