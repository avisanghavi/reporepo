import { create } from 'zustand';
import type { 
  ActivityItem, 
  Comment, 
  User,
  ActivityFeedResponse,
  CreateCommentRequest,
  UpdateCommentRequest,
  AddReactionRequest,
  CommentResponse,
  HeatmapData,
  HeatmapDataResponse,
  ActivityFilters,
  FocusModeConfig
} from '@/types/collaboration.types';

// Mock users for activities
const MOCK_USERS: User[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@example.com', role: 'admin' },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com', role: 'member' },
  { id: '3', name: 'Carol Davis', email: 'carol@example.com', role: 'member' },
  { id: '4', name: 'David Wilson', email: 'david@example.com', role: 'viewer' },
  { id: '5', name: 'Emma Thompson', email: 'emma@example.com', role: 'member' },
];

// Mock activities
const MOCK_ACTIVITIES: ActivityItem[] = [
  {
    id: '1',
    type: 'document_edit',
    user: MOCK_USERS[0],
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    document: { id: 'doc-1', title: 'Project Proposal', type: 'doc' },
    content: 'Made 15 edits to the executive summary section',
    metadata: { changes: 15 },
  },
  {
    id: '2',
    type: 'comment',
    user: MOCK_USERS[1],
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    document: { id: 'doc-1', title: 'Project Proposal', type: 'doc' },
    content: 'Added feedback on the budget allocation section',
  },
  {
    id: '3',
    type: 'mention',
    user: MOCK_USERS[2],
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    document: { id: 'doc-2', title: 'Marketing Strategy', type: 'doc' },
    content: 'Mentioned @Alice Johnson in a comment about campaign metrics',
    metadata: { mentions: [MOCK_USERS[0]] },
  },
  {
    id: '4',
    type: 'file_upload',
    user: MOCK_USERS[3],
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    content: 'Uploaded wireframes.figma to the design folder',
  },
  {
    id: '5',
    type: 'document_create',
    user: MOCK_USERS[4],
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    document: { id: 'doc-3', title: 'Q4 Planning Document', type: 'doc' },
    content: 'Created Q4 Planning Document in the strategy folder',
  },
];

// Mock comments
const MOCK_COMMENTS: Comment[] = [
  {
    id: '1',
    content: 'This section needs more detail about the implementation timeline. @Bob what are your thoughts?',
    author: MOCK_USERS[0],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    documentId: 'doc-1',
    mentions: [MOCK_USERS[1]],
    reactions: [
      { id: '1', emoji: '👍', users: [MOCK_USERS[1], MOCK_USERS[2]], count: 2 },
    ],
    isResolved: false,
    position: { x: 150, y: 200, elementId: 'p-timeline' },
    replies: [
      {
        id: '2',
        content: 'I agree, let me add the detailed timeline by tomorrow.',
        author: MOCK_USERS[1],
        createdAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
        documentId: 'doc-1',
        parentId: '1',
        mentions: [],
        reactions: [],
        isResolved: false,
      },
    ],
  },
  {
    id: '3',
    content: 'The budget allocation looks good, but we should consider inflation adjustments.',
    author: MOCK_USERS[2],
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    documentId: 'doc-1',
    mentions: [],
    reactions: [],
    isResolved: true,
  },
];

// Mock heatmap data
const generateMockHeatmapData = (): HeatmapData => {
  const data: HeatmapData['data'] = [];
  const now = new Date();
  
  for (let i = 0; i < 90; i++) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    
    MOCK_USERS.forEach(user => {
      const activityCount = Math.floor(Math.random() * 20);
      data.push({
        date: date.toISOString().split('T')[0],
        userId: user.id,
        activityCount,
        activityTypes: {
          edits: Math.floor(activityCount * 0.5),
          comments: Math.floor(activityCount * 0.3),
          uploads: Math.floor(activityCount * 0.2),
        },
      });
    });
  }
  
  return {
    dateRange: {
      start: new Date(now.getTime() - 89 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end: now.toISOString().split('T')[0],
    },
    users: MOCK_USERS,
    data,
    summary: {
      totalActivity: data.reduce((sum, d) => sum + d.activityCount, 0),
      mostActiveDay: [...data].sort((a, b) => b.activityCount - a.activityCount)[0]?.date || '',
      mostActiveUser: MOCK_USERS[0],
    },
  };
};

