import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQuery";
import { AppointmentStatus } from "./appointmentService";
import { ServiceResponse } from "./serviceService";
import { User } from "./userService";

// ============= Common Interfaces =============
interface ApiResponse<T> {
  message: string;
  code: number;
  data: T;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }
}

// ============= Doctor Interfaces =============
export interface Schedule {
  scheduleId: number;
  doctorId: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}


export interface Certification {
  certificationId: number;
  fileUrl: string;
  doctorId: number;
}


export interface Doctor {
  doctorId: number;
  userId: number;
  specialtyId: number;
  hospitalId: number;
  rating: number;
  bio: string;
  yearsOfExperience: string;
  education: string | null;
  clinic: string | null;
  user?: User;
  specialty?: Specialty;
  hospital?: Hospital;
  certifications?: Certification[];
  schedules?: Schedule[];
  appointments?: Appointment[];
}

interface CreateDoctorRequest {
  user: User;
  specialtyId: number;
  hospitalId: number;
  description?: string;
  experience: number;
  consultationFee: number;
  imageUrl?: string;
}

// ============= Hospital Interfaces =============
interface Hospital {
  id: number;
  name: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  type: string;
  description?: string;
  imageUrl?: string;
  latitude?: number;
  longitude?: number;
  createdAt: string;
  updatedAt: string;
}

interface CreateHospitalRequest {
  name: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  type: string;
  description?: string;
  imageUrl?: string;
  latitude?: number;
  longitude?: number;
}

// ============= Appointment Interfaces =============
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

interface CreateAppointmentRequest {
  patientId: number;
  doctorId: number;
  hospitalId: number;
  appointmentDate: string;
  timeSlot: string;
  notes?: string;
}

// ============= User Interfaces =============

interface UpdateUserRequest {
  fullName?: string;
  email?: string;
  phone?: string;
  role?: 'ADMIN' | 'USER' | 'DOCTOR';
  gender?: 'Male' | 'Female';
  isActive?: boolean;
}

