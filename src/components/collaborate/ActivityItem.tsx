'use client';

import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ActivityItem as ActivityItemType } from '@/types/collaboration.types';
import { cn } from '@/lib/utils';
import { 
  FileText, 
  MessageSquare, 
  AtSign, 
  Upload, 
  UserCheck, 
  Plus,
  Edit3,
  Heart,
  MoreHorizontal
} from 'lucide-react';

interface ActivityItemProps {
  activity: ActivityItemType;
  className?: string;
  isCompact?: boolean;
  onCommentClick?: (documentId: string) => void;
  onUserClick?: (userId: string) => void;
}

const activityIcons = {
  document_edit: Edit3,
  comment: MessageSquare,
  mention: AtSign,
  file_upload: Upload,
  status_change: UserCheck,
  document_create: Plus,
};

const activityColors = {
  document_edit: 'text-primary',
  comment: 'text-green-600',
  mention: 'text-orange-600',
  file_upload: 'text-purple-600',
  status_change: 'text-indigo-600',
  document_create: 'text-emerald-600',
};

const documentTypeIcons = {
  doc: FileText,
  sheet: FileText,
  presentation: FileText,
  folder: Upload,
};

export default function ActivityItem({ 
  activity, 
  className,
  isCompact = false,
  onCommentClick,
  onUserClick 
}: ActivityItemProps) {
  const Icon = activityIcons[activity.type];
  const DocumentIcon = activity.document ? documentTypeIcons[activity.document.type] : FileText;
  
  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const handleUserClick = () => {
    onUserClick?.(activity.user.id);
  };

  const handleDocumentClick = () => {
    if (activity.document && onCommentClick) {
      onCommentClick(activity.document.id);
    }
  };

  if (isCompact) {
    return (
      <div className={cn('flex items-center gap-3 py-2', className)}>
        <Icon className={cn('h-4 w-4', activityColors[activity.type])} />
        <div className="flex-1 min-w-0">
          <p className="text-sm truncate">
            <button
              onClick={handleUserClick}
              className="font-medium hover:underline focus:underline"
            >
              {activity.user.name}
            </button>
            {' '}
            <span className="text-muted-foreground">{activity.content}</span>
          </p>
        </div>
        <span className="text-xs text-muted-foreground flex-shrink-0">
          {formatTimeAgo(activity.timestamp)}
        </span>
      </div>
    );
  }

  return (
    <div className={cn('flex gap-3', className)}>
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarImage src={activity.user.avatar || undefined} alt={activity.user.name} />
        <AvatarFallback className="bg-primary/10 text-primary font-medium text-xs">
          {activity.user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2">
          <Icon className={cn('h-4 w-4 mt-0.5 flex-shrink-0', activityColors[activity.type])} />
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleUserClick}
                className="font-medium hover:underline focus:underline text-sm"
              >
                {activity.user.name}
              </button>
              
              {activity.document && (
                <>
                  <span className="text-muted-foreground text-sm">in</span>
                  <button
                    onClick={handleDocumentClick}
                    className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    <DocumentIcon className="h-3 w-3" />
                    {activity.document.title}
                  </button>
                </>
              )}
              
              <span className="text-xs text-muted-foreground">
                {formatTimeAgo(activity.timestamp)}
              </span>
            </div>

            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              {activity.content}
            </p>

            {/* Activity metadata */}
            {activity.metadata && (
              <div className="flex items-center gap-3 mt-2">
                {activity.metadata.changes && (
                  <Badge variant="secondary" className="text-xs">
                    {activity.metadata.changes} changes
                  </Badge>
                )}
                
                {activity.metadata.mentions && activity.metadata.mentions.length > 0 && (
                  <div className="flex items-center gap-1">
                    <AtSign className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {activity.metadata.mentions.length} mention{activity.metadata.mentions.length > 1 ? 's' : ''}
                    </span>
                  </div>
                )}
                
                {activity.metadata.reactions && activity.metadata.reactions.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Heart className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {activity.metadata.reactions.reduce((sum, r) => sum + r.count, 0)} reactions
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreHorizontal className="h-3 w-3" />
            <span className="sr-only">More options for {activity.user.name}'s activity</span>
          </Button>
        </div>
      </div>
    </div>
  );
}