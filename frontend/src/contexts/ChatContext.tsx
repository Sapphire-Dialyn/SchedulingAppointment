'use client';

import { createContext, useContext, useEffect, useState } from "react";
import { useSocket } from "@/hooks/useSocket"; // socket chat
import { useSocketNotification } from "@/contexts/SocketContext"; // notification context
import { useAuth } from "@/hooks/useAuth";
import { SOCKET_NAMESPACES } from "@/constants/sockets";
import { usePathname } from "next/navigation";

type OnlineUserContextType = Set<number>;
const OnlineUserContext = createContext<OnlineUserContextType>(new Set());

export const ChatProvider = ({ children }: { children?: React.ReactNode }) => {
    const { user } = useAuth();
    const userId = user?.sub;
    const pathname = usePathname();

    const [onlineUserIds, setOnlineUserIds] = useState<Set<number>>(new Set());
    const { socket } = useSocket(SOCKET_NAMESPACES.CHAT, {
        query: { userId },
        enabled: !!userId,
    });

    const { addNotification } = useSocketNotification(); // <- lấy từ context notification

    useEffect(() => {
        if (!socket) return;

        socket.on("onlineUsers", (userIds: number[]) => {
            setOnlineUserIds(new Set(userIds));
        });

        socket.on("privateMessage", (msg) => {
            // New message received
            if (!pathname?.startsWith("/messages")) {
                // toast.info(`💬 Tin nhắn mới từ ${msg.fromUserFullName}`, {
                //     description: "Nội dung: " + msg.content,
                //     duration: 6000,
                // });

                // Push vào notification system
                addNotification({
                    notificationId: -Math.floor(Math.random() * 1000),
                    userId: userId ?? 0,
                    type: "CHAT",
                    title: `Tin nhắn từ ${msg.fromUserFullName}`,
                    content: msg.content,
                    sent: true,
                    isRead: false,
                    createdAt: new Date().toISOString(),
                    metadata: {
                        fromUserId: msg.fromUser,
                    },
                });
            }
        });

        return () => {
            socket.off("onlineUsers");
            socket.off("privateMessage");
        };
    }, [socket, pathname, userId, addNotification]);

    return (
        <OnlineUserContext.Provider value={onlineUserIds}>
            {children}
        </OnlineUserContext.Provider>
    );
};

export const useOnlineUsers = () => useContext(OnlineUserContext);
