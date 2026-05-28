import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import { User } from './doctorService';
import { PatientProfile } from '@/types/patient-profile';

export interface patientResponse {
  data: PatientProfile & {
    user: User;
    userId: number;
    fullName: string;
    phone: string;
    email: string;
    createdAt: string;
    updatedAt: string;
  };
}

export interface UpdateUser {
  fullName: string;
  phone: string;
  email: string;
  gender: string;
  address: string;
  dateOfBirth: string | Date;
  nationalId: string;
  ethnicity: string;
}


export const patientProfileApi = createApi({
  reducerPath: 'patientProfileApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['PatientProfile'],
  endpoints: (builder) => ({
    getPatientProfile: builder.query<patientResponse, { userId: string }>({
      query: ({ userId }) => `/patient-profile/${userId}/health-analytics`,
      providesTags: ['PatientProfile'],
    }),
    
    getPatientProfileByUser: builder.query<patientResponse, { userId: string }>({
      query: ({ userId }) => `/patient-profile/by-user/${userId}`,
      providesTags: ['PatientProfile'],
    }),
    updatePatientProfile: builder.mutation<PatientProfile, Partial<PatientProfile>>({
      query: (data) => ({
        url: `/patient-profile/by-user/${data.userId}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['PatientProfile'],
    }),
    getPatientAppointments: builder.query<any[], { status: string }>({
      query: ({ status }) => `/patient-profile/appointments?status=${status}`,
      providesTags: ['PatientProfile'],
    }),
  }),
});


export const {
  useGetPatientProfileQuery,
  useGetPatientProfileByUserQuery,
  useUpdatePatientProfileMutation,
  useGetPatientAppointmentsQuery,
} = patientProfileApi;
