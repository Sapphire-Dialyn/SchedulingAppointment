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
      this.notificationSocket = io(`${process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000'}/notification`, {
        query: { userId: this.userId },
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 20000,
      });

      this.notificationSocket.on('connect', () => {
        // Notification socket connected successfully
      });

      this.notificationSocket.on('disconnect', (reason) => {
        console.warn(`⚠️ Notification socket disconnected for user ${this.userId}, reason: ${reason}`);
      });

      this.notificationSocket.on('connect_error', (error) => {
        console.error(`❌ Notification socket connection error for user ${this.userId}:`, error.message);
      });

      this.notificationSocket.on('reconnect', (attemptNumber) => {
        // Notification socket reconnected successfully
      });

      this.notificationSocket.on('reconnect_error', (error) => {
        console.error(`❌ Notification socket reconnection failed for user ${this.userId}:`, error.message);
      });

      this.notificationSocket.on('reconnect_failed', () => {
        console.error(`💀 Notification socket reconnection completely failed for user ${this.userId}`);
      });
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