// API simulation functions
async function fetchActivityFeed(cursor?: string): Promise<ActivityFeedResponse> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  
  const startIndex = cursor ? parseInt(cursor) : 0;
  const pageSize = 10;
  const activities = MOCK_ACTIVITIES.slice(startIndex, startIndex + pageSize);
  
  return {
    activities,
    nextCursor: startIndex + pageSize < MOCK_ACTIVITIES.length ? (startIndex + pageSize).toString() : undefined,
    hasMore: startIndex + pageSize < MOCK_ACTIVITIES.length,
    totalCount: MOCK_ACTIVITIES.length,
  };
}

async function createComment(request: CreateCommentRequest): Promise<CommentResponse> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  
  const newComment: Comment = {
    id: Date.now().toString(),
    content: request.content,
    author: MOCK_USERS[0], // Current user
    createdAt: new Date().toISOString(),
    documentId: request.documentId,
    parentId: request.parentId,
    mentions: request.mentions.map(id => MOCK_USERS.find(u => u.id === id)!).filter(Boolean),
    reactions: [],
    isResolved: false,
    position: request.position,
  };
  
  return { comment: newComment };
}

async function fetchHeatmapData(): Promise<HeatmapDataResponse> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  
  return {
    data: generateMockHeatmapData(),
  };
}

interface CollaborationStore {
  // Activity feed state
  activities: ActivityItem[];
  isLoadingActivities: boolean;
  activitiesError: string | null;
  hasMoreActivities: boolean;
  activityCursor: string | null;
  
  // Comments state
  comments: Comment[];
  isLoadingComments: boolean;
  commentsError: string | null;
  
  // Heatmap state
  heatmapData: HeatmapData | null;
  isLoadingHeatmap: boolean;
  heatmapError: string | null;
  
  // Filter and focus state
  filters: ActivityFilters;
  focusMode: FocusModeConfig;
  searchQuery: string;
  
  // Actions
  fetchActivityFeed: (reset?: boolean) => Promise<void>;
  loadMoreActivities: () => Promise<void>;
  createComment: (request: CreateCommentRequest) => Promise<Comment>;
  updateComment: (id: string, request: UpdateCommentRequest) => Promise<void>;
  addReaction: (request: AddReactionRequest) => Promise<void>;
  fetchHeatmapData: () => Promise<void>;
  setFilters: (filters: Partial<ActivityFilters>) => void;
  setFocusMode: (config: Partial<FocusModeConfig>) => void;
  setSearchQuery: (query: string) => void;
  
  // Getters
  getFilteredActivities: () => ActivityItem[];
  getCommentsByDocument: (documentId: string) => Comment[];
}

