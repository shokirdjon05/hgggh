import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store';
import { useTelegram } from '../hooks/useTelegram';

export default function AuthScreen() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showAdminDialog, setShowAdminDialog] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  
  const loginToRoom = useStore((s) => s.loginToRoom);
  const setScreen = useStore((s) => s.setScreen);
  const setAdminAuth = useStore((s) => s.setAdminAuth);
  const isLoading = useStore((s) => s.isLoading);
  
  const { user, isAdmin, hapticImpact, hapticNotification } = useTelegram();

  const handleLogin = async () => {
    if (!login.trim() || !password.trim()) {
      setError('Введите логин и пароль');
      hapticNotification('error');
      return;
    }
    hapticImpact('light');
    const room = await loginToRoom(login.trim(), password.trim());
    if (!room) {
      setError('Неверный логин или пароль');
      hapticNotification('error');
    } else {
      hapticNotification('success');
    }
  };

  const handleAdminLogin = () => {
    if (adminPassword === 'Shahruz2026Admin') {
      setAdminAuth(true);
      setShowAdminDialog(false);
      setAdminPassword('');
      setAdminError('');
      setScreen('admin');
      hapticNotification('success');
    } else {
      setAdminError('Неверный мастер-пароль');
      hapticNotification('error');
    }
  };

  const openAdminDialog = () => {
    hapticImpact('medium');
    setShowAdminDialog(true);
  };

  return (
    <div className="fixed inset-0 bg-deep-black flex flex-col items-center justify-center overflow-hidden">
      <div className="particle-bg" />

      {/* Admin key button */}
      <motion.button
        className="absolute top-6 right-6 z-50 text-3xl cursor-pointer select-none"
        onClick={openAdminDialog}
        whileHover={{ scale: 1.2, rotate: 15 }}
        whileTap={{ scale: 0.9 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        title="Вход для администратора"
      >
        🔑
      </motion.button>

      {/* Admin badge for recognized admins */}
      {isAdmin && (
        <motion.div
          className="absolute top-6 left-6 px-3 py-1.5 rounded-xl bg-gold/10 border border-gold/30"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-gold text-xs font-bold">👑 @{user?.username}</p>
        </motion.div>
      )}

      {/* Main content */}
      <motion.div
        className="relative z-10 w-full max-w-sm px-6"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        {/* Header */}
        <div className="text-center mb-10">
          <motion.div
            className="inline-block mb-4"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <svg width="60" height="52" viewBox="0 0 60 52" fill="none" className="mx-auto">
              <path d="M30 2 L58 50 L2 50 Z" stroke="#FFD700" strokeWidth="2" fill="none" />
              <path d="M30 15 L48 44 L12 44 Z" stroke="#00D4FF" strokeWidth="1" fill="none" opacity="0.5" />
            </svg>
          </motion.div>
          <h1 className="font-[Orbitron] text-xl font-bold gold-gradient-text tracking-wider mb-2">
            PYRAMID GAME
          </h1>
          <p className="text-white/40 text-sm">Вход для учеников</p>
          {user && (
            <p className="text-neon-blue/60 text-xs mt-2">
              Вы вошли как {user.firstName}
            </p>
          )}
        </div>

        {/* Form */}
        <div className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Логин комнаты"
              value={login}
              onChange={(e) => { setLogin(e.target.value); setError(''); }}
              className="input-dark"
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Пароль"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              className="input-dark"
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                className="text-red-400 text-sm text-center"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <motion.button
            className="btn-gold w-full text-base font-[Orbitron] tracking-wider flex items-center justify-center gap-2"
            onClick={handleLogin}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="inline-block w-5 h-5 border-2 border-deep-black/30 border-t-deep-black rounded-full animate-spin" />
            ) : (
              'ВОЙТИ'
            )}
          </motion.button>
        </div>

        {/* Bottom decoration */}
        <div className="mt-10 flex justify-center">
          <div className="h-[1px] w-32 bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
        </div>
        <p className="text-white/20 text-xs text-center mt-4 font-[Orbitron] tracking-widest">
          ПРОЕКТ SHAHRUZ
        </p>
      </motion.div>

      {/* Admin Dialog */}
      <AnimatePresence>
        {showAdminDialog && (
          <motion.div
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAdminDialog(false)}
          >
            <motion.div
              className="card-dark rounded-2xl p-6 w-full max-w-sm"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center mb-6">
                <span className="text-4xl mb-3 block">🔐</span>
                <h2 className="font-[Orbitron] text-lg font-bold gold-gradient-text">
                  Панель Администратора
                </h2>
                <p className="text-white/40 text-sm mt-1">Введите мастер-пароль</p>
              </div>

              <input
                type="password"
                placeholder="Мастер-пароль"
                value={adminPassword}
                onChange={(e) => { setAdminPassword(e.target.value); setAdminError(''); }}
                className="input-dark mb-4"
                onKeyDown={(e) => e.key === 'Enter' && handleAdminLogin()}
                autoFocus
              />

              <AnimatePresence>
                {adminError && (
                  <motion.p
                    className="text-red-400 text-sm text-center mb-3"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {adminError}
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="flex gap-3">
                <button
                  className="flex-1 py-3 rounded-xl bg-dark-surface text-white/60 font-medium hover:bg-dark-border transition-colors"
                  onClick={() => { setShowAdminDialog(false); setAdminPassword(''); setAdminError(''); }}
                >
                  Отмена
                </button>
                <motion.button
                  className="flex-1 btn-gold text-sm py-3"
                  onClick={handleAdminLogin}
                  whileTap={{ scale: 0.95 }}
                >
                  Войти
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
