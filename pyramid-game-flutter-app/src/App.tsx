import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from './store';
import { useTelegram } from './hooks/useTelegram';
import SplashScreen from './components/SplashScreen';
import AuthScreen from './components/AuthScreen';
import AdminPanel from './components/AdminPanel';
import StudentSelect from './components/StudentSelect';
import StudentMain from './components/StudentMain';
import VotingScreen from './components/VotingScreen';
import RankCard from './components/RankCard';

const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

const pageTransition = {
  duration: 0.4,
  ease: 'easeInOut' as const,
};

export default function App() {
  const currentScreen = useStore((s) => s.currentScreen);
  const setTelegramUser = useStore((s) => s.setTelegramUser);
  const { user, isReady, backButton } = useTelegram();

  // Initialize Telegram user data
  useEffect(() => {
    if (isReady && user) {
      setTelegramUser(user.id, user.username || null);
    }
  }, [isReady, user, setTelegramUser]);

  // Handle Telegram back button
  useEffect(() => {
    if (!backButton) return;

    const showBackButton = ['admin', 'student-select', 'student-main', 'voting', 'rank-card'].includes(currentScreen);

    if (showBackButton) {
      backButton.show();
    } else {
      backButton.hide();
    }

    const handleBack = () => {
      const setScreen = useStore.getState().setScreen;
      const setCurrentRoom = useStore.getState().setCurrentRoom;
      const setCurrentStudent = useStore.getState().setCurrentStudent;

      switch (currentScreen) {
        case 'admin':
          setScreen('auth');
          break;
        case 'student-select':
          setCurrentRoom(null);
          setScreen('auth');
          break;
        case 'student-main':
          setCurrentStudent(null);
          setScreen('student-select');
          break;
        case 'voting':
        case 'rank-card':
          setScreen('student-main');
          break;
      }
    };

    backButton.onClick(handleBack);

    return () => {
      backButton.offClick(handleBack);
    };
  }, [currentScreen, backButton]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return <SplashScreen key="splash" />;
      case 'auth':
        return <AuthScreen key="auth" />;
      case 'admin':
        return <AdminPanel key="admin" />;
      case 'student-select':
        return <StudentSelect key="student-select" />;
      case 'student-main':
        return <StudentMain key="student-main" />;
      case 'voting':
        return <VotingScreen key="voting" />;
      case 'rank-card':
        return <RankCard key="rank-card" />;
      default:
        return <SplashScreen key="splash" />;
    }
  };

  return (
    <div className="w-full h-full bg-deep-black overflow-hidden">
      {/* Loading overlay */}
      {!isReady && (
        <div className="fixed inset-0 bg-deep-black flex items-center justify-center z-[200]">
          <div className="text-center">
            <motion.div
              className="w-12 h-12 border-2 border-gold/30 border-t-gold rounded-full mx-auto mb-4"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
            <p className="text-gold/60 text-sm font-[Orbitron]">Загрузка...</p>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={pageTransition}
          className="w-full h-full"
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
