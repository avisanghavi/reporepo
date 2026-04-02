'use client';

import { useState, useEffect, useRef } from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { User, MentionSuggestion } from '@/types/collaboration.types';
import { cn } from '@/lib/utils';
import { AtSign } from 'lucide-react';

interface MentionAutocompleteProps {
  isOpen: boolean;
  suggestions: MentionSuggestion[];
  selectedIndex: number;
  onSelect: (user: User) => void;
  onClose: () => void;
  position?: { top: number; left: number };
  className?: string;
}

export default function MentionAutocomplete({
  isOpen,
  suggestions,
  selectedIndex,
  onSelect,
  onClose,
  position,
  className
}: MentionAutocompleteProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onClose]);

  if (!isOpen || suggestions.length === 0) {
    return null;
  }

  return (
    <Card 
      ref={containerRef}
      className={cn(
        'absolute z-50 w-72 shadow-lg border',
        className
      )}
      style={position}
    >
      <CardContent className="p-0">
        <div className="max-h-60 overflow-y-auto">
          {suggestions.map((suggestion, index) => (
            <Button
              key={suggestion.user.id}
              variant="ghost"
              className={cn(
                'w-full justify-start p-3 h-auto rounded-none',
                index === selectedIndex && 'bg-accent'
              )}
              onClick={() => onSelect(suggestion.user)}
            >
              <div className="flex items-center gap-3 w-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={suggestion.user.avatar || undefined} alt={suggestion.user.name} />
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                    {suggestion.user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 text-left">
                  <div className="font-medium text-sm">{suggestion.user.name}</div>
                  <div className="text-xs text-muted-foreground">{suggestion.user.email}</div>
                </div>
                
                <div className="flex items-center gap-1">
                  <AtSign className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{suggestion.user.role}</span>
                </div>
              </div>
            </Button>
          ))}
        </div>
        
        {suggestions.length > 0 && (
          <div className="px-3 py-2 border-t bg-muted/50 text-xs text-muted-foreground">
            Use ↑↓ to navigate, Enter to select, Esc to close
          </div>
        )}
      </CardContent>
    </Card>
  );
}