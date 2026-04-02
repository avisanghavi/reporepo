import { create } from 'zustand';
import type { PresenceData, User, PresenceResponse } from '@/types/collaboration.types';

// Mock data for presence
const MOCK_USERS: User[] = [
  {
    id: '1',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    avatar: null,
    role: 'admin',
    isOnline: true,
    lastActiveAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Bob Smith',
    email: 'bob@example.com',
    avatar: null,
    role: 'member',
    isOnline: true,
    lastActiveAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  },
  {
    id: '3',
    name: 'Carol Davis',
    email: 'carol@example.com',
    avatar: null,
    role: 'member',
    isOnline: false,
    lastActiveAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '4',
    name: 'David Wilson',
    email: 'david@example.com',
    avatar: null,
    role: 'viewer',
    isOnline: true,
    lastActiveAt: new Date(Date.now() - 1 * 60 * 1000).toISOString(),
  },
  {
    id: '5',
    name: 'Emma Thompson',
    email: 'emma@example.com',
    avatar: null,
    role: 'member',
    isOnline: false,
    lastActiveAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
  },
];

const MOCK_PRESENCE: PresenceData[] = [
  {
    userId: '1',
    user: MOCK_USERS[0],
    status: 'online',
    currentDocument: 'Project Proposal.docx',
    lastSeen: new Date().toISOString(),
    cursor: { x: 120, y: 300, documentId: 'doc-1' },
  },
  {
    userId: '2',
    user: MOCK_USERS[1],
    status: 'online',
    currentDocument: 'Budget Analysis.xlsx',
    lastSeen: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
  {
    userId: '3',
    user: MOCK_USERS[2],
    status: 'away',
    currentDocument: null,
    lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    userId: '4',
    user: MOCK_USERS[3],
    status: 'online',
    currentDocument: 'Project Proposal.docx',
    lastSeen: new Date(Date.now() - 30 * 1000).toISOString(),
  },
];

// Simulate API call for presence data
async function fetchPresence(): Promise<PresenceResponse> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return {
    presence: MOCK_PRESENCE,
    totalOnline: MOCK_PRESENCE.filter(p => p.status === 'online').length,
  };
}

interface PresenceStore {
  presence: PresenceData[];
  totalOnline: number;
  isLoading: boolean;
  error: string | null;
  currentUser: User | null;
  
  // Actions
  fetchPresence: () => Promise<void>;
  updateUserStatus: (userId: string, status: PresenceData['status']) => void;
  updateUserDocument: (userId: string, document: string | null) => void;
  updateCursor: (userId: string, cursor: PresenceData['cursor']) => void;
  setCurrentUser: (user: User) => void;
  
  // Getters
  getOnlineUsers: () => User[];
  getUserPresence: (userId: string) => PresenceData | undefined;
}

export const usePresenceStore = create<PresenceStore>((set, get) => ({
  presence: [],
  totalOnline: 0,
  isLoading: false,
  error: null,
  currentUser: MOCK_USERS[0], // Simulate current user
  
  fetchPresence: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetchPresence();
      set({
        presence: response.presence,
        totalOnline: response.totalOnline,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch presence data',
        isLoading: false,
      });
    }
  },
  
  updateUserStatus: (userId, status) => {
    set((state) => ({
      presence: state.presence.map((p) =>
        p.userId === userId
          ? { ...p, status, lastSeen: new Date().toISOString() }
          : p
      ),
      totalOnline: state.presence.filter((p) =>
        p.userId === userId ? status === 'online' : p.status === 'online'
      ).length,
    }));
  },
  
  updateUserDocument: (userId, document) => {
    set((state) => ({
      presence: state.presence.map((p) =>
        p.userId === userId
          ? { ...p, currentDocument: document, lastSeen: new Date().toISOString() }
          : p
      ),
    }));
  },
  
  updateCursor: (userId, cursor) => {
    set((state) => ({
      presence: state.presence.map((p) =>
        p.userId === userId ? { ...p, cursor } : p
      ),
    }));
  },
  
  setCurrentUser: (user) => {
    set({ currentUser: user });
  },
  
  getOnlineUsers: () => {
    return get().presence
      .filter((p) => p.status === 'online')
      .map((p) => p.user);
  },
  
  getUserPresence: (userId) => {
    return get().presence.find((p) => p.userId === userId);
  },
}));