'use client';

import { useState, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import MentionAutocomplete from './MentionAutocomplete';
import type { User, MentionSuggestion, CreateCommentRequest } from '@/types/collaboration.types';
import { cn } from '@/lib/utils';
import { AtSign, Send, X } from 'lucide-react';

const commentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(1000, 'Comment is too long'),
});

type CommentFormData = z.infer<typeof commentSchema>;

interface CommentEditorProps {
  placeholder?: string;
  onSubmit: (request: CreateCommentRequest) => Promise<void>;
  onCancel?: () => void;
  documentId: string;
  parentId?: string;
  initialContent?: string;
  autoFocus?: boolean;
  className?: string;
  isLoading?: boolean;
}

// Mock users for mention suggestions
const MOCK_USERS: User[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@example.com', role: 'admin' },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com', role: 'member' },
  { id: '3', name: 'Carol Davis', email: 'carol@example.com', role: 'member' },
  { id: '4', name: 'David Wilson', email: 'david@example.com', role: 'viewer' },
  { id: '5', name: 'Emma Thompson', email: 'emma@example.com', role: 'member' },
];

export default function CommentEditor({
  placeholder = 'Add a comment...',
  onSubmit,
  onCancel,
  documentId,
  parentId,
  initialContent = '',
  autoFocus = false,
  className,
  isLoading = false
}: CommentEditorProps) {
  const [mentions, setMentions] = useState<User[]>([]);
  const [mentionSuggestions, setMentionSuggestions] = useState<MentionSuggestion[]>([]);
  const [showMentionPopup, setShowMentionPopup] = useState(false);
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0);
  const [mentionPosition, setMentionPosition] = useState({ top: 0, left: 0 });
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm<CommentFormData>({
    resolver: zodResolver(commentSchema),
    defaultValues: { content: initialContent },
  });

  const content = watch('content');

  const searchMentions = useCallback((query: string): MentionSuggestion[] => {
    if (query.length === 0) return [];
    
    return MOCK_USERS
      .filter(user => 
        user.name.toLowerCase().includes(query.toLowerCase()) ||
        user.email.toLowerCase().includes(query.toLowerCase())
      )
      .slice(0, 5)
      .map(user => ({
        id: user.id,
        user,
        relevanceScore: user.name.toLowerCase().startsWith(query.toLowerCase()) ? 1 : 0.5,
      }))
      .sort((a, b) => b.relevanceScore - a.relevanceScore);
  }, []);

  const selectMention = (user: User) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPosition = textarea.selectionStart;
    const value = textarea.value;
    const textBeforeCursor = value.substring(0, cursorPosition);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    
    if (lastAtIndex !== -1) {
      const textBeforeAt = value.substring(0, lastAtIndex);
      const textAfterCursor = value.substring(cursorPosition);
      const mentionText = '@' + user.name + ' ';
      const newValue = textBeforeAt + mentionText + textAfterCursor;
      
      setValue('content', newValue);
      
      // Add to mentions list if not already included
      if (!mentions.find(m => m.id === user.id)) {
        setMentions(prev => [...prev, user]);
      }
      
      // Move cursor after the mention
      setTimeout(() => {
        const newCursorPosition = lastAtIndex + mentionText.length;
        textarea.setSelectionRange(newCursorPosition, newCursorPosition);
        textarea.focus();
      }, 0);
    }
    
    setShowMentionPopup(false);
  };

  const removeMention = (userId: string) => {
    setMentions(prev => prev.filter(m => m.id !== userId));
    
    // Also remove from content
    const user = mentions.find(m => m.id === userId);
    if (user) {
      const regex = new RegExp('@' + user.name + '\\s?', 'g');
      const newContent = content.replace(regex, '');
      setValue('content', newContent);
    }
  };

  const onFormSubmit = async (data: CommentFormData) => {
    try {
      await onSubmit({
        content: data.content,
        documentId,
        parentId,
        mentions: mentions.map(m => m.id),
      });
      
      reset();
      setMentions([]);
    } catch (error) {
      // Error handling is done in the parent component
    }
  };

  const handleCancel = () => {
    reset();
    setMentions([]);
    onCancel?.();
  };

  return (
    <div className={cn('relative', className)}>
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="content" className="sr-only">Comment content</Label>
          <Textarea
            id="content"
            {...register('content')}
            ref={(e) => {
              register('content').ref(e);
              if (e) {
                textareaRef.current = e;
              }
            }}
            placeholder={placeholder}
            autoFocus={autoFocus}
            className="min-h-[80px] resize-none"
            aria-invalid={!!errors.content}
          />
          {errors.content && (
            <p className="text-sm text-destructive" role="alert">
              {errors.content.message}
            </p>
          )}
        </div>

        {/* Mentioned users */}
        {mentions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <AtSign className="h-3 w-3" />
              Mentioning:
            </div>
            {mentions.map(user => (
              <Badge 
                key={user.id} 
                variant="secondary" 
                className="flex items-center gap-1.5 pl-1"
              >
                <Avatar className="h-4 w-4">
                  <AvatarImage src={user.avatar || undefined} alt={user.name} />
                  <AvatarFallback className="bg-primary/10 text-primary text-xs">
                    {user.name[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs">{user.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-3 w-3 p-0 hover:bg-destructive hover:text-destructive-foreground"
                  onClick={() => removeMention(user.id)}
                  aria-label={'Remove ' + user.name + ' mention'}
                >
                  <X className="h-2 w-2" />
                </Button>
              </Badge>
            ))}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            Type @ to mention someone • Ctrl+Enter to send
          </div>
          
          <div className="flex items-center gap-2">
            {onCancel && (
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                onClick={handleCancel}
                disabled={isSubmitting || isLoading}
              >
                Cancel
              </Button>
            )}
            
            <Button 
              type="submit" 
              size="sm" 
              disabled={isSubmitting || isLoading || !content.trim()}
            >
              {isSubmitting || isLoading ? (
                'Posting...'
              ) : (
                <>
                  <Send className="mr-1 h-3 w-3" />
                  {parentId ? 'Reply' : 'Comment'}
                </>
              )}
            </Button>
          </div>
        </div>
      </form>

      {/* Mention autocomplete popup */}
      <MentionAutocomplete
        isOpen={showMentionPopup}
        suggestions={mentionSuggestions}
        selectedIndex={selectedMentionIndex}
        onSelect={selectMention}
        onClose={() => setShowMentionPopup(false)}
        position={mentionPosition}
      />
    </div>
  );
}