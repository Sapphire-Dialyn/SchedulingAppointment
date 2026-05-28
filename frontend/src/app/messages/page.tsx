"use client";

import { useEffect, useRef, useState } from "react";
import { useSocket } from "@/hooks/useSocket";
import { ConversationList } from "@/components/chat/ConversationList";
import { ChatMessages } from "@/components/chat/ChatMessages";
import { Header } from "@/components/layout/header";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  useGetConversationsQuery,
  useGetMessagesByConversationIdQuery,
} from "@/services/chatService";
import { useLazyGetUserByIdQuery } from "@/services/userService";
import { useOnlineUsers } from "@/contexts/ChatContext";
import { Message, SendMessage, Conversation } from "@/types/chat";
import { useAuth } from "@/hooks/useAuth";
import { useSearchParams } from "next/navigation";
import { ChatConversation } from "@/services/chatService";
import { SOCKET_NAMESPACES } from "@/constants/sockets";

export default function MessagesPage() {
  const { user } = useAuth();
  const currentUserId = user?.sub;

  const searchParams = useSearchParams();
  const conversationIdFromURL = searchParams.get("conversationId");

  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const selectedChatRef = useRef<string | null>(null);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [unreadConversations, setUnreadConversations] = useState<Set<string>>(new Set());

  const onlineUserIds = useOnlineUsers();

  const { socket } = useSocket(SOCKET_NAMESPACES.CHAT, {
    query: { userId: currentUserId },
    enabled: !!currentUserId,
  });

  const { data: initialConversations = [] } = useGetConversationsQuery();
  const { data: messageData } = useGetMessagesByConversationIdQuery(
    { conversationId: selectedChat ?? "", page: 1, limit: 50 },
    { skip: !selectedChat }
  );
  const [getUserById] = useLazyGetUserByIdQuery();

  // Utility: Mark conversation as read
  const markConversationAsRead = (conversationId: string) => {
    socket?.emit("markAsRead", conversationId);
    setUnreadConversations((prev) => {
      const newSet = new Set(prev);
      newSet.delete(conversationId);
      return newSet;
    });
  };

  // Convert conversations on load
  useEffect(() => {
    if (!currentUserId) return;

    const converted = initialConversations.map((c: ChatConversation): Conversation => {
      const hasUnreadCount = (obj: unknown): obj is { unreadCount: number } =>
        typeof obj === 'object' && obj !== null && 'unreadCount' in obj && typeof (obj as any).unreadCount === 'number';

      if (hasUnreadCount(c) && c.unreadCount > 0) {
        setUnreadConversations((prev) => new Set(prev).add(c.id));
      }

      return {
        ...c,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        otherUser: {
          ...c.otherUser,
          email: c.otherUser.email ?? "",
          phone: c.otherUser.phone ?? "",
          address: c.otherUser.address ?? "",
          dateOfBirth: c.otherUser.dateOfBirth ?? "",
          gender: c.otherUser.gender ?? "",
        },
      };
    });

    const sorted = converted.sort(
      (a, b) => new Date(b.lastTime).getTime() - new Date(a.lastTime).getTime()
    );
    setConversations(sorted);
  }, [initialConversations, currentUserId]);

  // Handle auto-select from URL
  useEffect(() => {
    if (!conversationIdFromURL || !initialConversations.length || !socket) return;

    setSelectedChat(conversationIdFromURL);
    selectedChatRef.current = conversationIdFromURL;
    markConversationAsRead(conversationIdFromURL);

    const url = new URL(window.location.href);
    url.searchParams.delete("conversationId");
    window.history.replaceState({}, "", url.toString());
  }, [conversationIdFromURL, initialConversations, socket]);

  // Load messages when chat selected
  useEffect(() => {
    if (messageData?.messages && selectedChat) {
      setMessages([...messageData.messages]);
      markConversationAsRead(selectedChat);
    }
  }, [selectedChat, messageData]);

  // Track selectedChat in ref
  useEffect(() => {
    selectedChatRef.current = selectedChat;
  }, [selectedChat]);

  // Handle incoming messages
  useEffect(() => {
    if (!socket || !currentUserId) return;

    socket.on("privateMessage", async (msg: Message) => {
      if (msg.conversationId === selectedChatRef.current) {
        setMessages((prev) => [...prev, msg]);
        markConversationAsRead(msg.conversationId);
      } else {
        setUnreadConversations((prev) => new Set(prev).add(msg.conversationId));
      }

      let exists = false;

      setConversations((prev) => {
        const index = prev.findIndex((c) => c.id === msg.conversationId);
        if (index !== -1) {
          exists = true;
          const updated = [...prev];
          updated[index] = {
            ...updated[index],
            lastMessage: msg.content,
            lastTime: msg.timestamp,
            updatedAt: msg.timestamp,
          };
          return [updated[index], ...updated.filter((_, i) => i !== index)];
        }
        return prev;
      });

      if (!exists) {
        let userData;
        try {
          const response = await getUserById(msg.fromUser).unwrap();
          userData = response;
        } catch {
          userData = {
            userId: msg.fromUser,
            fullName: "Người dùng không xác định",
            avatar: "/default-avatar.png",
            email: "",
            phone: "",
            address: "",
            dateOfBirth: "",
            gender: "",
            role: "USER",
          };
        }

        const newConv: Conversation = {
          id: msg.conversationId,
          user1: currentUserId,
          user2: msg.fromUser,
          createdAt: msg.timestamp,
          updatedAt: msg.timestamp,
          lastMessage: msg.content,
          lastTime: msg.timestamp,
          otherUser: userData,
        };

        setConversations((prev) => {
          const already = prev.find((c) => c.id === newConv.id);
          if (already) return prev;
          return [newConv, ...prev];
        });
      }
    });

    return () => {
      socket.off("privateMessage");
    };
  }, [socket, currentUserId, getUserById]);

  const handleSendMessage = () => {
    if (!message.trim() || !selectedChat || !socket || !currentUserId) return;

    const selectedConversation = conversations.find((c) => c.id === selectedChat);
    if (!selectedConversation) return;

    const toUserId = selectedConversation.otherUser.userId;
    if (!toUserId) return;

    const sendPayload: SendMessage = {
      fromUserId: currentUserId,
      toUserId,
      content: message,
    };

    socket.emit("privateMessage", sendPayload);
    setMessage("");
  };

  return (
    <TooltipProvider>
      <Header />
      <div className="grid grid-cols-3 gap-4 h-screen p-4 h-full overflow-hidden">
        <div className="col-span-1 border-r">
          <ConversationList
            conversations={conversations.map((conv) => ({
              id: conv.id,
              name: conv.otherUser?.fullName ?? "Unknown",
              avatar: conv.otherUser?.avatar || "/default-avatar.png",
              lastMessage: conv.lastMessage,
              time: new Date(conv.lastTime).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              unread: unreadConversations.has(conv.id),
              online: onlineUserIds.has(conv.otherUser?.userId ?? 0),
              type: conv.otherUser?.role === "DOCTOR" ? "doctor" : "support",
            }))}
            selectedChat={selectedChat}
            setSelectedChat={setSelectedChat}
            searchTerm=""
            setSearchTerm={() => { }}
          />
        </div>
        <div className="col-span-2">
          {selectedChat ? (
            <ChatMessages
              messages={messages}
              selectedChat={selectedChat}
              onSendMessage={handleSendMessage}
              message={message}
              setMessage={setMessage}
              conversations={conversations}
              currentUserId={currentUserId ?? 0}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400">
              Vui lòng chọn cuộc trò chuyện
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
