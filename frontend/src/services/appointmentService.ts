import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import { ServiceResponse } from './serviceService';
import { Hospital, Schedule } from './doctorService';
import { User } from './userService';
import { Specialty } from './doctorService';

export enum AppointmentStatus {
  SCHEDULED = "SCHEDULED",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
  PENDING = "PENDING",
}

export interface AppointmentRequest {
  doctorId: number;
  userId: number;
  serviceId: number;
  scheduledTime: string; // ISO 8601 string
  note?: string;
  status: AppointmentStatus;
}

export interface Doctor {
  doctorId: number;
  userId: number;
  specialtyId: number;
  hospitalId: number;
  rating: number | null;
  bio: string | null;
  yearsOfExperience: number | null;
  education: string | null;
  clinic: string | null;
  specialty: Specialty;
  user: User;
  schedules: Schedule[];
  appointments?: Appointment[];
  slotCapacity: number;
  hospital: Hospital
}

export interface Appointment {
  appointmentId: number;
  doctorId: number;
  userId: number;
  serviceId: number;
  scheduledTime: string;
  note: string;
  status: AppointmentStatus;
  doctor: Doctor;
  user: User;
  service: ServiceResponse;
  feedback: any | null;
  followUps: any[];
  payments: any[];
}

export interface AppointmentListResponse {
  message: string;
  code: number;
  data: Appointment[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
export interface AppointmentResponse {
  message: string;
  code: number;
  data: Appointment;
}

export interface AppointmentUpdateStatusRequest {
  appointmentId: number;
  status: AppointmentStatus;
}

export interface AppointmentUpdateStatusResponse {
  message: string;
  code: number;
  data: AppointmentResponse;
}

interface ApiResponse<T> {
  message: string;
  code: number;
  data: T;
}

export type BookingData = {
  service: 'doctor' | 'specialty' | 'hospital';
  hospitalId?: number;
  specialtyId?: number;
  doctorId?: number;
  scheduledTime?: string;
  doctorDetail?: Doctor;
  serviceId?: number;
  serviceDetails?: ServiceResponse;
  specialtyDetail?: unknown;
  patientInfo?: Record<string, any>;
  appointmentDetail?: Appointment;
  appointmentId?: number;
  paymentMethod?: string;
  totalPrice?: number;
  [key: string]: unknown;
}


export const appointmentApi = createApi({
  reducerPath: 'appointmentApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Appointments'],
  endpoints: (builder) => ({
    createAppointment: builder.mutation<AppointmentResponse, AppointmentRequest>({
      query: (appointment) => ({
        url: '/appointment',
        method: 'POST',
        body: appointment,
      }),
      invalidatesTags: ['Appointments'],
    }),

    updateAppointmentStatus: builder.mutation<AppointmentUpdateStatusResponse, AppointmentUpdateStatusRequest>({
      query: ({ appointmentId, status }) => ({
        url: `/appointment/${appointmentId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Appointments'],
    }),

    getAppointments: builder.query<
      AppointmentListResponse,
      { page?: number; limit?: number; userId?: number; doctorId?: number; status?: string }
    >({
      query: (arg) => ({
        url: '/appointment',
        method: 'GET',
        params: arg,
      }),
      providesTags: (result, error, arg) => [
        { type: 'Appointments', id: JSON.stringify(arg) },
      ],
    }),

    getAppointmentCounts: builder.query<
      Record<string, number>,
      { userId?: number; doctorId?: number }
    >({
      query: (arg) => ({
        url: "/appointment/counts",
        method: "GET",
        params: arg,
      }),

      providesTags: [{ type: "Appointments" }],

      transformResponse: (response: ApiResponse<Record<string, number>>) => response.data,
    }),
    cancelAppointment: builder.mutation<AppointmentResponse, { appointmentId: number }>({
      query: ({ appointmentId }) => ({
        url: `/appointment/${appointmentId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Appointments'],
      transformResponse: (response: ApiResponse<Appointment>) => ({
        message: response.message,
        code: response.code,
        data: response.data,
      }),
    }),
  }),
});

export const {
  useCreateAppointmentMutation,
  useUpdateAppointmentStatusMutation,
  useGetAppointmentsQuery,
  useGetAppointmentCountsQuery,
  useCancelAppointmentMutation,
} = appointmentApi;
