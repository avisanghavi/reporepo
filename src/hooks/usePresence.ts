'use client';

import { useEffect, useRef } from 'react';
import { usePresenceStore } from '@/stores/presence.store';

interface UsePresenceOptions {
  autoFetch?: boolean;
  pollingInterval?: number;
}

export function usePresence(options: UsePresenceOptions = {}) {
  const {
    autoFetch = true,
    pollingInterval = 30000, // 30 seconds
  } = options;

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const {
    presence,
    totalOnline,
    isLoading,
    error,
    currentUser,
    fetchPresence,
    updateUserStatus,
    updateUserDocument,
    updateCursor,
    getOnlineUsers,
    getUserPresence,
  } = usePresenceStore();

  useEffect(() => {
    if (autoFetch) {
      // Initial fetch
      fetchPresence();

      // Set up polling for real-time updates
      intervalRef.current = setInterval(() => {
        fetchPresence();
      }, pollingInterval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [autoFetch, pollingInterval, fetchPresence]);

  // Simulate real-time cursor updates
  const simulateRealTimeUpdates = () => {
    const onlineUsers = getOnlineUsers();
    
    onlineUsers.forEach(user => {
      const userPresence = getUserPresence(user.id);
      if (userPresence && Math.random() > 0.8) { // 20% chance to update
        updateCursor(user.id, {
          x: Math.random() * 800,
          y: Math.random() * 600,
          documentId: userPresence.currentDocument || 'doc-1',
        });
      }
    });
  };

  useEffect(() => {
    // Simulate cursor movements every 5 seconds
    const cursorInterval = setInterval(simulateRealTimeUpdates, 5000);
    
    return () => clearInterval(cursorInterval);
  }, []);

  return {
    presence,
    totalOnline,
    isLoading,
    error,
    currentUser,
    onlineUsers: getOnlineUsers(),
    
    // Actions
    updateStatus: updateUserStatus,
    updateDocument: updateUserDocument,
    updateCursor,
    refresh: fetchPresence,
    getUserPresence,
  };
}