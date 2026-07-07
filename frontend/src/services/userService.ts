import { createApi } from "@reduxjs/toolkit/query/react"
import { baseQueryWithReauth } from "./baseQuery";
import { UserUpdate } from "./doctorService";

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  message: string;
  code: number;
  data: {
    sub: number;
    accessToken: string;
    refreshToken: string;
  };
}

// Updated RegisterRequest to match CreateUserDto
interface RegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth?: string; // Keep as string format "YYYY-MM-DD" like in curl command
  address?: string;
  nationalId?: string;
  ethnicity?: string;
  password: string;
  gender: "Male" | "Female" | "Other";
  role: "ADMIN" | "DOCTOR" | "USER";
}

interface RegisterResponse {
  message: string;
  code: number;
  success: boolean;
  data?: {
    accountId: string;
    email: string;
    fullName: string;
    role: string;
    status: boolean;
    createdAt: string;
  };
}

interface GoogleLoginResponse {
  message: string;
  user: {
    userId: number;
    fullName: string;
    email: string;
    role: string;
  };
  accessToken: string;
  refreshToken: string;
}

interface LogoutRequest {
  accessToken: string;
  refreshToken: string;
}

interface LogoutResponse {
  message: string;
  deletedTokens?: number;
}

// Account endpoints interfaces
interface AccountDetailResponse {
  gender: string;
  fullName: string;
  userId: string;
  email: string;
  name: string;
  role: string;
  status: boolean;
  phone?: string;
  createdAt: string;
  dateOfBirth: string;
  address?: string;
  nationalId: string | null;
  ethnicity: string | null;
}

interface ResponseWrapperAccountDetailResponse {
  message: string;
  code: number;
  data: AccountDetailResponse;
}

interface AccountUpdateRequest {
  userId: string;
  name: string;
  phone: string;
  location: string;
  department: string;
  email: string;
  password?: string;
  role: string;
  status: boolean;
}

export interface User {
  userId?: number;
  fullName: string;
  email: string;
  phone: string;
  address: string | null;
  dateOfBirth: string | Date;
  nationalId?: string | null;
  ethnicity?: string | null;
  gender: string | null;
  avatar?: string | null;
  role?: string;
}

interface AccountForgotPasswordRequest {
  newPassword: string;
  confirmPassword: string;
}

interface ResponseWrapperBoolean {
  message: string;
  code: number;
  data: boolean;
}

interface UpdateUserResponse {
  message: string;
  code: number;
  data: UserUpdate;
}

    // Base URL configured
// Base query with auth header
export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Account"],
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
    }),
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: (credentials) => ({
        url: "/auth/register",
        method: "POST",
        body: credentials,
      }),
    }),

    // Account management endpoints
    getAccountDetail: builder.query<ResponseWrapperAccountDetailResponse, string>({
      query: (requestID) => `/account/${requestID}`,
      providesTags: ["Account"],
    }),

    getProfile: builder.query<AccountDetailResponse, void>({
      query: () => '/auth/profile',

      transformResponse: (response: { data: AccountDetailResponse }) => response.data,

      providesTags: ["Account"],
    }),

    updateAccount: builder.mutation<
      ResponseWrapperAccountDetailResponse,
      { requestID: string; data: AccountUpdateRequest }
    >({
      query: ({ requestID, data }) => ({
        url: `/account/${requestID}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Account"],
    }),

    deleteAccount: builder.mutation<ResponseWrapperBoolean, string>({
      query: (requestID) => ({
        url: `/account/${requestID}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Account"],
    }),

    forgotPassword: builder.mutation<
      ResponseWrapperAccountDetailResponse,
      { email: string; data: AccountForgotPasswordRequest }
    >({
      query: ({ email, data }) => ({
        url: `/account/forgot-password/${email}`,
        method: "PUT",
        body: data,
      }),
    }),

    updateUser: builder.mutation<UpdateUserResponse, { userId: string; data: UserUpdate }>({
      query: ({ userId, data }) => ({
        url: `/users/${userId}`,
        method: "PUT",
        body: data,
      })
    }),
    getUserById: builder.query<User, number>({
      query: (id) => `/users/${id}`,
      transformResponse: (response: User | { data: User }) => "data" in response ? response.data : response,
    }),

    // Google login
    googleLogin: builder.mutation<GoogleLoginResponse, void>({
      query: () => ({
        url: "/auth/google",
        method: "GET",
      }),
    }),

    // Logout
    logout: builder.mutation<LogoutResponse, LogoutRequest>({
      query: (data) => ({
        url: "/auth/logout",
        method: "POST",
        body: data,
      }),
    }),

  }),
});

export const {
  useLazyGetUserByIdQuery,
  useLoginMutation,
  useRegisterMutation,
  useGetAccountDetailQuery,
  useUpdateAccountMutation,
  useDeleteAccountMutation,
  useForgotPasswordMutation,
  useUpdateUserMutation,
  useGetProfileQuery,
  useLazyGetProfileQuery,
  useGoogleLoginMutation,
  useLogoutMutation
} = userApi;