export const useCollaborationStore = create<CollaborationStore>((set, get) => ({
  // Initial state
  activities: [],
  isLoadingActivities: false,
  activitiesError: null,
  hasMoreActivities: true,
  activityCursor: null,
  
  comments: MOCK_COMMENTS,
  isLoadingComments: false,
  commentsError: null,
  
  heatmapData: null,
  isLoadingHeatmap: false,
  heatmapError: null,
  
  filters: {},
  focusMode: {
    enabled: false,
    filters: {
      onlyMentions: false,
      onlyAssigned: false,
      excludeTypes: [],
    },
  },
  searchQuery: '',
  
  // Actions
  fetchActivityFeed: async (reset = false) => {
    set({ isLoadingActivities: true, activitiesError: null });
    
    try {
      const cursor = reset ? undefined : get().activityCursor;
      const response = await fetchActivityFeed(cursor || undefined);
      
      set((state) => ({
        activities: reset ? response.activities : [...state.activities, ...response.activities],
        hasMoreActivities: response.hasMore,
        activityCursor: response.nextCursor || null,
        isLoadingActivities: false,
      }));
    } catch (error) {
      set({
        activitiesError: error instanceof Error ? error.message : 'Failed to fetch activities',
        isLoadingActivities: false,
      });
    }
  },
  
  loadMoreActivities: async () => {
    if (get().hasMoreActivities && !get().isLoadingActivities) {
      await get().fetchActivityFeed(false);
    }
  },
  
  createComment: async (request) => {
    set({ isLoadingComments: true, commentsError: null });
    
    try {
      const response = await createComment(request);
      
      set((state) => ({
        comments: request.parentId
          ? state.comments.map(c =>
              c.id === request.parentId
                ? { ...c, replies: [...(c.replies || []), response.comment] }
                : c
            )
          : [...state.comments, response.comment],
        isLoadingComments: false,
      }));
      
      return response.comment;
    } catch (error) {
      set({
        commentsError: error instanceof Error ? error.message : 'Failed to create comment',
        isLoadingComments: false,
      });
      throw error;
    }
  },
  
  updateComment: async (id, request) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      
      set((state) => ({
        comments: state.comments.map(c =>
          c.id === id ? { ...c, ...request, updatedAt: new Date().toISOString() } : c
        ),
      }));
    } catch (error) {
      throw error;
    }
  },
  
  addReaction: async (request) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 200));
      
      set((state) => ({
        comments: state.comments.map(c =>
          c.id === request.commentId
            ? {
                ...c,
                reactions: [
                  ...c.reactions.filter(r => r.emoji !== request.emoji),
                  {
                    id: Date.now().toString(),
                    emoji: request.emoji,
                    users: [MOCK_USERS[0]], // Current user
                    count: 1,
                  },
                ],
              }
            : c
        ),
      }));
    } catch (error) {
      throw error;
    }
  },
  
  fetchHeatmapData: async () => {
    set({ isLoadingHeatmap: true, heatmapError: null });
    
    try {
      const response = await fetchHeatmapData();
      set({
        heatmapData: response.data,
        isLoadingHeatmap: false,
      });
    } catch (error) {
      set({
        heatmapError: error instanceof Error ? error.message : 'Failed to fetch heatmap data',
        isLoadingHeatmap: false,
      });
    }
  },
  
  setFilters: (filters) => {
    set((state) => ({
      filters: { ...state.filters, ...filters },
    }));
  },
  
  setFocusMode: (config) => {
    set((state) => ({
      focusMode: {
        ...state.focusMode,
        ...config,
        filters: config.filters ? { ...state.focusMode.filters, ...config.filters } : state.focusMode.filters,
      },
    }));
  },
  
  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },
  
  // Getters
  getFilteredActivities: () => {
    const { activities, filters, focusMode, searchQuery } = get();
    
    let filtered = [...activities];
    
    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(a =>
        a.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.document?.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply filters
    if (filters.types && filters.types.length > 0) {
      filtered = filtered.filter(a => filters.types!.includes(a.type));
    }
    
    if (filters.users && filters.users.length > 0) {
      filtered = filtered.filter(a => filters.users!.includes(a.user.id));
    }
    
    // Apply focus mode
    if (focusMode.enabled) {
      if (focusMode.filters.onlyMentions) {
        filtered = filtered.filter(a => a.type === 'mention');
      }
      
      if (focusMode.filters.excludeTypes.length > 0) {
        filtered = filtered.filter(a => !focusMode.filters.excludeTypes.includes(a.type));
      }
    }
    
    return filtered;
  },
  
  getCommentsByDocument: (documentId) => {
    return get().comments.filter(c => c.documentId === documentId);
  },
}));