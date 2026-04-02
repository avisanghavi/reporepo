'use client';

import { useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import AvatarStack from './AvatarStack';
import { usePresence } from '@/hooks/usePresence';
import { cn } from '@/lib/utils';
import { Users, Activity, Eye } from 'lucide-react';

interface PresenceBarProps {
  className?: string;
}

const statusColors = {
  online: 'bg-green-500',
  away: 'bg-yellow-500',
  busy: 'bg-destructive',
  offline: 'bg-muted',
};

const statusLabels = {
  online: 'Online',
  away: 'Away',
  busy: 'Busy',
  offline: 'Offline',
};

export default function PresenceBar({ className }: PresenceBarProps) {
  const {
    presence,
    totalOnline,
    isLoading,
    error,
    onlineUsers,
    refresh,
  } = usePresence();

  // Group presence by status
  const presenceByStatus = presence.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const currentlyViewing = presence.filter(p => p.currentDocument).length;

  if (isLoading && presence.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-4 w-4 rounded bg-muted animate-pulse" />
            <div className="h-4 w-32 rounded bg-muted animate-pulse" />
            <div className="ml-auto flex gap-1">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-8 w-8 rounded-full bg-muted animate-pulse" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={cn('border-destructive', className)}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-destructive">
              <Activity className="h-4 w-4" />
              <span className="text-sm">Failed to load presence data</span>
            </div>
            <Button variant="outline" size="sm" onClick={refresh}>
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            {/* Online indicator */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="h-3 w-3 rounded-full bg-green-500" />
                <div className="absolute inset-0 h-3 w-3 rounded-full bg-green-500 animate-pulse" />
              </div>
              <span className="text-sm font-medium">
                {totalOnline} online
              </span>
            </div>

            <Separator orientation="vertical" className="h-4" />

            {/* Status breakdown */}
            <div className="flex items-center gap-4">
              {Object.entries(presenceByStatus).map(([status, count]) => (
                <div key={status} className="flex items-center gap-1.5">
                  <div 
                    className={cn(
                      'h-2 w-2 rounded-full',
                      statusColors[status as keyof typeof statusColors]
                    )} 
                  />
                  <span className="text-xs text-muted-foreground">
                    {count} {statusLabels[status as keyof typeof statusLabels].toLowerCase()}
                  </span>
                </div>
              ))}
            </div>

            {currentlyViewing > 0 && (
              <>
                <Separator orientation="vertical" className="h-4" />
                <div className="flex items-center gap-1.5">
                  <Eye className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {currentlyViewing} viewing documents
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Avatar stack */}
          <div className="flex items-center gap-3">
            {totalOnline > 0 && (
              <AvatarStack 
                users={onlineUsers} 
                maxVisible={4} 
                size="sm"
                className="flex-shrink-0"
              />
            )}
            
            <Button variant="ghost" size="sm" className="text-xs">
              <Users className="mr-1 h-3 w-3" />
              View All
            </Button>
          </div>
        </div>
        
        {/* Active documents */}
        {presence.some(p => p.currentDocument) && (
          <div className="mt-3 pt-3 border-t">
            <div className="text-xs text-muted-foreground mb-2">Currently active:</div>
            <div className="flex flex-wrap gap-1">
              {Array.from(new Set(presence.filter(p => p.currentDocument).map(p => p.currentDocument)))
                .slice(0, 3)
                .map(doc => (
                  <Badge key={doc} variant="secondary" className="text-xs">
                    {doc}
                  </Badge>
                ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}