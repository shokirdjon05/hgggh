import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './config';
import { RoomDoc, StudentDoc, RankType, COLLECTIONS } from './types';

// Flag to use mock data (set to false when Firebase is configured)
const USE_MOCK = true;

// Helper to generate IDs
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2, 9);

// ==================== MOCK DATA STORAGE ====================
let mockRooms: RoomDoc[] = [];
let mockStudents: Record<string, StudentDoc[]> = {};
let listeners: Record<string, ((data: any) => void)[]> = {};

// Load from localStorage
const loadMockData = () => {
  try {
    const data = localStorage.getItem('pyramid-game-firebase-mock');
    if (data) {
      const parsed = JSON.parse(data);
      mockRooms = parsed.rooms || [];
      mockStudents = parsed.students || {};
    }
  } catch (e) {
    console.error('Failed to load mock data', e);
  }
};

// Save to localStorage
const saveMockData = () => {
  try {
    localStorage.setItem('pyramid-game-firebase-mock', JSON.stringify({
      rooms: mockRooms,
      students: mockStudents,
    }));
  } catch (e) {
    console.error('Failed to save mock data', e);
  }
};

// Notify listeners
const notifyListeners = (key: string, data: any) => {
  listeners[key]?.forEach(callback => callback(data));
};

// Initialize mock data
loadMockData();

// ==================== ROOM OPERATIONS ====================

export const createRoom = async (
  login: string,
  password: string,
  createdBy: number
): Promise<RoomDoc> => {
  const room: RoomDoc = {
    id: generateId(),
    login,
    password,
    createdBy,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isActive: true,
    votingOpen: true,
  };

  if (USE_MOCK) {
    mockRooms.push(room);
    mockStudents[room.id] = [];
    saveMockData();
    notifyListeners('rooms', mockRooms);
    return room;
  }

  // Firebase implementation
  const roomRef = doc(collection(db, COLLECTIONS.ROOMS));
  room.id = roomRef.id;
  await setDoc(roomRef, { ...room, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return room;
};

export const deleteRoom = async (roomId: string): Promise<void> => {
  if (USE_MOCK) {
    mockRooms = mockRooms.filter(r => r.id !== roomId);
    delete mockStudents[roomId];
    saveMockData();
    notifyListeners('rooms', mockRooms);
    return;
  }

  // Firebase implementation
  await deleteDoc(doc(db, COLLECTIONS.ROOMS, roomId));
};

export const getRooms = async (): Promise<RoomDoc[]> => {
  if (USE_MOCK) {
    return mockRooms;
  }

  const snapshot = await getDocs(collection(db, COLLECTIONS.ROOMS));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RoomDoc));
};

export const getRoomByLogin = async (login: string, password: string): Promise<RoomDoc | null> => {
  if (USE_MOCK) {
    return mockRooms.find(r => r.login === login && r.password === password) || null;
  }

  const q = query(
    collection(db, COLLECTIONS.ROOMS),
    where('login', '==', login),
    where('password', '==', password)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() } as RoomDoc;
};

export const subscribeToRooms = (callback: (rooms: RoomDoc[]) => void): (() => void) => {
  if (USE_MOCK) {
    const key = 'rooms';
    if (!listeners[key]) listeners[key] = [];
    listeners[key].push(callback);
    callback(mockRooms);
    return () => {
      listeners[key] = listeners[key].filter(cb => cb !== callback);
    };
  }

  return onSnapshot(collection(db, COLLECTIONS.ROOMS), (snapshot) => {
    const rooms = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RoomDoc));
    callback(rooms);
  });
};

// ==================== STUDENT OPERATIONS ====================

