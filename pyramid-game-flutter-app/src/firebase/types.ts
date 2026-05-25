// Firestore Document Types

export type RankType = 'A' | 'B' | 'C' | 'D' | 'F';

// Student document in Firestore
export interface StudentDoc {
  id: string;
  name: string;
  telegramId: number | null;
  telegramUsername: string | null;
  votes: number;
  rank: RankType;
  rankOverride: boolean;
  votedFor: Record<string, number>; // studentId -> votes given
  hasVoted: boolean;
  createdAt: number;
  updatedAt: number;
}

// Room document in Firestore
export interface RoomDoc {
  id: string;
  login: string;
  password: string;
  createdBy: number; // Telegram ID of creator
  createdAt: number;
  updatedAt: number;
  isActive: boolean;
  votingOpen: boolean;
}

// Vote record for audit trail
export interface VoteRecord {
  id: string;
  roomId: string;
  voterId: string;
  voterTelegramId: number;
  votes: Record<string, number>;
  timestamp: number;
}

// Admin log for tracking actions
export interface AdminLogEntry {
  id: string;
  adminTelegramId: number;
  action: 'create_room' | 'delete_room' | 'add_student' | 'delete_student' | 'promote_rank' | 'demote_rank';
  targetId: string;
  details: string;
  timestamp: number;
}

// Firestore collection paths
export const COLLECTIONS = {
  ROOMS: 'rooms',
  STUDENTS: (roomId: string) => `rooms/${roomId}/students`,
  VOTES: (roomId: string) => `rooms/${roomId}/votes`,
  ADMIN_LOGS: 'adminLogs',
} as const;
