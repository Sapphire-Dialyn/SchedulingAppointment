import { io, Socket } from 'socket.io-client';

class SocketManager {
  private notificationSocket: Socket | null = null;
  private userId: string | null = null;

  setUserId(userId: string) {
    // If user is changing, disconnect existing connections first
    if (this.userId !== userId) {
      this.disconnectAll();
    }
    this.userId = userId;
  }

  connectNotification(): Socket {
    if (!this.notificationSocket && this.userId) {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000'

        // Use namespace by passing url + namespace; prefer `auth` over `query` for modern Socket.IO
        this.notificationSocket = io(`${baseUrl}/notification`, {
          auth: { userId: this.userId },
          autoConnect: true,
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
          timeout: 20000,
          // Prefer websocket transport to avoid XHR polling errors in some environments
          transports: ['websocket', 'polling'],
          path: '/socket.io',
        });

        this.notificationSocket.on('connect', () => {
          console.log(`✅ Notification socket connected for user ${this.userId} (id=${this.notificationSocket?.id})`);
        });

        this.notificationSocket.on('disconnect', (reason) => {
          console.warn(`⚠️ Notification socket disconnected for user ${this.userId}, reason: ${reason}`);
        });

        this.notificationSocket.on('connect_error', (error: any) => {
          console.error(`❌ Notification socket connection error for user ${this.userId}:`, error?.message || error);
        });

        this.notificationSocket.on('reconnect', (attemptNumber) => {
          console.log(`🔁 Notification socket reconnected (attempt ${attemptNumber}) for user ${this.userId}`);
        });

        this.notificationSocket.on('reconnect_error', (error: any) => {
          console.error(`❌ Notification socket reconnection failed for user ${this.userId}:`, error?.message || error);
        });

        this.notificationSocket.on('reconnect_failed', () => {
          console.error(`💀 Notification socket reconnection completely failed for user ${this.userId}`);
        });

        // Generic error
        this.notificationSocket.on('error', (err: any) => {
          console.error(`Socket error for user ${this.userId}:`, err);
        });
      } catch (err) {
        console.error('Failed to initialize notification socket:', err);
      }
    }

    return this.notificationSocket!;
  }


  disconnectNotification() {
    if (this.notificationSocket) {
      this.notificationSocket.disconnect();
      this.notificationSocket = null;
    }
  }

  disconnectAll() {
    this.disconnectNotification();
    this.userId = null;
  }

  getNotificationSocket(): Socket | null {
    return this.notificationSocket;
  }
}

export const socketManager = new SocketManager(); 