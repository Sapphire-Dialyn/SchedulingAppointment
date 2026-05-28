import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';

export interface ServiceRequest {
  name: string;
  price: number;
  calender: string;
  duration?: string;
  highlighted?: boolean;
  description?: string[];
}

export interface ServiceResponse {
  serviceId: number;
  name: string;
  price: number;
  calender: string;
  duration?: string;
  highlighted?: boolean;
  description?: string[];
}

export interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
}

export interface ServicesListResponse {
  services: ServiceResponse[];
  totalPages: number;
  totalCount: number;
  page: number;
  limit: number;
}

export const serviceApi = createApi({
  reducerPath: 'serviceApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Service'],
  endpoints: (builder) => ({
    getServices: builder.query<ServicesListResponse, PaginationParams>({
      query: ({ page, limit, search }) => ({
        url: 'services',
        params: { page, limit, search },
      }),
      transformResponse: (response: { data: ServiceResponse[], meta: { total: number, page: number, limit: number, totalPages: number } }) => {
        return {
          services: response.data,
          totalCount: response.meta.total,
          totalPages: response.meta.totalPages,
          page: response.meta.page,
          limit: response.meta.limit,
        };
      },
      providesTags: (result) =>
        result && result.services
          ? [
              ...result.services.map(({ serviceId }) => ({ type: 'Service' as const, id: serviceId })),
              { type: 'Service', id: 'LIST' },
            ]
          : [{ type: 'Service', id: 'LIST' }],
    }),
    getServiceById: builder.query<ServiceResponse, number>({
      query: (serviceId) => `services/${serviceId}`,
      transformResponse: (response: { data: ServiceResponse }) => response.data,
      providesTags: (result, error, serviceId) => [{ type: 'Service', id: serviceId }],
    }),
    createService: builder.mutation<ServiceResponse, ServiceRequest>({
      query: (newService) => ({
        url: 'services',
        method: 'POST',
        body: newService,
      }),
      invalidatesTags: [{ type: 'Service', id: 'LIST' }],
    }),
    updateService: builder.mutation<ServiceResponse, ServiceResponse>({
      query: ({ serviceId, ...patch }) => ({
        url: `services/${serviceId}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: (result, error, { serviceId }) => [
        { type: 'Service', id: serviceId },
        { type: 'Service', id: 'LIST' },
      ],
    }),
    deleteService: builder.mutation<{ success: boolean; id: number }, number>({
      query: (serviceId) => ({
        url: `services/${serviceId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, serviceId) => [
        { type: 'Service', id: serviceId },
        { type: 'Service', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetServicesQuery,
  useGetServiceByIdQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
} = serviceApi;