export const addStudent = async (
  roomId: string,
  name: string,
  telegramId: number | null = null,
  telegramUsername: string | null = null
): Promise<StudentDoc> => {
  const student: StudentDoc = {
    id: generateId(),
    name,
    telegramId,
    telegramUsername,
    votes: 0,
    rank: 'C',
    rankOverride: false,
    votedFor: {},
    hasVoted: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  if (USE_MOCK) {
    if (!mockStudents[roomId]) mockStudents[roomId] = [];
    mockStudents[roomId].push(student);
    saveMockData();
    notifyListeners(`students-${roomId}`, mockStudents[roomId]);
    return student;
  }

  // Firebase implementation
  const studentRef = doc(collection(db, COLLECTIONS.STUDENTS(roomId)));
  student.id = studentRef.id;
  await setDoc(studentRef, { ...student, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return student;
};

export const deleteStudent = async (roomId: string, studentId: string): Promise<void> => {
  if (USE_MOCK) {
    if (mockStudents[roomId]) {
      mockStudents[roomId] = mockStudents[roomId].filter(s => s.id !== studentId);
      saveMockData();
      notifyListeners(`students-${roomId}`, mockStudents[roomId]);
    }
    return;
  }

  await deleteDoc(doc(db, COLLECTIONS.STUDENTS(roomId), studentId));
};

export const getStudents = async (roomId: string): Promise<StudentDoc[]> => {
  if (USE_MOCK) {
    return mockStudents[roomId] || [];
  }

  const snapshot = await getDocs(collection(db, COLLECTIONS.STUDENTS(roomId)));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StudentDoc));
};

export const getStudentByTelegramId = async (roomId: string, telegramId: number): Promise<StudentDoc | null> => {
  if (USE_MOCK) {
    return mockStudents[roomId]?.find(s => s.telegramId === telegramId) || null;
  }

  const q = query(
    collection(db, COLLECTIONS.STUDENTS(roomId)),
    where('telegramId', '==', telegramId)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() } as StudentDoc;
};

export const subscribeToStudents = (roomId: string, callback: (students: StudentDoc[]) => void): (() => void) => {
  if (USE_MOCK) {
    const key = `students-${roomId}`;
    if (!listeners[key]) listeners[key] = [];
    listeners[key].push(callback);
    callback(mockStudents[roomId] || []);
    return () => {
      listeners[key] = listeners[key].filter(cb => cb !== callback);
    };
  }

  return onSnapshot(collection(db, COLLECTIONS.STUDENTS(roomId)), (snapshot) => {
    const students = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StudentDoc));
    callback(students);
  });
};

// ==================== RANK OPERATIONS ====================

const RANK_ORDER: RankType[] = ['A', 'B', 'C', 'D', 'F'];

const calculateRank = (votes: number, totalStudents: number): RankType => {
  if (totalStudents <= 1) return 'A';
  const maxPossibleVotes = (totalStudents - 1) * 5;
  if (maxPossibleVotes === 0) return 'C';
  const percentage = (votes / maxPossibleVotes) * 100;
  if (percentage >= 60) return 'A';
  if (percentage >= 40) return 'B';
  if (percentage >= 20) return 'C';
  if (percentage >= 10) return 'D';
  return 'F';
};

export const promoteRank = async (roomId: string, studentId: string): Promise<void> => {
  if (USE_MOCK) {
    const student = mockStudents[roomId]?.find(s => s.id === studentId);
    if (student) {
      const idx = RANK_ORDER.indexOf(student.rank);
      if (idx > 0) {
        student.rank = RANK_ORDER[idx - 1];
        student.rankOverride = true;
        student.updatedAt = Date.now();
        saveMockData();
        notifyListeners(`students-${roomId}`, mockStudents[roomId]);
      }
    }
    return;
  }

  const studentRef = doc(db, COLLECTIONS.STUDENTS(roomId), studentId);
  const studentDoc = await getDoc(studentRef);
  if (studentDoc.exists()) {
    const data = studentDoc.data() as StudentDoc;
    const idx = RANK_ORDER.indexOf(data.rank);
    if (idx > 0) {
      await updateDoc(studentRef, {
        rank: RANK_ORDER[idx - 1],
        rankOverride: true,
        updatedAt: serverTimestamp(),
      });
    }
  }
};

