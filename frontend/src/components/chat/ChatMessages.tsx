"use client";

import React, { useEffect, useRef } from "react";
import { Message } from "@/types/chat";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { SendHorizonal } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { ChatConversation } from "@/services/chatService";

interface ChatMessagesProps {
    messages: Message[];
    selectedChat: string;
    message: string;
    setMessage: (value: string) => void;
    onSendMessage: () => void;
    conversations: ChatConversation[];
    currentUserId: number;
}

export const ChatMessages: React.FC<ChatMessagesProps> = ({
    messages,
    selectedChat,
    message,
    setMessage,
    onSendMessage,
    conversations,
    currentUserId,
}) => {
    const chatRef = useRef<HTMLDivElement>(null);
    const selectedConversation = conversations.find((c) => c.id === selectedChat);

    useEffect(() => {
        if (chatRef.current) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div className="flex flex-col max-h-screen h-full">
            {/* Header */}
            <div className="p-4 border-b bg-gray-100 dark:bg-gray-800 shrink-0">
                {selectedConversation ? (
                    <div className="flex items-center gap-4">
                        <Avatar>
                            <AvatarImage src={selectedConversation.otherUser.avatar || ""} />
                            <AvatarFallback>
                                {selectedConversation.otherUser.fullName?.charAt(0)}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-medium text-slate-800 dark:text-white">
                                {selectedConversation.otherUser.fullName}
                            </p>
                        </div>
                    </div>
                ) : (
                    <p className="text-gray-500 dark:text-gray-400">Đang tải...</p>
                )}
            </div>

            {/* Message list */}
            <div className="flex-1 overflow-hidden ">
                <div
                    ref={chatRef}
                    className="h-full overflow-y-auto p-4 space-y-4 bg-white dark:bg-slate-900"
                >
                    {messages.map((msg) => {
                        const isMe = msg.fromUser === currentUserId;
                        const timeStr = new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                        });

                        return (
                            <div
                                key={msg.id}
                                className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={`rounded-lg px-4 py-2 max-w-xs break-words ${isMe
                                        ? "bg-blue-500 text-white"
                                        : "bg-gray-200 dark:bg-gray-700 text-black dark:text-white"
                                        }`}
                                >
                                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                    <span className="text-xs opacity-70 block text-right mt-1">
                                        {timeStr}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Input */}
            <div className="p-4 border-t bg-gray-100 dark:bg-gray-800 flex gap-2 shrink-0">
                <Input
                    placeholder="Nhập tin nhắn..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            onSendMessage();
                        }
                    }}
                />
                <Button onClick={onSendMessage} disabled={!message.trim()}>
                    <SendHorizonal className="h-4 w-4 mr-1" /> Gửi
                </Button>
            </div>
        </div>
    );
};
