import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, RoomDoc, StudentDoc } from '../store';
import { useTelegram } from '../hooks/useTelegram';

function RankBadge({ rank }: { rank: string }) {
  const colors: Record<string, string> = {
    A: 'bg-rank-a text-deep-black',
    B: 'bg-rank-b text-deep-black',
    C: 'bg-rank-c text-deep-black',
    D: 'bg-rank-d text-white',
    F: 'bg-rank-f text-white',
  };
  return (
    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-[Orbitron] font-bold text-sm ${colors[rank] || 'bg-dark-surface text-white'}`}>
      {rank}
    </span>
  );
}

function RoomDetail({ room, onBack }: { room: RoomDoc; onBack: () => void }) {
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [studentName, setStudentName] = useState('');
  
  const students = useStore((s) => s.students);
  const addStudent = useStore((s) => s.addStudent);
  const deleteStudent = useStore((s) => s.deleteStudent);
  const promoteRank = useStore((s) => s.promoteRank);
  const demoteRank = useStore((s) => s.demoteRank);
  const subscribeToStudents = useStore((s) => s.subscribeToStudents);
  
  const { hapticImpact, hapticNotification, showConfirm } = useTelegram();

  // Subscribe to real-time student updates
  useEffect(() => {
    const unsubscribe = subscribeToStudents(room.id);
    return () => unsubscribe();
  }, [room.id, subscribeToStudents]);

  const handleAddStudent = async () => {
    if (studentName.trim()) {
      hapticImpact('light');
      await addStudent(room.id, studentName.trim());
      setStudentName('');
      setShowAddStudent(false);
      hapticNotification('success');
    }
  };

  const handleDeleteStudent = (student: StudentDoc) => {
    showConfirm(`Удалить ученика "${student.name}"?`, async (confirmed) => {
      if (confirmed) {
        hapticImpact('medium');
        await deleteStudent(room.id, student.id);
        hapticNotification('success');
      }
    });
  };

  const handlePromote = async (studentId: string) => {
    hapticImpact('light');
    await promoteRank(room.id, studentId);
  };

  const handleDemote = async (studentId: string) => {
    hapticImpact('light');
    await demoteRank(room.id, studentId);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-xl bg-dark-surface flex items-center justify-center text-white/60 hover:text-gold transition-colors"
        >
          ←
        </button>
        <div className="flex-1">
          <h2 className="font-[Orbitron] text-lg font-bold text-gold">{room.login}</h2>
          <p className="text-white/40 text-xs">Участники: {students.length}</p>
        </div>
        <motion.button
          className="px-4 py-2 rounded-xl bg-neon-blue/20 text-neon-blue text-sm font-medium border border-neon-blue/30"
          onClick={() => setShowAddStudent(true)}
          whileTap={{ scale: 0.95 }}
        >
          + Ученик
        </motion.button>
      </div>

      {/* Add student form */}
      <AnimatePresence>
        {showAddStudent && (
          <motion.div
            className="card-dark rounded-xl p-4 mb-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <p className="text-white/60 text-sm mb-3">Добавить ученика</p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Имя ученика"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="input-dark flex-1 py-3 text-sm"
                onKeyDown={(e) => e.key === 'Enter' && handleAddStudent()}
                autoFocus
              />
              <motion.button
                className="btn-gold px-4 py-2 text-sm"
                onClick={handleAddStudent}
                whileTap={{ scale: 0.95 }}
              >
                ✓
              </motion.button>
              <button
                className="px-4 py-2 rounded-xl bg-dark-surface text-white/40"
                onClick={() => { setShowAddStudent(false); setStudentName(''); }}
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Students list */}
      {students.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-white/30 text-4xl mb-3">👤</p>
          <p className="text-white/40 text-sm">Нет учеников</p>
          <p className="text-white/20 text-xs mt-1">Нажмите "+ Ученик" чтобы добавить</p>
        </div>
      ) : (
        <div className="space-y-2">
          {students.map((student: StudentDoc, index: number) => (
            <motion.div
              key={student.id}
              className="card-dark rounded-xl p-4 flex items-center gap-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <RankBadge rank={student.rank} />
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium truncate">{student.name}</p>
                <p className="text-white/30 text-xs">
                  Голоса: {student.votes} {student.hasVoted ? '• Проголосовал' : '• Не голосовал'}
                  {student.rankOverride ? ' • Ранг изменён' : ''}
                </p>
                {student.telegramUsername && (
                  <p className="text-neon-blue/50 text-xs">@{student.telegramUsername}</p>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handlePromote(student.id)}
                  className="w-8 h-8 rounded-lg bg-green-900/30 text-green-400 flex items-center justify-center hover:bg-green-900/50 transition-colors text-sm"
                  title="Повысить ранг"
                >
                  ▲
                </button>
                <button
                  onClick={() => handleDemote(student.id)}
                  className="w-8 h-8 rounded-lg bg-red-900/30 text-red-400 flex items-center justify-center hover:bg-red-900/50 transition-colors text-sm"
                  title="Понизить ранг"
                >
                  ▼
                </button>
                <button
                  onClick={() => handleDeleteStudent(student)}
                  className="w-8 h-8 rounded-lg bg-red-900/20 text-red-400/60 flex items-center justify-center hover:bg-red-900/40 hover:text-red-400 transition-colors text-xs"
                  title="Удалить"
                >
                  🗑
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default function AdminPanel() {
  const rooms = useStore((s) => s.rooms);
  const createRoom = useStore((s) => s.createRoom);
  const deleteRoom = useStore((s) => s.deleteRoom);
  const setScreen = useStore((s) => s.setScreen);
  const setAdminAuth = useStore((s) => s.setAdminAuth);
  const subscribeToRooms = useStore((s) => s.subscribeToRooms);

  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [newLogin, setNewLogin] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const { user, hapticImpact, hapticNotification, showConfirm } = useTelegram();

  // Subscribe to real-time room updates
  useEffect(() => {
    const unsubscribe = subscribeToRooms();
    return () => unsubscribe();
  }, [subscribeToRooms]);

  const handleCreateRoom = async () => {
    if (newLogin.trim() && newPassword.trim()) {
      hapticImpact('light');
      await createRoom(newLogin.trim(), newPassword.trim());
      setNewLogin('');
      setNewPassword('');
      setShowCreateRoom(false);
      hapticNotification('success');
    }
  };

  const handleDeleteRoom = (room: RoomDoc) => {
    showConfirm(`Удалить комнату "${room.login}"?`, async (confirmed) => {
      if (confirmed) {
        hapticImpact('medium');
        await deleteRoom(room.id);
        hapticNotification('success');
      }
    });
  };

  const handleLogout = () => {
    setAdminAuth(false);
    setScreen('auth');
  };

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);

  return (
    <div className="fixed inset-0 bg-deep-black flex flex-col overflow-hidden">
      <div className="particle-bg" />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-5 py-4 border-b border-dark-border">
        <div>
          <h1 className="font-[Orbitron] text-base font-bold gold-gradient-text">
            ADMIN PANEL
          </h1>
          <p className="text-white/30 text-xs">
            {user ? `@${user.username || user.firstName}` : 'Панель управления'}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-xl bg-dark-surface text-white/50 text-sm hover:text-red-400 transition-colors"
        >
          Выйти
        </button>
      </div>

      {/* Content */}
      <div className="relative z-10 flex-1 overflow-y-auto px-5 py-4">
        <AnimatePresence mode="wait">
          {selectedRoom ? (
            <RoomDetail
              key="detail"
              room={selectedRoom}
              onBack={() => setSelectedRoomId(null)}
            />
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Actions */}
              <div className="flex gap-2 mb-6">
                <motion.button
                  className="btn-gold flex-1 text-sm py-3 font-[Orbitron]"
                  onClick={() => setShowCreateRoom(true)}
                  whileTap={{ scale: 0.95 }}
                >
                  + Создать комнату
                </motion.button>
              </div>

              {/* Create room form */}
              <AnimatePresence>
                {showCreateRoom && (
                  <motion.div
                    className="card-dark rounded-xl p-5 mb-5"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <h3 className="text-gold text-sm font-bold mb-4 font-[Orbitron]">Новая комната</h3>
                    <div className="space-y-3">
                      <input
                        type="text"
                        placeholder="Логин комнаты"
                        value={newLogin}
                        onChange={(e) => setNewLogin(e.target.value)}
                        className="input-dark py-3 text-sm"
                        autoFocus
                      />
                      <input
                        type="text"
                        placeholder="Пароль комнаты"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="input-dark py-3 text-sm"
                        onKeyDown={(e) => e.key === 'Enter' && handleCreateRoom()}
                      />
                      <div className="flex gap-2">
                        <motion.button
                          className="btn-gold flex-1 py-3 text-sm"
                          onClick={handleCreateRoom}
                          whileTap={{ scale: 0.95 }}
                        >
                          Создать
                        </motion.button>
                        <button
                          className="flex-1 py-3 rounded-xl bg-dark-surface text-white/50 text-sm"
                          onClick={() => { setShowCreateRoom(false); setNewLogin(''); setNewPassword(''); }}
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Rooms list */}
              {rooms.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-5xl mb-4">🏠</p>
                  <p className="text-white/40">Нет комнат</p>
                  <p className="text-white/20 text-sm mt-1">Создайте первую комнату</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-white/30 text-xs font-[Orbitron] tracking-wider uppercase mb-2">
                    Комнаты ({rooms.length})
                  </p>
                  {rooms.map((room: RoomDoc, index: number) => (
                    <motion.div
                      key={room.id}
                      className="card-dark rounded-xl p-4 cursor-pointer hover:border-gold/40 transition-colors"
                      onClick={() => setSelectedRoomId(room.id)}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-gold text-lg">▲</span>
                            <h3 className="text-white font-semibold truncate">{room.login}</h3>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-white/30">
                            <span>Пароль: {room.password}</span>
                            <span>•</span>
                            <span>{room.votingOpen ? '🟢 Голосование открыто' : '🔴 Закрыто'}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteRoom(room);
                            }}
                            className="w-9 h-9 rounded-lg bg-red-900/20 text-red-400/60 flex items-center justify-center hover:bg-red-900/40 hover:text-red-400 transition-colors"
                          >
                            🗑
                          </button>
                          <span className="text-white/20 text-lg">›</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
