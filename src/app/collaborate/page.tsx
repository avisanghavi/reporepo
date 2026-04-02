'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PresenceBar from '@/components/collaborate/PresenceBar';
import ActivityFeed from '@/components/collaborate/ActivityFeed';
import ActivityHeatmap from '@/components/collaborate/ActivityHeatmap';
import CommentThread from '@/components/collaborate/CommentThread';
import CommentEditor from '@/components/collaborate/CommentEditor';
import { useCollaborationStore } from '@/stores/collaboration.store';
import { usePresence } from '@/hooks/usePresence';
import { cn } from '@/lib/utils';
import { 
  Activity, 
  MessageSquare, 
  Calendar,
  Users,
  Settings,
  Bell,
  Search,
  Plus,
  Filter,
  BarChart3,
  Grid3X3
} from 'lucide-react';

export default function CollaboratePage() {
  const [activeTab, setActiveTab] = useState('feed');
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  
  const { 
    comments, 
    getCommentsByDocument,
    createComment
  } = useCollaborationStore();
  
  const { 
    totalOnline,
    currentUser 
  } = usePresence();

  const documentComments = selectedDocument ? getCommentsByDocument(selectedDocument) : [];

  const sidebarItems = [
    { id: 'feed', label: 'Activity Feed', icon: Activity, badge: null },
    { id: 'comments', label: 'Comments', icon: MessageSquare, badge: comments.filter(c => !c.isResolved).length },
    { id: 'heatmap', label: 'Analytics', icon: BarChart3, badge: null },
    { id: 'presence', label: 'Team Status', icon: Users, badge: totalOnline },
  ];

  const handleCommentCreate = async (request: any) => {
    await createComment(request);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center px-6">
          <div className="flex items-center gap-3">
            <Grid3X3 className="h-6 w-6 text-primary" />
            <h1 className="font-semibold">Collaboration Dashboard</h1>
          </div>
          
          <div className="ml-auto flex items-center gap-3">
            <Button variant="ghost" size="sm" aria-label="Search">
              <Search className="h-4 w-4" />
            </Button>
            
            <Button variant="ghost" size="sm" className="relative" aria-label="Notifications">
              <Bell className="h-4 w-4" />
              <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-primary" />
            </Button>
            
            <Separator orientation="vertical" className="h-6" />
            
            <Button variant="ghost" size="sm" aria-label="Settings">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Presence bar */}
      <div className="border-b">
        <div className="px-6 py-3">
          <PresenceBar />
        </div>
      </div>

      {/* Main content */}
      <div className="flex">
        {/* Sidebar */}
        <aside className={cn(
          'sticky top-[120px] h-[calc(100vh-120px)] border-r bg-background transition-all duration-200',
          sidebarExpanded ? 'w-80' : 'w-16'
        )}>
          <div className="flex flex-col h-full">
            <div className="p-4">
              <div className="flex items-center justify-between">
                {sidebarExpanded && (
                  <h2 className="font-medium text-sm text-muted-foreground">Navigation</h2>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSidebarExpanded(!sidebarExpanded)}
                  aria-label={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
                >
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <nav className="flex-1 px-2">
              <div className="space-y-1">
                {sidebarItems.map(item => (
                  <Button
                    key={item.id}
                    variant={activeTab === item.id ? 'secondary' : 'ghost'}
                    className={cn(
                      'w-full justify-start',
                      !sidebarExpanded && 'px-2'
                    )}
                    onClick={() => setActiveTab(item.id)}
                  >
                    <item.icon className={cn('h-4 w-4', sidebarExpanded && 'mr-2')} />
                    {sidebarExpanded && (
                      <>
                        <span>{item.label}</span>
                        {item.badge !== null && item.badge > 0 && (
                          <Badge variant="secondary" className="ml-auto text-xs">
                            {item.badge}
                          </Badge>
                        )}
                      </>
                    )}
                  </Button>
                ))}
              </div>
            </nav>

            {sidebarExpanded && (
              <div className="p-4 border-t">
                <Button className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  New Document
                </Button>
              </div>
            )}
          </div>
        </aside>

        {/* Main content area */}
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            {/* Content based on active tab */}
            {activeTab === 'feed' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">Activity Feed</h2>
                    <p className="text-muted-foreground mt-1">
                      Stay updated with your team's latest activity
                    </p>
                  </div>
                </div>
                
                <ActivityFeed />
              </div>
            )}

            {activeTab === 'comments' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">Comments & Discussions</h2>
                    <p className="text-muted-foreground mt-1">
                      Manage conversations across your documents
                    </p>
                  </div>
                </div>

                {selectedDocument ? (
                  <div className="space-y-6">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle>Comments for Document</CardTitle>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedDocument(null)}
                          >
                            Back to All
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <CommentEditor
                          documentId={selectedDocument}
                          onSubmit={handleCommentCreate}
                          placeholder="Add a comment to this document..."
                        />
                      </CardContent>
                    </Card>

                    <div className="space-y-4">
                      {documentComments.map(comment => (
                        <CommentThread
                          key={comment.id}
                          comment={comment}
                          documentId={selectedDocument}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-6">
                    {comments.slice(0, 10).map(comment => (
                      <CommentThread
                        key={comment.id}
                        comment={comment}
                        documentId={comment.documentId}
                      />
                    ))}

                    {comments.length === 0 && (
                      <Card>
                        <CardContent className="p-12 text-center">
                          <div className="rounded-full bg-muted p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                            <MessageSquare className="h-8 w-8 text-muted-foreground" />
                          </div>
                          <h3 className="text-lg font-semibold">No comments yet</h3>
                          <p className="text-muted-foreground mt-1">
                            Comments will appear here as your team collaborates on documents.
                          </p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'heatmap' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">Team Analytics</h2>
                    <p className="text-muted-foreground mt-1">
                      Visualize team engagement and activity patterns
                    </p>
                  </div>
                </div>
                
                <ActivityHeatmap />
              </div>
            )}

            {activeTab === 'presence' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">Team Status</h2>
                    <p className="text-muted-foreground mt-1">
                      See who's online and what they're working on
                    </p>
                  </div>
                </div>
                
                <div className="grid gap-6">
                  <PresenceBar />
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Real-time Collaboration</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">
                        Advanced presence features coming soon...
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}