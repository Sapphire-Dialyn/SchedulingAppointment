import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQuery";
import { Specialty } from "./doctorService";

interface SpecialtyRequest {
    name: string;
    description: string;
}

interface SpecialtiesResponse {
  data: Specialty[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }
}


interface SpecialtyUpdateRequest {
    id: number;
    name?: string;
    description?: string;
}

interface SpecialtyUpdateResponse {
    message: string;
    code: number;
    data: Specialty;
}

// Base URL configured for specialty service

export const specialtyApi = createApi({
    reducerPath: "specialtyApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["Specialties"],
    endpoints: (builder) => ({
        createSpecialty: builder.mutation<Specialty, SpecialtyRequest>({
            query: (specialty) => ({
                url: "/specialty",
                method: "POST",
                body: specialty,
            }),
            invalidatesTags: ["Specialties"],
        }),
        getSpecialties: builder.query<SpecialtiesResponse, { limit: number; page: number; search?: string }>({
            query: ({ limit, page, search }) => ({
                url: `/doctor/specialty/get-all`,
                method: "GET",
                params: { limit, page, search },
            }),
        }),
        getSpecialtiesByHospitalId: builder.query<SpecialtiesResponse, { hospitalId: number; limit: number; page: number; search?: string }>({
            query: ({ hospitalId, limit, page, search }) => ({
                url: `/doctor/specialty/${hospitalId}`,
                method: "GET",
                params: { limit, page, search },
            }),
        }),
        getTopSpecialtiesByDoctorCount: builder.query<{
            message: string;
            code: number;
            data: {
                id: string;
                name: string;
                description: string;
                doctorCount: number;
            }[];
        }, { limit?: number }>({
            query: ({ limit = 6 }) => ({
                url: `/doctor/specialty/top/by-doctor-count`,
                method: "GET",
                params: { limit },
            }),
        }),
        updateSpecialty: builder.mutation<SpecialtyUpdateResponse, SpecialtyUpdateRequest>({
            query: (specialty) => ({
                url: `/specialty/${specialty.id}`,
                method: "PUT",
                body: specialty,
            }),
            invalidatesTags: ["Specialties"],
        }),
    }),
});

export const {
    useCreateSpecialtyMutation,
    useGetSpecialtiesQuery,
    useGetSpecialtiesByHospitalIdQuery,
    useGetTopSpecialtiesByDoctorCountQuery,
    useUpdateSpecialtyMutation,
} = specialtyApi;