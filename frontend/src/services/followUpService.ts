import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import { Appointment } from './appointmentService';

export interface FollowUp {
  followUpId: number;
  appointmentId: number;
  nextDate: string;
  reason: string;
  createdAt: string;
  appointment: Appointment;
}

export interface FollowUpRequest {
  appointmentId: number;
  nextDate: string; // ISO 8601 string
  reason: string;
}

export interface FollowUpResponse {
  message: string;
  code: number;
  followUp: FollowUp;
}

export interface FollowUpListResponse {
  message: string;
  code: number;
  data: FollowUp[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const followUpApi = createApi({
  reducerPath: 'followUpApi',
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    createFollowUp: builder.mutation<FollowUp, FollowUpRequest>({
      query: (followUp) => ({
        url: '/appointment/follow-up',
        method: 'POST',
        body: followUp,
      }),
    }),
    getFollowUpByAppointmentId: builder.query<FollowUpListResponse, number>({
      query: (appointmentId) => ({
        url: `/appointment/follow-up/appointment/${appointmentId}`,
        method: 'GET',
      }),
    }),
  }),
});


export const { 
  useCreateFollowUpMutation,
  useGetFollowUpByAppointmentIdQuery
} = followUpApi;