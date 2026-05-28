import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000';

interface SocketOptions {
  query?: Record<string, any>;
  enabled?: boolean;
}

export const useSocket = (namespace: string, options: SocketOptions = {}) => {
  const { query, enabled = true } = options;
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUserIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const newSocket = io(`${SOCKET_URL}${namespace}`, {
      query,
      reconnection: true,
      reconnectionAttempts: 5,
    });

    setSocket(newSocket);

    newSocket.on('connect', () => setIsConnected(true));
    newSocket.on('disconnect', () => setIsConnected(false));

    return () => {
      newSocket.disconnect();
    };
  }, [namespace, JSON.stringify(query), enabled]);

  return { socket, isConnected, onlineUserIds };
};