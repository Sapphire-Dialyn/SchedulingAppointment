import { User } from "@/services/userService";

export interface Conversation {
    id: string;
    user1: number;
    user2: number;
    createdAt: string;
    updatedAt: string;
    otherUser: User;
    lastMessage: string;
    lastTime: string;
}

export interface Message {
    id: string;
    fromUser: number;
    toUser: number;
    content: string;
    timestamp: string;
    read: boolean;
    conversationId: string;
}

export interface SendMessage {
    fromUserId: number;
    toUserId: number;
    content: string;
}
