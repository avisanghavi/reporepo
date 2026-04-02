'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import AvatarStack from './AvatarStack';
import { useCollaborationStore } from '@/stores/collaboration.store';
import type { User } from '@/types/collaboration.types';
import { cn } from '@/lib/utils';
import { 
  Calendar,
  TrendingUp,
  Users,
  Activity,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react';

interface ActivityHeatmapProps {
  className?: string;
}

export default function ActivityHeatmap({ className }: ActivityHeatmapProps) {
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [hoveredCell, setHoveredCell] = useState<{ date: string; user: User; count: number } | null>(null);
  
  const {
    heatmapData,
    isLoadingHeatmap,
    heatmapError,
    fetchHeatmapData
  } = useCollaborationStore();

  useEffect(() => {
    fetchHeatmapData();
  }, [fetchHeatmapData]);

  if (isLoadingHeatmap && !heatmapData) {
    return (
      <Card className={className}>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 bg-muted rounded animate-pulse" />
            <div className="h-5 w-32 bg-muted rounded animate-pulse" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 84 }).map((_, i) => (
              <div key={i} className="h-3 w-3 bg-muted rounded-sm animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (heatmapError) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-destructive">
              <Activity className="h-4 w-4" />
              <span className="text-sm">Failed to load heatmap data</span>
            </div>
            <Button variant="outline" size="sm" onClick={fetchHeatmapData}>
              <RefreshCw className="h-4 w-4 mr-1" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!heatmapData) {
    return null;
  }

  // Filter data based on selected users and date range
  const filteredUsers = selectedUsers.length > 0 
    ? heatmapData.users.filter(u => selectedUsers.includes(u.id))
    : heatmapData.users;

  const daysToShow = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - (daysToShow - 1) * 24 * 60 * 60 * 1000);

  // Generate date range
  const dateLabels: string[] = [];
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    dateLabels.push(d.toISOString().split('T')[0]);
  }

  // Get activity intensity for a specific date and user
  const getActivityIntensity = (date: string, userId: string): number => {
    const dataPoint = heatmapData.data.find(d => d.date === date && d.userId === userId);
    return dataPoint?.activityCount || 0;
  };

  // Calculate max activity for color scaling
  const maxActivity = Math.max(
    ...heatmapData.data
      .filter(d => filteredUsers.some(u => u.id === d.userId))
      .map(d => d.activityCount),
    1
  );

  // Get intensity color class
  const getIntensityClass = (intensity: number): string => {
    const ratio = intensity / maxActivity;
    if (ratio === 0) return 'bg-muted';
    if (ratio <= 0.25) return 'bg-primary/20';
    if (ratio <= 0.5) return 'bg-primary/40';
    if (ratio <= 0.75) return 'bg-primary/60';
    return 'bg-primary';
  };

  const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Activity Heatmap
          </CardTitle>
          
          <div className="flex items-center gap-2">
            <Select value={dateRange} onValueChange={(value) => setDateRange(value as typeof dateRange)}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7 days</SelectItem>
                <SelectItem value="30d">30 days</SelectItem>
                <SelectItem value="90d">90 days</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="ghost" size="sm" aria-label="Download heatmap">
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Summary stats */}
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <TrendingUp className="h-4 w-4" />
            <span>{heatmapData.summary.totalActivity} total activities</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{heatmapData.users.length} team members</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* User filter */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">Filter by users:</span>
          <AvatarStack 
            users={filteredUsers.length > 0 ? filteredUsers : heatmapData.users} 
            maxVisible={5}
            size="sm"
          />
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setSelectedUsers([])}
            disabled={selectedUsers.length === 0}
          >
            <Filter className="h-3 w-3 mr-1" />
            {selectedUsers.length > 0 ? 'Clear filter' : 'All users'}
          </Button>
        </div>

        <Separator />

        {/* Heatmap grid */}
        <div className="space-y-3">
          {filteredUsers.map(user => (
            <div key={user.id} className="space-y-2">
              {/* User header */}
              <div className="flex items-center gap-2">
                <div className="text-xs font-medium text-muted-foreground w-20 truncate">
                  {user.name.split(' ')[0]}
                </div>
                <div className="flex-1 grid gap-1" style={{ gridTemplateColumns: `repeat(${Math.min(dateLabels.length, 30)}, minmax(0, 1fr))` }}>
                  {dateLabels.slice(0, 30).map(date => {
                    const intensity = getActivityIntensity(date, user.id);
                    return (
                      <div
                        key={date}
                        className={cn(
                          'h-3 w-3 rounded-sm cursor-pointer transition-all hover:scale-110',
                          getIntensityClass(intensity)
                        )}
                        onMouseEnter={() => setHoveredCell({ date, user, count: intensity })}
                        onMouseLeave={() => setHoveredCell(null)}
                        title={`${user.name} - ${formatDate(date)}: ${intensity} activities`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          ))}

          {/* Date labels */}
          <div className="flex items-center gap-2 mt-4">
            <div className="w-20" />
            <div className="flex-1 grid gap-1" style={{ gridTemplateColumns: `repeat(${Math.min(dateLabels.length, 30)}, minmax(0, 1fr))` }}>
              {dateLabels.slice(0, 30).map((date, index) => (
                <div 
                  key={date}
                  className="text-xs text-muted-foreground text-center"
                  style={{ 
                    visibility: index % Math.ceil(dateLabels.length / 6) === 0 ? 'visible' : 'hidden'
                  }}
                >
                  {formatDate(date)}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 pt-4 border-t">
          <span className="text-xs text-muted-foreground">Less</span>
          <div className="flex gap-1">
            {['bg-muted', 'bg-primary/20', 'bg-primary/40', 'bg-primary/60', 'bg-primary'].map((colorClass, index) => (
              <div
                key={index}
                className={cn('h-3 w-3 rounded-sm', colorClass)}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">More</span>

          {/* Tooltip */}
          {hoveredCell && (
            <div className="ml-auto">
              <Badge variant="secondary" className="text-xs">
                {hoveredCell.user.name} • {formatDate(hoveredCell.date)} • {hoveredCell.count} activities
              </Badge>
            </div>
          )}
        </div>

        {/* Most active info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="text-xs">
            <span className="text-muted-foreground">Most active day: </span>
            <span className="font-medium">
              {formatDate(heatmapData.summary.mostActiveDay)}
            </span>
          </div>
          <div className="text-xs">
            <span className="text-muted-foreground">Most active user: </span>
            <span className="font-medium">
              {heatmapData.summary.mostActiveUser.name}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}