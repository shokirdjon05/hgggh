import { create } from 'zustand';
import * as firebaseService from './firebase/service';
import { RoomDoc, StudentDoc, RankType } from './firebase/types';

interface AppState {
  // UI State
  currentScreen: 'splash' | 'auth' | 'admin' | 'student-select' | 'student-main' | 'voting' | 'rank-card';
  isLoading: boolean;
  error: string | null;

  // Auth State
  adminAuthenticated: boolean;
  currentRoomId: string | null;
  currentStudentId: string | null;

  // Data State
  rooms: RoomDoc[];
  students: StudentDoc[];

  // Telegram User (set from useTelegram hook)
  telegramUserId: number | null;
  telegramUsername: string | null;

  // UI Actions
  setScreen: (screen: AppState['currentScreen']) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Auth Actions
  setAdminAuth: (auth: boolean) => void;
  setCurrentRoom: (roomId: string | null) => void;
  setCurrentStudent: (studentId: string | null) => void;
  setTelegramUser: (id: number | null, username: string | null) => void;

  // Room Actions
  loadRooms: () => Promise<void>;
  createRoom: (login: string, password: string) => Promise<void>;
  deleteRoom: (roomId: string) => Promise<void>;
  loginToRoom: (login: string, password: string) => Promise<RoomDoc | null>;

  // Student Actions
  loadStudents: (roomId: string) => Promise<void>;
  addStudent: (roomId: string, name: string) => Promise<void>;
  deleteStudent: (roomId: string, studentId: string) => Promise<void>;
  promoteRank: (roomId: string, studentId: string) => Promise<void>;
  demoteRank: (roomId: string, studentId: string) => Promise<void>;
  selectStudent: (studentId: string) => Promise<void>;

  // Voting Actions
  submitVotes: (votes: Record<string, number>) => Promise<void>;

  // Realtime subscriptions
  subscribeToRooms: () => () => void;
  subscribeToStudents: (roomId: string) => () => void;

  // Getters
  getCurrentRoom: () => RoomDoc | null;
  getCurrentStudent: () => StudentDoc | null;
}

export const useStore = create<AppState>((set, get) => ({
  // Initial State
  currentScreen: 'splash',
  isLoading: false,
  error: null,
  adminAuthenticated: false,
  currentRoomId: null,
  currentStudentId: null,
  rooms: [],
  students: [],
  telegramUserId: null,
  telegramUsername: null,

  // UI Actions
  setScreen: (screen) => set({ currentScreen: screen }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  // Auth Actions
  setAdminAuth: (auth) => set({ adminAuthenticated: auth }),
  setCurrentRoom: (roomId) => set({ currentRoomId: roomId }),
  setCurrentStudent: (studentId) => set({ currentStudentId: studentId }),
  setTelegramUser: (id, username) => set({ telegramUserId: id, telegramUsername: username }),

  // Room Actions
  loadRooms: async () => {
    set({ isLoading: true, error: null });
    try {
      const rooms = await firebaseService.getRooms();
      set({ rooms, isLoading: false });
    } catch (e) {
      set({ error: 'Ошибка загрузки комнат', isLoading: false });
    }
  },

  createRoom: async (login, password) => {
    set({ isLoading: true, error: null });
    try {
      const { telegramUserId } = get();
      await firebaseService.createRoom(login, password, telegramUserId || 0);
      set({ isLoading: false });
    } catch (e) {
      set({ error: 'Ошибка создания комнаты', isLoading: false });
    }
  },

  deleteRoom: async (roomId) => {
    set({ isLoading: true, error: null });
    try {
      await firebaseService.deleteRoom(roomId);
      set({ isLoading: false });
    } catch (e) {
      set({ error: 'Ошибка удаления комнаты', isLoading: false });
    }
  },

  loginToRoom: async (login, password) => {
    set({ isLoading: true, error: null });
    try {
      const room = await firebaseService.getRoomByLogin(login, password);
      if (room) {
        set({ currentRoomId: room.id, currentScreen: 'student-select', isLoading: false });
        // Load students for this room
        get().loadStudents(room.id);
        return room;
      } else {
        set({ error: 'Неверный логин или пароль', isLoading: false });
        return null;
      }
    } catch (e) {
      set({ error: 'Ошибка входа', isLoading: false });
      return null;
    }
  },

  // Student Actions
  loadStudents: async (roomId) => {
    set({ isLoading: true, error: null });
    try {
      const students = await firebaseService.getStudents(roomId);
      set({ students, isLoading: false });
    } catch (e) {
      set({ error: 'Ошибка загрузки учеников', isLoading: false });
    }
  },

  addStudent: async (roomId, name) => {
    set({ isLoading: true, error: null });
    try {
      await firebaseService.addStudent(roomId, name);
      set({ isLoading: false });
    } catch (e) {
      set({ error: 'Ошибка добавления ученика', isLoading: false });
    }
  },

  deleteStudent: async (roomId, studentId) => {
    set({ isLoading: true, error: null });
    try {
      await firebaseService.deleteStudent(roomId, studentId);
      set({ isLoading: false });
    } catch (e) {
      set({ error: 'Ошибка удаления ученика', isLoading: false });
    }
  },

  promoteRank: async (roomId, studentId) => {
    try {
      await firebaseService.promoteRank(roomId, studentId);
    } catch (e) {
      set({ error: 'Ошибка изменения ранга' });
    }
  },

  demoteRank: async (roomId, studentId) => {
    try {
      await firebaseService.demoteRank(roomId, studentId);
    } catch (e) {
      set({ error: 'Ошибка изменения ранга' });
    }
  },

  selectStudent: async (studentId) => {
    const { currentRoomId, telegramUserId, telegramUsername, students } = get();
    if (!currentRoomId) return;

    const student = students.find(s => s.id === studentId);
    if (!student) return;

    // Bind Telegram user to student if not already bound
    if (telegramUserId && !student.telegramId) {
      await firebaseService.bindTelegramToStudent(
        currentRoomId,
        studentId,
        telegramUserId,
        telegramUsername
      );
    }

    set({ currentStudentId: studentId, currentScreen: 'student-main' });
  },

  // Voting Actions
  submitVotes: async (votes) => {
    const { currentRoomId, currentStudentId, telegramUserId } = get();
    if (!currentRoomId || !currentStudentId) return;

    set({ isLoading: true, error: null });
    try {
      await firebaseService.submitVotes(
        currentRoomId,
        currentStudentId,
        telegramUserId || 0,
        votes
      );
      set({ isLoading: false });
    } catch (e) {
      set({ error: 'Ошибка отправки голосов', isLoading: false });
    }
  },

  // Realtime subscriptions
  subscribeToRooms: () => {
    return firebaseService.subscribeToRooms((rooms) => {
      set({ rooms });
    });
  },

  subscribeToStudents: (roomId) => {
    return firebaseService.subscribeToStudents(roomId, (students) => {
      set({ students });
    });
  },

  // Getters
  getCurrentRoom: () => {
    const { rooms, currentRoomId } = get();
    return rooms.find(r => r.id === currentRoomId) || null;
  },

  getCurrentStudent: () => {
    const { students, currentStudentId } = get();
    return students.find(s => s.id === currentStudentId) || null;
  },
}));

// Re-export types for convenience
export type { RoomDoc, StudentDoc, RankType };
