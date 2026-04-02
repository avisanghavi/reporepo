'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import ActivityItem from './ActivityItem';
import FocusModeToggle from './FocusModeToggle';
import { useCollaborationStore } from '@/stores/collaboration.store';
import { cn } from '@/lib/utils';
import { 
  Search, 
  Filter, 
  RefreshCw, 
  Activity,
  Users,
  Calendar,
  ChevronDown,
  AlertCircle,
  Loader2
} from 'lucide-react';

interface ActivityFeedProps {
  className?: string;
  showHeader?: boolean;
  maxHeight?: string;
}

export default function ActivityFeed({ 
  className, 
  showHeader = true,
  maxHeight = '600px'
}: ActivityFeedProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const {
    activities,
    isLoadingActivities,
    activitiesError,
    hasMoreActivities,
    searchQuery,
    focusMode,
    setSearchQuery,
    fetchActivityFeed,
    loadMoreActivities,
    getFilteredActivities,
  } = useCollaborationStore();

  const filteredActivities = getFilteredActivities();

  useEffect(() => {
    // Initial load
    fetchActivityFeed(true);
  }, [fetchActivityFeed]);

  const handleRefresh = () => {
    fetchActivityFeed(true);
  };

  const handleLoadMore = () => {
    if (!isLoadingActivities && hasMoreActivities) {
      loadMoreActivities();
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Group activities by date
  const groupedActivities = filteredActivities.reduce((groups, activity) => {
    const date = new Date(activity.timestamp).toLocaleDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(activity);
    return groups;
  }, {} as Record<string, typeof filteredActivities>);

  const formatGroupDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  if (activitiesError) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>Failed to load activity feed: {activitiesError}</span>
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                <RefreshCw className="h-4 w-4 mr-1" />
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      {showHeader && (
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Activity Feed
              {filteredActivities.length !== activities.length && (
                <Badge variant="secondary" className="text-xs">
                  {filteredActivities.length} of {activities.length}
                </Badge>
              )}
            </CardTitle>
            
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleRefresh}
                disabled={isLoadingActivities}
                aria-label="Refresh activity feed"
              >
                <RefreshCw className={cn('h-4 w-4', isLoadingActivities && 'animate-spin')} />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                aria-label={isExpanded ? 'Collapse activity feed' : 'Expand activity feed'}
              >
                <ChevronDown className={cn('h-4 w-4 transition-transform', isExpanded && 'rotate-180')} />
              </Button>
            </div>
          </div>

          {/* Search and filters */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search activities..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="pl-9"
              />
            </div>

            <div className="flex items-center justify-between">
              <FocusModeToggle />
              
              {focusMode.enabled && (
                <Badge variant="outline" className="text-xs">
                  <Filter className="h-3 w-3 mr-1" />
                  Focused view active
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
      )}

      <CardContent className="p-0">
        <ScrollArea 
          className={cn(
            'px-6 pb-6',
            !isExpanded && `max-h-[${maxHeight}]`
          )}
        >
          {isLoadingActivities && activities.length === 0 ? (
            /* Loading skeleton */
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <div className="h-4 w-20 bg-muted rounded animate-pulse" />
                  <div className="space-y-3">
                    {[...Array(2)].map((_, j) => (
                      <div key={j} className="flex gap-3">
                        <div className="h-8 w-8 bg-muted rounded-full animate-pulse" />
                        <div className="space-y-2 flex-1">
                          <div className="h-4 w-3/4 bg-muted rounded animate-pulse" />
                          <div className="h-3 w-1/2 bg-muted rounded animate-pulse" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : filteredActivities.length === 0 ? (
            /* Empty state */
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="rounded-full bg-muted p-4 mb-4">
                <Activity className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">
                {searchQuery || focusMode.enabled ? 'No matching activity' : 'No activity yet'}
              </h3>
              <p className="text-muted-foreground mt-1 max-w-sm">
                {searchQuery 
                  ? 'Try adjusting your search terms or filters.'
                  : focusMode.enabled
                  ? 'Try adjusting your focus mode settings.'
                  : 'Activity will appear here as your team collaborates.'
                }
              </p>
              {(searchQuery || focusMode.enabled) && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-4"
                  onClick={() => {
                    setSearchQuery('');
                    // Reset focus mode could go here
                  }}
                >
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            /* Activity groups */
            <div className="space-y-6">
              {Object.entries(groupedActivities).map(([date, dateActivities]) => (
                <div key={date}>
                  <div className="flex items-center gap-3 mb-3">
                    <h4 className="text-sm font-medium text-muted-foreground">
                      {formatGroupDate(date)}
                    </h4>
                    <Separator className="flex-1" />
                    <Badge variant="secondary" className="text-xs">
                      {dateActivities.length}
                    </Badge>
                  </div>
                  
                  <div className="space-y-4 group">
                    {dateActivities.map((activity) => (
                      <ActivityItem
                        key={activity.id}
                        activity={activity}
                        onCommentClick={(documentId) => {
                          // Handle comment navigation
                          console.log('Navigate to comments for:', documentId);
                        }}
                        onUserClick={(userId) => {
                          // Handle user profile navigation
                          console.log('Navigate to user:', userId);
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}

              {/* Load more button */}
              {hasMoreActivities && (
                <div className="flex justify-center pt-4">
                  <Button 
                    variant="outline" 
                    onClick={handleLoadMore}
                    disabled={isLoadingActivities}
                    className="w-full"
                  >
                    {isLoadingActivities ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Loading more...
                      </>
                    ) : (
                      'Load more activity'
                    )}
                  </Button>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}