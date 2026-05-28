import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQuery";
import { User } from "./userService";

// --- Interface definitions ---
export interface CreateConversationRequest {
  userA: number;
  userB: number;
}

export interface CreateConversationResponse {
  message: string;
  conversationId: string;
}

export interface ChatConversation {
  id: string;
  user1: number;
  user2: number;
  lastMessage: string;
  lastTime: string;
  otherUser: User;
}

export interface ChatMessage {
  id: string;
  fromUser: number;
  toUser: number;
  content: string;
  timestamp: string;
  read: boolean;
  conversationId: string;
}

export interface PaginatedMessages {
  page: number;
  limit: number;
  totalMessages: number;
  totalPages: number;
  messages: ChatMessage[];
}

export interface SendMessageRequest {
  fromUserId: number;
  toUserId: number;
  content: string;
}

// --- API setup ---
export const chatApi = createApi({
  reducerPath: "chatApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Chat"],
  endpoints: (builder) => ({
    // Get all conversations
    getConversations: builder.query<ChatConversation[], void>({
      query: () => `/chat/conversations`,
      providesTags: (result) =>
        result
          ? [
            ...result.map((conv) => ({ type: "Chat" as const, id: conv.id })),
            { type: "Chat", id: "LIST" },
          ]
          : [{ type: "Chat", id: "LIST" }],
      transformResponse: (response: { data: ChatConversation[] }) => response.data,
    }),

    // Get paginated messages by conversationId
    getMessagesByConversationId: builder.query<
      PaginatedMessages,
      { conversationId: string; page?: number; limit?: number }
    >({
      query: ({ conversationId, page = 1, limit = 20 }) =>
        `/chat/messages?conversationId=${conversationId}&page=${page}&limit=${limit}`,
      providesTags: (result) =>
        result
          ? [
            ...result.messages.map((msg) => ({
              type: "Chat" as const,
              id: msg.id,
            })),
            { type: "Chat", id: "LIST" },
          ]
          : [{ type: "Chat", id: "LIST" }],
      transformResponse: (response: { data: PaginatedMessages }) => response.data,
    }),

    // Send a new message
    sendMessage: builder.mutation<ChatMessage, SendMessageRequest>({
      query: (body) => ({
        url: `/chat/send`,
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Chat", id: "LIST" }],
    }),

    // Create new conversation
    createConversation: builder.mutation<CreateConversationResponse, CreateConversationRequest>({
      query: ({ userA, userB }) => ({
        url: `/chat/create-conversation?userA=${userA}&userB=${userB}`,
        method: "GET",
      }),
      transformResponse: (response: { data: { conversationId: string }, message: string }) => ({
        message: response.message,
        conversationId: response.data.conversationId,
      }),
    }),

  }),
});

// --- Hook exports ---
export const {
  useCreateConversationMutation,
  useGetConversationsQuery,
  useGetMessagesByConversationIdQuery,
  useSendMessageMutation,
} = chatApi;
