import type { Appointment } from "../types/patient-profile";
import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';
import type { PatientProfile } from "@/types/patient-profile";

interface ApiResponse<T> {
  message: string;
  code: number;
  data: T;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}


export const patientApi = createApi({
  reducerPath: 'patientApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['PatientProfile', 'PatientAppointments'],
  endpoints: (builder) => ({
    // Get current patient profile
    getCurrentProfile: builder.query<ApiResponse<PatientProfile>, void>({
      query: () => ({
        url: '/patients/profile',
        method: 'GET',
      }),
      transformResponse: (response: ApiResponse<PatientProfile>) => {
        return response;
      },
      transformErrorResponse: (error: any) => {
        return {
          status: error?.status || 500,
          data: error?.data || null,
          message: error?.data?.message || 
                  (error?.status === 401 ? 'Phiên đăng nhập hết hạn' :
                   error?.status === 404 ? 'Không tìm thấy hồ sơ' :
                   'Không thể tải thông tin hồ sơ')
        };
      },
      providesTags: ['PatientProfile'],
    }),

    // Create new profile
    createProfile: builder.mutation<ApiResponse<PatientProfile>, Partial<PatientProfile>>({
      query: (data) => ({
        url: '/patients/profile',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: ApiResponse<PatientProfile>) => {
        return response;
      },
      transformErrorResponse: (error: any) => {
        return {
          status: error?.status || 500,
          data: error?.data || null,
          message: error?.data?.message || 
                  (error?.status === 400 ? 'Thông tin hồ sơ không hợp lệ' :
                   error?.status === 409 ? 'Hồ sơ đã tồn tại' :
                   'Không thể tạo hồ sơ. Vui lòng thử lại sau')
        };
      },
      invalidatesTags: ['PatientProfile'],
    }),

    // Update current profile
    updateCurrentProfile: builder.mutation<ApiResponse<PatientProfile>, Partial<PatientProfile>>({
      query: (data) => ({
        url: '/patients/profile',
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: ApiResponse<PatientProfile>) => {
        return response;
      },
      transformErrorResponse: (error: any) => {
        return {
          status: error?.status || 500,
          data: error?.data || null,
          message: error?.data?.message || 
                  (error?.status === 400 ? 'Thông tin cập nhật không hợp lệ' :
                   error?.status === 404 ? 'Không tìm thấy hồ sơ để cập nhật' :
                   'Không thể cập nhật hồ sơ. Vui lòng thử lại sau')
        };
      },
      invalidatesTags: ['PatientProfile'],
    }),

    // Get patient appointments with filters
    getPatientAppointments: builder.query<
      ApiResponse<PaginatedResponse<Appointment>>,
      { page?: number; limit?: number; status?: string; dateFrom?: string; dateTo?: string; }
    >({
      query: (params) => ({
        url: '/patients/appointments',
        method: 'GET',
        params: {
          ...params,
          page: params.page || 1,
          limit: params.limit || 5
        }
      }),
      transformResponse: (response: ApiResponse<PaginatedResponse<Appointment>>) => {
        return response;
      },
      transformErrorResponse: (error: any) => {
        return {
          status: error?.status || 500,
          data: error?.data || null,
          message: error?.data?.message || 
                  (error?.status === 401 ? 'Phiên đăng nhập hết hạn' :
                   error?.status === 404 ? 'Không tìm thấy danh sách lịch hẹn' :
                   'Không thể tải danh sách lịch hẹn. Vui lòng thử lại sau')
        };
      },
      providesTags: ['PatientAppointments'],
    }),

    // Delete patient profile (admin)
    deleteProfile: builder.mutation<ApiResponse<{ id: number }>, number>({
      query: (id) => ({
        url: `/patients/profile/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<{ id: number }>) => {
        return response;
      },
      transformErrorResponse: (error: any) => {
        return {
          status: error?.status || 500,
          data: error?.data || null,
          message: error?.data?.message ||
                  (error?.status === 404 ? 'Không tìm thấy hồ sơ để xoá' :
                   'Không thể xoá hồ sơ. Vui lòng thử lại sau')
        };
      },
      invalidatesTags: ['PatientProfile'],
    }),

    // Get all patient profiles (admin)
    getPatientProfiles: builder.query<
      ApiResponse<PaginatedResponse<PatientProfile>>,
      { page?: number; limit?: number; search?: string }
    >({
      query: (params) => ({
        url: '/admin/patients',
        method: 'GET',
        params: {
          ...params,
          page: params.page || 1,
          limit: params.limit || 10,
          search: params.search || '',
        },
      }),
      transformResponse: (response: ApiResponse<PaginatedResponse<PatientProfile>>) => {
        return response;
      },
      transformErrorResponse: (error: any) => {
        return {
          status: error?.status || 500,
          data: error?.data || null,
          message: error?.data?.message || 'Không thể tải danh sách hồ sơ bệnh nhân',
        };
      },
      providesTags: ['PatientProfile'],
    }),

    // Lấy user theo id
    getUser: builder.query<any, number>({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'GET',
      }),
    }),
    // Cập nhật user
    updateUser: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: 'PUT',
        body: data,
      }),
    }),

    // Lấy patient profile theo userId
    getPatientProfile: builder.query<any, number>({
      query: (userId) => ({
        url: `/patient-profile/${userId}`,
        method: 'GET',
      }),
    }),
    // Cập nhật patient profile
    updatePatientProfile: builder.mutation<any, { userId: number; data: any }>({
      query: ({ userId, data }) => ({
        url: `/patient-profile/${userId}`,
        method: 'PUT',
        body: data,
      }),
    }),

    // Cập nhật patient profile (admin)
    updateProfile: builder.mutation<ApiResponse<PatientProfile>, { id: number; data: Partial<PatientProfile> }>(
      {
        query: ({ id, data }) => ({
          url: `/patients/profile/${id}`,
          method: 'PUT',
          body: data,
        }),
        transformResponse: (response: ApiResponse<PatientProfile>) => {
          return response;
        },
        transformErrorResponse: (error: any) => {
          return {
            status: error?.status || 500,
            data: error?.data || null,
            message: error?.data?.message ||
                    (error?.status === 400 ? 'Thông tin cập nhật không hợp lệ' :
                     error?.status === 404 ? 'Không tìm thấy hồ sơ để cập nhật' :
                     'Không thể cập nhật hồ sơ. Vui lòng thử lại sau')
          };
        },
        invalidatesTags: ['PatientProfile'],
      }
    ),
  }),
});

export const {
  useGetCurrentProfileQuery,
  useCreateProfileMutation,
  useUpdateCurrentProfileMutation,
  useGetPatientAppointmentsQuery,
  useDeleteProfileMutation,
  useGetPatientProfilesQuery,
  useGetUserQuery,
  useUpdateUserMutation,
  useGetPatientProfileQuery,
  useUpdatePatientProfileMutation,
  useUpdateProfileMutation,
} = patientApi;

export type { PatientProfile } from "@/types/patient-profile";
