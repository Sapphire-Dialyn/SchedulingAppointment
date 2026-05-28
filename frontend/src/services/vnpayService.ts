import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

interface VnpayPaymentRequest {
  amount: number;
  orderId: string;
  orderInfo: string;
  appointmentId: number;
  paymentMethod?: string;
  paymentStatus?: string;
}

interface VnpayPaymentResponse {
  message?: string;
  code?: number;
  data?: {
    success: boolean;
    paymentUrl?: string;
    message?: string;
    orderId?: string;
    amount?: number;
  };
  // Fallback properties for direct response
  success?: boolean;
  paymentUrl?: string;
}

export const vnpayApi = createApi({
  reducerPath: 'vnpayApi',
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_URL_SERVER || 'http://localhost:3000',
    prepareHeaders: (headers) => {
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  endpoints: (builder) => ({
    createVnpayPayment: builder.mutation<VnpayPaymentResponse, VnpayPaymentRequest>({
      query: (paymentData) => {
        // Payment data prepared for VNPay service
        return {
          url: '/payment/vnpay',
          method: 'POST',
          body: {
            ...paymentData,
            paymentMethod: paymentData.paymentMethod || 'VNPAY',
            paymentStatus: paymentData.paymentStatus || 'PENDING',
          },
        };
      },
    }),
  }),
});

export const {
  useCreateVnpayPaymentMutation,
} = vnpayApi; 