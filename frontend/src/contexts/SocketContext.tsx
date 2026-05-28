'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { socketManager } from '../lib/socketNotification';
import { notificationApi } from '@/services/notificationService';
import { toast } from 'sonner';

export interface Notification {
  notificationId: number;
  userId: number;
  appointmentId?: number;
  type: 'REMINDER' | 'ALERT' | 'SYSTEM' | string;
  title: string;
  content: string;
  remindAt?: string;
  sent: boolean;
  isRead: boolean;
  createdAt: string;
  scheduledTime?: string;
  metadata?: any;
}
export interface NotificationResponse {
  notifications: NotificationData[];
  hasMore: boolean;
}

export interface NotificationData {
  data: Notification[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface SocketContextType {
  // Connection
  isConnected: boolean;
  isInitialized: boolean;

  // Authentication (derived from localStorage)
  getCurrentUser: () => { userId: string; accessToken: string; isAuthenticated: boolean } | null;
  login: (userId: string) => void;
  logout: () => void;

  // Notifications
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (notificationId: number) => void;
  markAllAsRead: () => void;
  getNotifications: (limit?: number, offset?: number) => void;
  hasMore: boolean;
  addNotification: (notification: Notification) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const useSocketNotification = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

interface SocketProviderProps {
  children: React.ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  // Listen to Redux user state for automatic socket connection
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.user);
  const isAuthenticated = !!user.accessToken;

  const addNotification = useCallback((notification: Notification) => {
    setNotifications(prev => [notification, ...prev]);
    setUnreadCount(prev => prev + 1);
    toast.success(`💬 ${notification.title}`, { duration: 4000 });
  }, []);

  // Get user info from localStorage/Redux (persistent state)
  const getCurrentUser = useCallback(() => {
    if (typeof window === 'undefined') return null;

    try {
      const accessToken = localStorage.getItem('accessToken');
      const userId = localStorage.getItem('userId');

      if (accessToken && userId) {
        return {
          userId,
          accessToken,
          isAuthenticated: true
        };
      }
    } catch (error) {
      // Silently handle error - user data might not be available
    }

    return null;
  }, []);

  // Listen to Redux user state for automatic socket connection
  useEffect(() => {
    if (isAuthenticated && user.sub && !isConnected) {
      initializeConnections(user.sub.toString());
    } else if (!isAuthenticated && isConnected) {
      socketManager.disconnectAll();
      setIsConnected(false);
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [isAuthenticated, user.sub, isConnected]);

  // Fallback: Initialize connections when localStorage user is available
  useEffect(() => {
    // Only run if Redux state doesn't have user info yet
    if (!isAuthenticated && !isInitialized) {
      const localUser = getCurrentUser();
      if (localUser && localUser.isAuthenticated && !isConnected) {
        initializeConnections(localUser.userId);
      }
      setIsInitialized(true);
    }
  }, [isAuthenticated, isInitialized, isConnected]);

  // Listen for storage changes (when user logs in/out in another tab)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'accessToken' || e.key === 'userId') {
        const user = getCurrentUser();
        if (user && user.isAuthenticated && !isConnected) {
          initializeConnections(user.userId);
        } else if (!user && isConnected) {
          socketManager.disconnectAll();
          setIsConnected(false);
          setNotifications([]);
          setUnreadCount(0);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [getCurrentUser, isConnected]);

  const initializeConnections = async (userId: string) => {
    try {
      if (!userId) return;

      socketManager.setUserId(userId);

      const notificationSocket = socketManager.connectNotification();
      setIsConnected(true);

      // === NOTIFICATION SOCKET LISTENERS ===
      // Regular notifications (not broadcast)
      notificationSocket.on('notification', (notification: Notification) => {
        // Validate regular notification
        if (!notification || !notification.title || !notification.content) {
          return;
        }

        // Only handle if it's not a broadcast notification
        if (!notification.metadata?.isBroadcast) {
          setNotifications(prev => [notification, ...prev]);
          setUnreadCount(prev => prev + 1);

          // Invalidate RTK Query cache to refresh notification lists
          dispatch(notificationApi.util.invalidateTags(['Notifications']));

          // Show toast notification (limit to 3 seconds to avoid spam)
          toast.success(`🔔 ${notification.title}`, {
            duration: 3000,
          });
        }
      });

      notificationSocket.on('unreadCount', (data: { count: number }) => {
        // Backend sends { count: number } format
        const count = data.count;
        setUnreadCount(count);
      });

      notificationSocket.on('notificationList', (data: { notifications: NotificationData; hasMore: boolean }) => {
        // Filter out invalid notifications from API response
        const validNotifications = data.notifications.data.filter(
          notification => notification && notification.title && notification.content
        );

        setNotifications(validNotifications);
        setHasMore(data.hasMore);
      });

      notificationSocket.on('notificationRead', ({ notificationId }: { notificationId: number }) => {
        setNotifications(prev =>
          prev.map(notif =>
            notif.notificationId === notificationId
              ? { ...notif, isRead: true }
              : notif
          )
        );
      });

      notificationSocket.on('error', ({ message }: { message: string }) => {
        toast.error(`Error: ${message}`);
      });

      // Handle broadcast notifications specifically  
      notificationSocket.on('broadcastNotification', (notification: any) => {
        // Validate broadcast notification before processing
        if (!notification || !notification.title || !notification.content) {
          return;
        }

        // Create proper notification object for UI
        const newNotification: Notification = {
          notificationId: -Date.now(), // Negative temporary ID to distinguish from real IDs
          userId: parseInt(userId),
          appointmentId: undefined,
          type: notification.type || 'CUSTOM',
          title: notification.title,
          content: notification.content,
          remindAt: notification.createdAt || new Date().toISOString(),
          sent: true,
          isRead: false,
          createdAt: notification.createdAt || new Date().toISOString(),
          scheduledTime: notification.createdAt || new Date().toISOString(),
          metadata: { ...notification, isTemporary: true }
        };

        setNotifications(prev => [newNotification, ...prev]);
        setUnreadCount(prev => prev + 1);

        // Invalidate RTK Query cache to refresh notification lists
        dispatch(notificationApi.util.invalidateTags(['Notifications']));

        // Remove temporary notification after 3 seconds (real one will be loaded from API)
        setTimeout(() => {
          setNotifications(prev =>
            prev.filter(notif => notif.notificationId !== newNotification.notificationId)
          );
        }, 3000);

        // Show special toast for broadcast notifications
        toast.success(`📢 ${notification.title}`, {
          duration: 4000,
        });
      });

      // Get initial notifications and unread count
      notificationSocket.emit('getNotifications', { limit: 20, offset: 0 });

    } catch (error) {
      setIsConnected(false);
    }
  };

  const login = useCallback((userId: string) => {
    // Force reconnection for manual login
    if (isConnected) {
      socketManager.disconnectAll();
      setIsConnected(false);
    }
    // Delay to ensure clean disconnect before reconnect
    setTimeout(() => {
      initializeConnections(userId);
    }, 100);
  }, [isConnected]);

  const logout = useCallback(() => {
    socketManager.disconnectAll();
    setIsConnected(false);
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  const markAsRead = useCallback((notificationId: number) => {
    // Skip markAsRead for temporary notifications (broadcast notifications that haven't been persisted yet)
    if (notificationId < 0) {
              // Skipping markAsRead for temporary notification
      // Just update local state
      setNotifications(prev =>
        prev.map(notif =>
          notif.notificationId === notificationId
            ? { ...notif, isRead: true }
            : notif
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
      return;
    }

    const socket = socketManager.getNotificationSocket();
    if (socket) {
      socket.emit('markAsRead', { notificationId });
      // Update local state immediately
      setNotifications(prev =>
        prev.map(notif =>
          notif.notificationId === notificationId
            ? { ...notif, isRead: true }
            : notif
        )
      );
      // Decrease unread count
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  }, []);

  const markAllAsRead = useCallback(() => {
    const socket = socketManager.getNotificationSocket();
    if (socket) {
      notifications.forEach(notification => {
        if (!notification.isRead) {
          socket.emit('markAsRead', { notificationId: notification.notificationId });
        }
      });
      setNotifications(prev =>
        prev.map(notif => ({ ...notif, isRead: true }))
      );
    }
  }, [notifications]);

  const getNotifications = useCallback((limit: number = 20, offset: number = 0) => {
    const socket = socketManager.getNotificationSocket();
    if (socket) {
      socket.emit('getNotifications', { limit, offset });
    }
  }, []);

  const contextValue: SocketContextType = {
    isConnected,
    isInitialized,
    getCurrentUser,
    login,
    logout,
    notifications,
    addNotification,
    unreadCount,
    markAsRead,
    markAllAsRead,
    getNotifications,
    hasMore,
  };

  return (
    <SocketContext.Provider value={contextValue}>
      {children}
    </SocketContext.Provider>
  );
}; 