import { useEffect, useState, useCallback } from 'react';

// Admin credentials
const ADMIN_ID = 8692969555;
const ADMIN_USERNAME = 'kvonyeon';

export interface TelegramUser {
  id: number;
  firstName: string;
  lastName?: string;
  username?: string;
  languageCode?: string;
  isPremium?: boolean;
  photoUrl?: string;
}

export function useTelegram() {
  const [isReady, setIsReady] = useState(false);
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isTelegramEnv, setIsTelegramEnv] = useState(false);

  const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;

  useEffect(() => {
    if (tg) {
      setIsTelegramEnv(true);
      
      // Initialize Telegram WebApp
      tg.ready();
      tg.expand();
      
      // Set dark theme
      tg.setHeaderColor('#0D0D0D');
      tg.setBackgroundColor('#0D0D0D');
      
      // Get user data
      const initData = tg.initDataUnsafe;
      if (initData.user) {
        const telegramUser: TelegramUser = {
          id: initData.user.id,
          firstName: initData.user.first_name,
          lastName: initData.user.last_name,
          username: initData.user.username,
          languageCode: initData.user.language_code,
          isPremium: initData.user.is_premium,
          photoUrl: initData.user.photo_url,
        };
        setUser(telegramUser);
        
        // Check if user is admin
        const isAdminUser = 
          initData.user.id === ADMIN_ID || 
          initData.user.username === ADMIN_USERNAME;
        setIsAdmin(isAdminUser);
      }
      
      setIsReady(true);
    } else {
      // Development mode - create mock user
      const mockUser: TelegramUser = {
        id: 123456789,
        firstName: 'Developer',
        username: 'dev_user',
        languageCode: 'ru',
      };
      setUser(mockUser);
      setIsTelegramEnv(false);
      setIsReady(true);
    }
  }, [tg]);

  // Haptic feedback
  const hapticImpact = useCallback((style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' = 'medium') => {
    tg?.HapticFeedback?.impactOccurred(style);
  }, [tg]);

  const hapticNotification = useCallback((type: 'error' | 'success' | 'warning') => {
    tg?.HapticFeedback?.notificationOccurred(type);
  }, [tg]);

  const hapticSelection = useCallback(() => {
    tg?.HapticFeedback?.selectionChanged();
  }, [tg]);

  // Show popup
  const showPopup = useCallback((params: {
    title?: string;
    message: string;
    buttons?: Array<{
      id?: string;
      type?: 'default' | 'ok' | 'close' | 'cancel' | 'destructive';
      text?: string;
    }>;
  }, callback?: (buttonId: string) => void) => {
    if (tg) {
      tg.showPopup(params, callback);
    } else {
      alert(params.message);
      callback?.('ok');
    }
  }, [tg]);

  // Show alert
  const showAlert = useCallback((message: string, callback?: () => void) => {
    if (tg) {
      tg.showAlert(message, callback);
    } else {
      alert(message);
      callback?.();
    }
  }, [tg]);

  // Show confirm
  const showConfirm = useCallback((message: string, callback?: (confirmed: boolean) => void) => {
    if (tg) {
      tg.showConfirm(message, callback);
    } else {
      const confirmed = confirm(message);
      callback?.(confirmed);
    }
  }, [tg]);

  // Close app
  const close = useCallback(() => {
    tg?.close();
  }, [tg]);

  // Main button
  const mainButton = tg?.MainButton;
  const backButton = tg?.BackButton;

  return {
    tg,
    isReady,
    user,
    isAdmin,
    isTelegramEnv,
    hapticImpact,
    hapticNotification,
    hapticSelection,
    showPopup,
    showAlert,
    showConfirm,
    close,
    mainButton,
    backButton,
    ADMIN_ID,
    ADMIN_USERNAME,
  };
}
