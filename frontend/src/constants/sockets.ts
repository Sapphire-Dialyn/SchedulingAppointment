export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';

export const SOCKET_NAMESPACES = {
  NOTIFICATIONS: '/notification',
  WEB_RTC: '/signaling',
  CHAT: '/chat',
};