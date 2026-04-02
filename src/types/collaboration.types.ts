export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  role: 'admin' | 'member' | 'viewer';
  isOnline?: boolean;
  lastActiveAt?: string;
}

export interface PresenceData {
  userId: string;
  user: User;
  status: 'online' | 'away' | 'busy' | 'offline';
  currentDocument?: string | null;
  lastSeen: string;
  cursor?: {
    x: number;
    y: number;
    documentId: string;
  };
}

export interface ActivityItem {
  id: string;
  type: 'document_edit' | 'comment' | 'mention' | 'file_upload' | 'status_change' | 'document_create';
  user: User;
  timestamp: string;
  document?: {
    id: string;
    title: string;
    type: 'doc' | 'sheet' | 'presentation' | 'folder';
  };
  content: string;
  metadata?: {
    changes?: number;
    mentions?: User[];
    reactions?: Reaction[];
  };
}

export interface Comment {
  id: string;
  content: string;
  author: User;
  createdAt: string;
  updatedAt?: string;
  documentId: string;
  parentId?: string; // For threaded replies
  mentions: User[];
  reactions: Reaction[];
  isResolved: boolean;
  position?: {
    x: number;
    y: number;
    elementId?: string;
  };
  replies?: Comment[];
}

export interface Reaction {
  id: string;
  emoji: string;
  users: User[];
  count: number;
}

export interface MentionSuggestion {
  id: string;
  user: User;
  relevanceScore: number;
}

export interface HeatmapDataPoint {
  date: string;
  userId: string;
  activityCount: number;
  activityTypes: {
    edits: number;
    comments: number;
    uploads: number;
  };
}

export interface HeatmapData {
  dateRange: {
    start: string;
    end: string;
  };
  users: User[];
  data: HeatmapDataPoint[];
  summary: {
    totalActivity: number;
    mostActiveDay: string;
    mostActiveUser: User;
  };
}

// API Response Types
export interface ActivityFeedResponse {
  activities: ActivityItem[];
  nextCursor?: string;
  hasMore: boolean;
  totalCount: number;
}

export interface CreateCommentRequest {
  content: string;
  documentId: string;
  parentId?: string;
  mentions: string[]; // User IDs
  position?: Comment['position'];
}

export interface UpdateCommentRequest {
  content?: string;
  isResolved?: boolean;
}

export interface AddReactionRequest {
  commentId: string;
  emoji: string;
}

export interface CommentResponse {
  comment: Comment;
}

export interface HeatmapDataResponse {
  data: HeatmapData;
}

export interface PresenceResponse {
  presence: PresenceData[];
  totalOnline: number;
}

// Filter and Search Types
export interface ActivityFilters {
  types?: ActivityItem['type'][];
  users?: string[]; // User IDs
  dateRange?: {
    start: string;
    end: string;
  };
  documents?: string[]; // Document IDs
}

export interface FocusModeConfig {
  enabled: boolean;
  filters: {
    onlyMentions: boolean;
    onlyAssigned: boolean;
    excludeTypes: ActivityItem['type'][];
  };
}