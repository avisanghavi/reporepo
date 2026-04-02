'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useCollaborationStore } from '@/stores/collaboration.store';
import type { ActivityItem } from '@/types/collaboration.types';
import { cn } from '@/lib/utils';
import { 
  Focus, 
  Filter, 
  AtSign, 
  User,
  Edit3,
  MessageSquare,
  Upload,
  UserCheck,
  Plus,
  Settings
} from 'lucide-react';

interface FocusModeToggleProps {
  className?: string;
}

const activityTypeLabels: Record<ActivityItem['type'], { label: string; icon: React.ComponentType<any> }> = {
  document_edit: { label: 'Document Edits', icon: Edit3 },
  comment: { label: 'Comments', icon: MessageSquare },
  mention: { label: 'Mentions', icon: AtSign },
  file_upload: { label: 'File Uploads', icon: Upload },
  status_change: { label: 'Status Changes', icon: UserCheck },
  document_create: { label: 'Document Creation', icon: Plus },
};

export default function FocusModeToggle({ className }: FocusModeToggleProps) {
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  
  const { focusMode, setFocusMode } = useCollaborationStore();

  const handleToggleFocusMode = () => {
    setFocusMode({ enabled: !focusMode.enabled });
  };

  const handleFilterChange = (key: keyof typeof focusMode.filters, value: boolean) => {
    setFocusMode({
      filters: {
        ...focusMode.filters,
        [key]: value,
      },
    });
  };

  const handleExcludeTypeChange = (type: ActivityItem['type'], exclude: boolean) => {
    const currentExcluded = focusMode.filters.excludeTypes;
    const newExcluded = exclude
      ? [...currentExcluded, type]
      : currentExcluded.filter(t => t !== type);
    
    setFocusMode({
      filters: {
        ...focusMode.filters,
        excludeTypes: newExcluded,
      },
    });
  };

  const activeFiltersCount = [
    focusMode.filters.onlyMentions,
    focusMode.filters.onlyAssigned,
    focusMode.filters.excludeTypes.length > 0,
  ].filter(Boolean).length;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Focus mode toggle */}
      <div className="flex items-center gap-2">
        <Switch
          id="focus-mode"
          checked={focusMode.enabled}
          onCheckedChange={handleToggleFocusMode}
          aria-label="Toggle focus mode"
        />
        <Label htmlFor="focus-mode" className="flex items-center gap-1 cursor-pointer">
          <Focus className="h-4 w-4" />
          Focus Mode
        </Label>
        {focusMode.enabled && (
          <Badge variant="secondary" className="text-xs">
            Active
          </Badge>
        )}
      </div>

      {/* Filter configuration */}
      <Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
        <DialogTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className="relative"
            disabled={!focusMode.enabled}
          >
            <Filter className="h-4 w-4 mr-1" />
            Filters
            {activeFiltersCount > 0 && (
              <Badge 
                variant="secondary" 
                className="ml-1 text-xs h-4 w-4 p-0 flex items-center justify-center"
              >
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        </DialogTrigger>
        
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Focus Mode Filters
            </DialogTitle>
            <DialogDescription>
              Customize what activity appears in your focused view.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Quick filters */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Quick Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AtSign className="h-4 w-4 text-muted-foreground" />
                    <Label htmlFor="only-mentions" className="text-sm">Only show mentions</Label>
                  </div>
                  <Switch
                    id="only-mentions"
                    checked={focusMode.filters.onlyMentions}
                    onCheckedChange={(checked) => handleFilterChange('onlyMentions', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <Label htmlFor="only-assigned" className="text-sm">Only assigned to me</Label>
                  </div>
                  <Switch
                    id="only-assigned"
                    checked={focusMode.filters.onlyAssigned}
                    onCheckedChange={(checked) => handleFilterChange('onlyAssigned', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            <Separator />

            {/* Activity type filters */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Hide Activity Types</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(activityTypeLabels).map(([type, { label, icon: Icon }]) => (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <Label 
                        htmlFor={`exclude-${type}`} 
                        className="text-sm cursor-pointer"
                      >
                        {label}
                      </Label>
                    </div>
                    <Checkbox
                      id={`exclude-${type}`}
                      checked={focusMode.filters.excludeTypes.includes(type as ActivityItem['type'])}
                      onCheckedChange={(checked) => 
                        handleExcludeTypeChange(type as ActivityItem['type'], !!checked)
                      }
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-between">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setFocusMode({
                    filters: {
                      onlyMentions: false,
                      onlyAssigned: false,
                      excludeTypes: [],
                    },
                  });
                }}
              >
                Reset Filters
              </Button>
              
              <Button size="sm" onClick={() => setIsConfigOpen(false)}>
                Done
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}