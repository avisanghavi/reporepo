'use client';

import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import type { User } from '@/types/collaboration.types';
import { cn } from '@/lib/utils';

interface AvatarStackProps {
  users: User[];
  maxVisible?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'h-6 w-6 text-xs',
  md: 'h-8 w-8 text-sm',
  lg: 'h-10 w-10 text-base',
};

const overlapClasses = {
  sm: '-ml-2',
  md: '-ml-3',
  lg: '-ml-4',
};

export default function AvatarStack({ 
  users, 
  maxVisible = 5, 
  size = 'md',
  className 
}: AvatarStackProps) {
  const visibleUsers = users.slice(0, maxVisible);
  const remainingCount = Math.max(0, users.length - maxVisible);

  return (
    <div className={cn('flex items-center', className)} title={users.map(u => u.name).join(', ')}>
      {visibleUsers.map((user, index) => (
        <Avatar 
          key={user.id}
          className={cn(
            sizeClasses[size],
            index > 0 && overlapClasses[size],
            'border-2 border-background relative z-10',
            'hover:z-20 transition-transform hover:scale-105'
          )}
          title={`${user.name} (${user.email})`}
        >
          <AvatarImage src={user.avatar || undefined} alt={user.name} />
          <AvatarFallback className="bg-primary/10 text-primary font-medium">
            {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
          </AvatarFallback>
        </Avatar>
      ))}
      
      {remainingCount > 0 && (
        <div 
          className={cn(
            sizeClasses[size],
            overlapClasses[size],
            'rounded-full bg-muted border-2 border-background',
            'flex items-center justify-center font-medium text-muted-foreground',
            'hover:bg-muted/80 cursor-pointer transition-colors'
          )}
          title={users.slice(maxVisible).map(u => u.name).join(', ')}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  );
}