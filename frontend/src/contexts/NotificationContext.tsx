// DEPRECATED: This file is replaced by SocketContext.tsx
// This context is kept for backwards compatibility but should not be used in new code
// Use useSocketNotification() from SocketContext.tsx instead

"use client";

import React, { createContext, useContext, ReactNode } from 'react';
import { useSocketNotification } from './SocketContext';

interface NotificationContextType {
  unreadCount: number;
  isConnected: boolean;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Legacy wrapper - delegates to main SocketContext
export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const { unreadCount, isConnected } = useSocketNotification();

  const value = { unreadCount, isConnected };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// Legacy hook - use useSocketNotification() instead
export const useNotifications = (): NotificationContextType => {
  console.warn('⚠️ useNotifications is deprecated. Use useSocketNotification() from SocketContext.tsx instead.');
  
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider. Use useSocketNotification() instead.');
  }
  return context;
};