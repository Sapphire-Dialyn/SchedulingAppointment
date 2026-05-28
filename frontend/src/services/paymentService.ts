import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';

export interface Payment {
  paymentId: number;
  appointmentId: number;
  price: number;
  paymentMethod: 'CASH' | 'CARD' | 'BANK_TRANSFER' | 'MOMO' | 'VNPAY';
  paymentStatus: 'PAID' | 'UNPAID' | 'PENDING';
  createdAt: string;
  appointment: {
    appointmentId: number;
    scheduledTime: string;
    status: string;
    user: {
      fullName: string;
      email: string;
      phone: string;
      address?: string;
    };
    doctor: {
      user: {
        fullName: string;
      };
      specialty?: {
        name: string;
      };
      hospital?: {
        name: string;
        address: string;
      };
    };
    service: {
      name: string;
      price: number;
      description?: string[];
    };
  };
}

export interface PaymentListResponse {
  message: string;
  code: number;
  data: {
    payments: Payment[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export interface PaymentDetailResponse {
  message: string;
  code: number;
  data: Payment;
}

export interface UpdatePaymentStatusRequest {
  paymentStatus: 'PAID' | 'UNPAID' | 'PENDING';
}

export const paymentApi = createApi({
  reducerPath: 'paymentApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Payment'],
  endpoints: (builder) => ({
    getPaymentList: builder.query<PaymentListResponse, {
      page?: number;
      limit?: number;
      status?: string;
      method?: string;
    }>({
      query: ({ page = 1, limit = 10, status, method }) => {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
        });
        if (status) params.append('status', status);
        if (method) params.append('method', method);
        
        return `/payment/admin/list?${params.toString()}`;
      },
      providesTags: ['Payment'],
    }),
    getPaymentDetail: builder.query<PaymentDetailResponse, number>({
      query: (id) => `/payment/admin/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Payment', id }],
    }),
    updatePaymentStatus: builder.mutation<PaymentDetailResponse, {
      id: number;
      paymentStatus: string;
    }>({
      query: ({ id, paymentStatus }) => ({
        url: `/payment/admin/${id}/update-status`,
        method: 'POST',
        body: { paymentStatus },
      }),
      invalidatesTags: ['Payment'],
    }),
  }),
});

export const {
  useGetPaymentListQuery,
  useGetPaymentDetailQuery,
  useUpdatePaymentStatusMutation,
} = paymentApi; 