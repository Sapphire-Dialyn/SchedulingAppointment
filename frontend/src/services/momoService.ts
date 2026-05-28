import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import crypto from 'crypto';

interface MomoPaymentRequest {
  amount: number;
  orderId: string;
  orderInfo: string;
  extraData?: string;
}

interface MomoPaymentResponse {
  payUrl: string;
  deeplink: string;
  qrCodeUrl: string;
  deeplinkMiniApp: string;
  partnerCode: string;
  orderId: string;
  requestId: string;
  amount: number;
  responseTime: number;
  message: string;
  resultCode: number;
}

const partnerCode = process.env.NEXT_PUBLIC_MOMO_PARTNER_CODE || 'MOMO';
const accessKey = process.env.NEXT_PUBLIC_MOMO_ACCESS_KEY || 'F8BBA842ECF85';
const secretKey = process.env.NEXT_PUBLIC_MOMO_SECRET_KEY || 'K951B6PE1waDMi640xX08PD3vg6EkVlz';
const redirectUrl = process.env.NEXT_PUBLIC_MOMO_REDIRECT_URL || 'http://localhost:4000/payment-success';
const ipnUrl = process.env.NEXT_PUBLIC_MOMO_IPN_URL || 'http://localhost:4000/api/ipn';

function generateSignature(rawSignature: string) {
  return crypto.createHmac('sha256', secretKey).update(rawSignature).digest('hex');
}

function prepareMomoRequest(paymentData: MomoPaymentRequest) {
  const requestId = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
  const requestData = {
    partnerCode,
    accessKey,
    requestId,
    amount: paymentData.amount,
    orderId: paymentData.orderId,
    orderInfo: paymentData.orderInfo,
    redirectUrl,
    ipnUrl,
    requestType: 'captureWallet',
    extraData: paymentData.extraData || '',
    lang: 'vi',
  };
  const rawSignature = `accessKey=${requestData.accessKey}&amount=${requestData.amount}&extraData=${requestData.extraData}&ipnUrl=${requestData.ipnUrl}&orderId=${requestData.orderId}&orderInfo=${requestData.orderInfo}&partnerCode=${requestData.partnerCode}&redirectUrl=${requestData.redirectUrl}&requestId=${requestData.requestId}&requestType=${requestData.requestType}`;
  const signature = generateSignature(rawSignature);
  return { ...requestData, signature };
}

export const momoApi = createApi({
  reducerPath: 'momoApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://test-payment.momo.vn/v2/gateway/api',
    prepareHeaders: (headers) => {
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  endpoints: (builder) => ({
    createMomoPayment: builder.mutation<MomoPaymentResponse, MomoPaymentRequest>({
      query: (paymentData) => {
        const requestBody = prepareMomoRequest(paymentData);
        return {
          url: '/create',
          method: 'POST',
          body: requestBody,
        };
      },
    }),
  }),
});

export const {
  useCreateMomoPaymentMutation,
} = momoApi;
