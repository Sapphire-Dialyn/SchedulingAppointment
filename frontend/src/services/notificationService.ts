import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from "./baseQuery";


export interface Notification {
  notificationId: number;
  userId: number;
  title: string;
  content: string;
  remindAt: string; // ISO string
  createdAt: string; // ISO string
  isRead: boolean;
  type: string;
}

interface PaginatedNotifications {
  data: Notification[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface GetNotificationsParams {
  page?: number;
  limit?: number;
}

export const notificationApi = createApi({
  reducerPath: 'notificationApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Notifications'],
  endpoints: (builder) => ({
    getNotifications: builder.query<PaginatedNotifications, GetNotificationsParams>({
      query: ({ page = 1, limit = 10 }) => ({
        url: 'appointment/notification/get-all',
        params: { page, limit },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ notificationId }) => ({ type: 'Notifications' as const, id: notificationId })),
              { type: 'Notifications', id: 'LIST' },
            ]
          : [{ type: 'Notifications', id: 'LIST' }],
    }),

    getUnreadCount: builder.query<{ count: number }, number>({
      query: (userId) => `appointment/notifications/unread-count/${userId}`,
      providesTags: (result, error, userId) => [{ type: 'Notifications', id: `UNREAD_COUNT_${userId}` }],
    }),

    // Mutation để đánh dấu một thông báo là đã đọc
    markAsRead: builder.mutation<Notification, { notificationId: number; userId: number }>({
      query: ({ notificationId, userId }) => ({
        url: `appointment/notifications/${notificationId}/read/${userId}`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, args) => [{ type: 'Notifications', id: args.notificationId }],
    }),

    // Mutation để đánh dấu tất cả là đã đọc
    markAllAsRead: builder.mutation<{ count: number }, number>({
      query: (userId) => ({
        url: `appointment/notifications/read-all/${userId}`,
        method: 'POST',
      }),
      invalidatesTags: ['Notifications'],
    }),

    // Mutation để gửi broadcast notification
    broadcastNotification: builder.mutation<any, { title: string; content: string; type: string }>({
      query: (data) => ({
        url: 'appointment/notification/broadcast',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Notifications'],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useBroadcastNotificationMutation,
} = notificationApi;