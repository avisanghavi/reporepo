'use client';

import { useState } from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import CommentEditor from './CommentEditor';
import { useCollaborationStore } from '@/stores/collaboration.store';
import type { Comment, CreateCommentRequest } from '@/types/collaboration.types';
import { cn } from '@/lib/utils';
import { 
  Reply, 
  Heart, 
  Check, 
  MoreHorizontal, 
  AtSign,
  Calendar,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

interface CommentThreadProps {
  comment: Comment;
  documentId: string;
  className?: string;
  level?: number;
  maxLevel?: number;
}

const commonReactions = ['👍', '👎', '❤️', '🎉', '😊', '👀'];

export default function CommentThread({ 
  comment, 
  documentId,
  className,
  level = 0,
  maxLevel = 3
}: CommentThreadProps) {
  const [showReplyEditor, setShowReplyEditor] = useState(false);
  const [showReplies, setShowReplies] = useState(true);
  const [showReactions, setShowReactions] = useState(false);
  
  const { createComment, addReaction, updateComment } = useCollaborationStore();

  const handleReply = async (request: CreateCommentRequest) => {
    try {
      await createComment({
        ...request,
        parentId: comment.id,
      });
      setShowReplyEditor(false);
    } catch (error) {
      // Error handling
    }
  };

  const handleReaction = async (emoji: string) => {
    try {
      await addReaction({
        commentId: comment.id,
        emoji,
      });
      setShowReactions(false);
    } catch (error) {
      // Error handling
    }
  };

  const handleResolve = async () => {
    try {
      await updateComment(comment.id, {
        isResolved: !comment.isResolved,
      });
    } catch (error) {
      // Error handling
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return diffInMinutes + 'm ago';
    if (diffInMinutes < 1440) return Math.floor(diffInMinutes / 60) + 'h ago';
    return Math.floor(diffInMinutes / 1440) + 'd ago';
  };

  const indentLevel = Math.min(level, maxLevel);
  const hasReplies = comment.replies && comment.replies.length > 0;

  return (
    <div 
      className={cn(
        'group',
        level > 0 && 'ml-4 border-l border-border pl-4',
        className
      )}
    >
      <Card className={cn(
        'transition-colors',
        comment.isResolved && 'bg-muted/30',
        level === 0 && 'shadow-sm'
      )}>
        <CardContent className="p-4">
          {/* Comment header */}
          <div className="flex items-start gap-3">
            <Avatar className="h-8 w-8 flex-shrink-0">
              <AvatarImage src={comment.author.avatar || undefined} alt={comment.author.name} />
              <AvatarFallback className="bg-primary/10 text-primary font-medium text-xs">
                {comment.author.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              {/* Author and timestamp */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-medium text-sm">{comment.author.name}</span>
                <Badge variant="secondary" className="text-xs">
                  {comment.author.role}
                </Badge>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <time>{formatTimeAgo(comment.createdAt)}</time>
                </div>
                {comment.updatedAt && (
                  <span className="text-xs text-muted-foreground">(edited)</span>
                )}
                {comment.isResolved && (
                  <Badge variant="outline" className="text-xs">
                    <Check className="h-3 w-3 mr-1" />
                    Resolved
                  </Badge>
                )}
              </div>

              {/* Comment content */}
              <div className="mt-2">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>

              {/* Mentions */}
              {comment.mentions.length > 0 && (
                <div className="mt-2 flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <AtSign className="h-3 w-3" />
                    Mentioned:
                  </div>
                  {comment.mentions.map(user => (
                    <Badge key={user.id} variant="outline" className="text-xs">
                      {user.name}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Reactions */}
              {comment.reactions.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {comment.reactions.map(reaction => (
                    <Button
                      key={reaction.id}
                      variant="outline"
                      size="sm"
                      className="h-6 px-2 text-xs"
                      onClick={() => handleReaction(reaction.emoji)}
                    >
                      <span className="mr-1">{reaction.emoji}</span>
                      {reaction.count}
                    </Button>
                  ))}
                </div>
              )}

              {/* Action buttons */}
              <div className="mt-3 flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowReplyEditor(!showReplyEditor)}
                  className="h-7 px-2 text-xs"
                >
                  <Reply className="h-3 w-3 mr-1" />
                  Reply
                </Button>

                <div className="relative">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setShowReactions(!showReactions)}
                    className="h-7 px-2 text-xs"
                  >
                    <Heart className="h-3 w-3 mr-1" />
                    React
                  </Button>
                  
                  {showReactions && (
                    <div className="absolute bottom-full left-0 mb-1 p-2 bg-background border rounded-md shadow-lg z-10 flex gap-1">
                      {commonReactions.map(emoji => (
                        <Button
                          key={emoji}
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleReaction(emoji)}
                        >
                          {emoji}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>

                {level === 0 && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={handleResolve}
                    className="h-7 px-2 text-xs"
                  >
                    <Check className="h-3 w-3 mr-1" />
                    {comment.isResolved ? 'Unresolve' : 'Resolve'}
                  </Button>
                )}

                <Button 
                  variant="ghost" 
                  size="sm"
                  className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="More options"
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>

          {/* Reply editor */}
          {showReplyEditor && (
            <div className="mt-4 pt-4 border-t">
              <CommentEditor
                placeholder={'Reply to ' + comment.author.name + '...'}
                onSubmit={handleReply}
                onCancel={() => setShowReplyEditor(false)}
                documentId={documentId}
                parentId={comment.id}
                autoFocus
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Replies */}
      {hasReplies && (
        <div className="mt-3">
          {level < maxLevel && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowReplies(!showReplies)}
              className="h-6 px-2 text-xs text-muted-foreground mb-2"
            >
              {showReplies ? (
                <ChevronDown className="h-3 w-3 mr-1" />
              ) : (
                <ChevronRight className="h-3 w-3 mr-1" />
              )}
              {comment.replies?.length} {comment.replies?.length === 1 ? 'reply' : 'replies'}
            </Button>
          )}

          {showReplies && comment.replies && (
            <div className="space-y-3">
              {comment.replies.map(reply => (
                <CommentThread
                  key={reply.id}
                  comment={reply}
                  documentId={documentId}
                  level={level + 1}
                  maxLevel={maxLevel}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}