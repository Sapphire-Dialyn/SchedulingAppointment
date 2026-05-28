import { createApi } from "@reduxjs/toolkit/query/react"
import { baseQueryWithReauth } from "./baseQuery";
import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Base query for public endpoints (no auth required)
const baseQueryPublic = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_URL_SERVER,
  prepareHeaders: (headers) => {
    headers.set("Content-Type", "application/json")
    return headers
  },
})
import { Appointment } from "./appointmentService";
export type AppointmentStatus = 'SCHEDULED' | 'RESCHEDULED' | 'CANCELLED' | 'COMPLETED' | 'PENDING';

interface DoctorCreateRequest {
  user: UserCreate;
  specialtyId: number;
  hospitalId: number;
}

interface UserCreate {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  gender: 'Male' | 'Female' | '';
  role: 'ADMIN' | 'DOCTOR' | 'PATIENT';
}

interface DoctorDetailResponse {
  message: string;
  code: number;
  data: Doctor;
}

export interface DoctorListResponse {
  message: string;
  code: number;
  data: Doctor[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface DoctorListResponseRV {
  message: string;
  code: number;
  data: DoctorWithReviews[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}


export interface DoctorWithReviews extends Doctor {
  reviews: number;
}

export interface User {
  userId: number;
  fullName: string;
  phone: string;
  email: string;
  avatar: string;
  gender: string;
  address: string;
  dateOfBirth: string | Date;
  nationalId: string;
  ethnicity: string;
}

export interface UserUpdate {
  fullName: string;
  phone: string;
  email: string;
  gender: string;
  address: string;
  dateOfBirth: string | Date;
  nationalId: string;
  ethnicity: string;
}

export interface Specialty {
  specialtyId: number;
  name: string;
  description: string;
  doctorCount?: number;
}

export interface Hospital {
  hospitalId: number;
  name: string;
  address: string;
  phone: string;
  description: string;
  email: string;
  establishYear: number;
  logo: string;
  workScheduling: string;
  type: string;
  website: string;
}

export interface Certification {
  certificationId: number;
  fileUrl: string;
  doctorId: number;
}

export interface Schedule {
  scheduleId: number;
  doctorId: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface Doctor {
  doctorId: number;
  userId: number;
  specialtyId: number;
  hospitalId: number;
  rating: number;
  bio: string;
  yearsOfExperience: number | null;
  education: string | null;
  clinic: string | null;
  user: User;
  specialty: Specialty;
  hospital: Hospital;
  certifications: Certification[];
  schedules: Schedule[];
  appointments: Appointment[];
  slotCapacity: number;
}

interface DoctorDetailResponse {
  message: string;
  code: number;
  data: Doctor;
  total: number;
  page: number;
  totalPages: number;
}

interface TopRatedDoctorsResponse {
  message: string;
  code: number;
  data: Doctor[];
}


export interface DoctorOverviewData {
  doctorId: number;
  bio: string;
  yearsOfExperience: number | string;
  education: string;
  clinic: string;
}

export interface DoctorFilterParams {
  page: number;
  limit: number;
  specialtyId?: number;
  minRating?: number;
  hospitalId?: number;
}


// Public API for endpoints that don't require authentication
export const doctorPublicApi = createApi({
  reducerPath: "doctorPublicApi",
  baseQuery: baseQueryPublic,
  tagTypes: ["Doctor"],
  endpoints: (builder) => ({
    getTopRatedDoctors: builder.query<TopRatedDoctorsResponse, void>({
      query: () => ({
        url: "/doctor/top-rated",
        method: "GET",
      }),
    }),
  }),
});

export const doctorApi = createApi({
  reducerPath: "doctorApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Doctor"],
  endpoints: (builder) => ({

    getDoctorsBySpecialty: builder.query<DoctorListResponse, { specialtyId: number; page: number; limit: number }>({
      query: ({ specialtyId, limit, page }) => ({
        url: `/doctor/by-specialty/${specialtyId}`,
        method: "GET",
        params: { limit, page },
      }),
    }),

    getDoctorByUserId: builder.query<DoctorDetailResponse, number>({
      query: (id) => ({
        url: `/doctor/user/${id}`,
        method: "GET",
      }),
    }),

    filterDoctors: builder.query<DoctorListResponse, Partial<DoctorFilterParams>>({
      query: ({ page = 1, limit = 10, specialtyId, minRating, hospitalId }) => {
        const params: DoctorFilterParams  = {
          page,
          limit,
        };
        if (specialtyId) params.specialtyId = specialtyId;
        if (minRating) params.minRating = minRating;
        if (hospitalId) params.hospitalId = hospitalId;

        return {
          url: '/doctor/filter/doctor',
          method: 'GET',
          params: params,
        };
      },
    }),

    getDoctorById: builder.query<DoctorDetailResponse, number>({
      query: (doctorId) => `/doctor/${doctorId}`,
      providesTags: (result, error, doctorId) => [{ type: "Doctor", id: doctorId }],
    }),

    createDoctor: builder.mutation<DoctorDetailResponse, DoctorCreateRequest>({
      query: (body) => ({
        url: "/doctor",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Doctor", id: "LIST" }],
    }),

    getDoctorsByUserIds: builder.query<DoctorListResponseRV, { userIds: number[]; page?: number; limit?: number }>({
      query: ({ userIds, page = 1, limit = 10 }) => {
        const userIdsParam = userIds.join(',');
        return {
          url: '/doctor/by-userIds',
          method: 'GET',
          params: {
            userIds: userIdsParam,
            page,
            limit,
          },
        };
      },
    }),

    updateDoctorOverView: builder.mutation<DoctorDetailResponse, DoctorOverviewData>({
      query: ({ doctorId, ...rest }) => ({
        url: `/doctor/${doctorId}`,
        method: "PUT",
        body: rest,
      }),
      invalidatesTags: (result, error, { doctorId }) => [
        { type: "Doctor", id: doctorId },
        { type: "Doctor", id: "LIST" },
      ],
    }),

    updateDoctorRating: builder.mutation<DoctorDetailResponse, { doctorId: number; rating: number }>({
      query: ({ doctorId, rating }) => ({
        url: `/doctor/rating/${doctorId}`,
        method: "PUT",
        body: { rating },
      }),
    }),
  }),
});

export const {
  useGetDoctorsBySpecialtyQuery,
  useGetDoctorByUserIdQuery,
  useFilterDoctorsQuery,
  useGetDoctorByIdQuery,
  useCreateDoctorMutation,
  useUpdateDoctorOverViewMutation,
  useUpdateDoctorRatingMutation,
  useGetDoctorsByUserIdsQuery
} = doctorApi;

export const {
  useGetTopRatedDoctorsQuery
} = doctorPublicApi;