export const demoteRank = async (roomId: string, studentId: string): Promise<void> => {
  if (USE_MOCK) {
    const student = mockStudents[roomId]?.find(s => s.id === studentId);
    if (student) {
      const idx = RANK_ORDER.indexOf(student.rank);
      if (idx < RANK_ORDER.length - 1) {
        student.rank = RANK_ORDER[idx + 1];
        student.rankOverride = true;
        student.updatedAt = Date.now();
        saveMockData();
        notifyListeners(`students-${roomId}`, mockStudents[roomId]);
      }
    }
    return;
  }

  const studentRef = doc(db, COLLECTIONS.STUDENTS(roomId), studentId);
  const studentDoc = await getDoc(studentRef);
  if (studentDoc.exists()) {
    const data = studentDoc.data() as StudentDoc;
    const idx = RANK_ORDER.indexOf(data.rank);
    if (idx < RANK_ORDER.length - 1) {
      await updateDoc(studentRef, {
        rank: RANK_ORDER[idx + 1],
        rankOverride: true,
        updatedAt: serverTimestamp(),
      });
    }
  }
};

// ==================== VOTING OPERATIONS ====================

export const submitVotes = async (
  roomId: string,
  studentId: string,
  _telegramId: number,
  votes: Record<string, number>
): Promise<void> => {
  if (USE_MOCK) {
    const students = mockStudents[roomId];
    if (!students) return;

    // Update voter
    const voter = students.find(s => s.id === studentId);
    if (voter) {
      voter.votedFor = votes;
      voter.hasVoted = true;
      voter.updatedAt = Date.now();
    }

    // Update vote counts
    for (const [targetId, voteCount] of Object.entries(votes)) {
      const target = students.find(s => s.id === targetId);
      if (target) {
        target.votes += voteCount;
        // Recalculate rank if not overridden
        if (!target.rankOverride) {
          target.rank = calculateRank(target.votes, students.length);
        }
        target.updatedAt = Date.now();
      }
    }

    saveMockData();
    notifyListeners(`students-${roomId}`, mockStudents[roomId]);
    return;
  }

  // Firebase batch write would go here
  const studentRef = doc(db, COLLECTIONS.STUDENTS(roomId), studentId);
  await updateDoc(studentRef, {
    votedFor: votes,
    hasVoted: true,
    updatedAt: serverTimestamp(),
  });

  // Update vote counts for each target
  for (const [targetId, voteCount] of Object.entries(votes)) {
    const targetRef = doc(db, COLLECTIONS.STUDENTS(roomId), targetId);
    const targetDoc = await getDoc(targetRef);
    if (targetDoc.exists()) {
      const data = targetDoc.data() as StudentDoc;
      const newVotes = data.votes + voteCount;
      const students = await getStudents(roomId);
      await updateDoc(targetRef, {
        votes: newVotes,
        rank: data.rankOverride ? data.rank : calculateRank(newVotes, students.length),
        updatedAt: serverTimestamp(),
      });
    }
  }
};

// ==================== BIND TELEGRAM USER ====================

export const bindTelegramToStudent = async (
  roomId: string,
  studentId: string,
  telegramId: number,
  telegramUsername: string | null
): Promise<void> => {
  if (USE_MOCK) {
    const student = mockStudents[roomId]?.find(s => s.id === studentId);
    if (student) {
      student.telegramId = telegramId;
      student.telegramUsername = telegramUsername;
      student.updatedAt = Date.now();
      saveMockData();
      notifyListeners(`students-${roomId}`, mockStudents[roomId]);
    }
    return;
  }

  const studentRef = doc(db, COLLECTIONS.STUDENTS(roomId), studentId);
  await updateDoc(studentRef, {
    telegramId,
    telegramUsername,
    updatedAt: serverTimestamp(),
  });
};