// ============= Specialty Interfaces =============
interface Specialty {
  doctorCount: number;
  id: number;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

interface CreateSpecialtyRequest {
  name: string;
  description?: string;
}

export interface DoctorFilterParams {
  page: number;
  limit: number;
  specialtyId?: number;
  minRating?: number;
  hospitalId?: number;
}

// Use global base query with refresh token handling from baseQuery.ts
// Note: Local refresh logic removed - now using centralized version

export const adminApi = createApi({
  reducerPath: "adminApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Doctor", "Hospital", "Appointment", "User", "Specialty", "Achievement", "Certification"],
  endpoints: (builder) => ({
    // ============= Doctor Endpoints =============
    filterDoctors: builder.query<PaginatedResponse<Doctor>, Partial<DoctorFilterParams>>({
          query: ({ page = 1, limit = 10, specialtyId, minRating, hospitalId }) => {
            const params: Record<string, any> = {
              page,
              limit,
            };
            if (specialtyId) params.specialty = specialtyId;
            if (minRating) params.minRating = minRating;
            if (hospitalId) params.hospital = hospitalId;
    
            return {
              url: '/doctor/filter/doctor',
              method: 'GET',
              params: params,
            };
          },
        }),

    getDoctorById: builder.query<ApiResponse<Doctor>, number>({
      query: (id) => `/doctor/${id}`,
      providesTags: ["Doctor"],
    }),

    createDoctor: builder.mutation<ApiResponse<Doctor>, CreateDoctorRequest>({
      query: (data) => ({
        url: "/doctor",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Doctor"],
    }),

    updateDoctor: builder.mutation<ApiResponse<Doctor>, { id: number; data: Partial<Doctor> }>({
      query: ({ id, data }) => ({
        url: `/doctor/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Doctor"],
    }),

    deleteDoctor: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/doctor/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Doctor"],
    }),

    // ============= Hospital Endpoints =============
    getHospitals: builder.query<PaginatedResponse<Hospital>, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 10 }) => `/hospital/hospitals?page=${page}&limit=${limit}`,
      providesTags: ["Hospital"],
    }),

    getHospitalById: builder.query<ApiResponse<Hospital>, number>({
      query: (id) => `/hospital/${id}`,
      providesTags: ["Hospital"],
    }),

    createHospital: builder.mutation<ApiResponse<Hospital>, CreateHospitalRequest>({
      query: (data) => ({
        url: "/hospital",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Hospital"],
    }),

    updateHospital: builder.mutation<ApiResponse<Hospital>, { id: number; data: Partial<CreateHospitalRequest> }>({
      query: ({ id, data }) => ({
        url: `/hospital/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Hospital"],
    }),

    deleteHospital: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/hospital/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Hospital"],
    }),

    // ============= Appointment Endpoints =============
    getAppointments: builder.query<PaginatedResponse<Appointment>, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 10 }) => `/appointment?page=${page}&limit=${limit}`,
      providesTags: ["Appointment"],
    }),

    getAppointmentById: builder.query<ApiResponse<Appointment>, number>({
      query: (id) => `/appointment/${id}`,
      providesTags: ["Appointment"],
    }),

    createAppointment: builder.mutation<ApiResponse<Appointment>, CreateAppointmentRequest>({
      query: (data) => ({
        url: "/appointment",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Appointment"],
    }),

    updateAppointment: builder.mutation<ApiResponse<Appointment>, { id: number; data: Partial<CreateAppointmentRequest> }>({
      query: ({ id, data }) => ({
        url: `/appointment/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Appointment"],
    }),

    updateAppointmentStatus: builder.mutation<ApiResponse<Appointment>, { id: number; status: string }>({
      query: ({ id, status }) => ({
        url: `/appointment/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Appointment"],
    }),

    deleteAppointment: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/appointment/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Appointment"],
    }),

    // ============= User Endpoints =============
    getUsers: builder.query<PaginatedResponse<User>, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 10 }) => `/users?page=${page}&limit=${limit}`,
      providesTags: ["User"],
    }),

    getUserById: builder.query<ApiResponse<User>, number>({
      query: (id) => `/users/${id}`,
      providesTags: ["User"],
    }),

    updateUser: builder.mutation<ApiResponse<User>, { id: number; data: UpdateUserRequest }>({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    deleteUser: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["User"],
    }),

    // ============= Specialty Endpoints =============
    getSpecialties: builder.query<PaginatedResponse<Specialty>, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 10 }) => `/doctor/specialty/get-all?limit=${limit}&page=${page}`,
      providesTags: ["Specialty"],
    }),

    createSpecialty: builder.mutation<ApiResponse<Specialty>, CreateSpecialtyRequest>({
      query: (data) => ({
        url: "/doctor/specialty",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Specialty"],
    }),

    updateSpecialty: builder.mutation<ApiResponse<Specialty>, { id: number; data: Partial<CreateSpecialtyRequest> }>({
      query: ({ id, data }) => ({
        url: `/doctor/specialty/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Specialty"],
    }),

    deleteSpecialty: builder.mutation<ApiResponse<boolean>, number>({
      query: (id) => ({
        url: `/doctor/specialty/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Specialty"],
    }),

    // ============= Dashboard Endpoints =============
    getAppointmentStats: builder.query<any, void>({
      query: () => "appointment/statistics",
    }),

    getDoctorStats: builder.query<any, void>({
      query: () => "/doctor/count",
    }),

    getUserStats: builder.query<any, void>({
      query: () => "/users/count",
    }),

    getHospitalCount: builder.query<any, void>({
      query: () => "/hospital/statistics",
      providesTags: ["Hospital"],
    }),
  }),
});

export const {
  // Doctor hooks
  useFilterDoctorsQuery,
  useGetDoctorByIdQuery,
  useCreateDoctorMutation,
  useUpdateDoctorMutation,
  useDeleteDoctorMutation,
  
  // Hospital hooks
  useGetHospitalsQuery,
  useGetHospitalByIdQuery,
  useCreateHospitalMutation,
  useUpdateHospitalMutation,
  useDeleteHospitalMutation,
  
  // Appointment hooks
  useGetAppointmentsQuery,
  useGetAppointmentByIdQuery,
  useCreateAppointmentMutation,
  useUpdateAppointmentMutation,
  useUpdateAppointmentStatusMutation,
  useDeleteAppointmentMutation,
  
  // User hooks
  useGetUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
  
  // Specialty hooks
  useGetSpecialtiesQuery,
  useCreateSpecialtyMutation,
  useUpdateSpecialtyMutation,
  useDeleteSpecialtyMutation,
  
  // Dashboard hooks
  useGetAppointmentStatsQuery,
  useGetDoctorStatsQuery,
  useGetUserStatsQuery,
  useGetHospitalCountQuery,
} = adminApi; 