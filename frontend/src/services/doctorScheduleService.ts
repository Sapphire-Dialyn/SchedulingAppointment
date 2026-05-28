import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQuery";
import { ScheduleCreateRequest, ScheduleResponse, ScheduleListResponse, ScheduleUpdateRequest } from "@/types/doctorSchedule";

export const scheduleApi = createApi({
    reducerPath: "scheduleApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["Schedule"],
    endpoints: (builder) => ({
        // Get all schedules for a specific doctor
        getSchedulesByDoctor: builder.query<ScheduleListResponse, number>({
            query: (doctorId) => `/doctor/doctorSchedule/${doctorId}`,
            providesTags: (result) =>
                result
                    ? [
                        ...result.schedules.map((s) => ({ type: "Schedule" as const, id: s.scheduleId })),
                        { type: "Schedule", id: "LIST" },
                    ]
                    : [{ type: "Schedule", id: "LIST" }],
        }),

        // Create new schedule
        createSchedule: builder.mutation<ScheduleResponse, ScheduleCreateRequest>({
            query: (body) => ({
                url: "/doctor/doctorSchedule",
                method: "POST",
                body,
            }),
            invalidatesTags: [{ type: "Schedule", id: "LIST" }],
        }),

        // Update an existing schedule
        updateSchedule: builder.mutation<ScheduleResponse, ScheduleUpdateRequest>({
            query: ({ scheduleId, ...body }) => ({
                url: `/doctor/doctorSchedule/${scheduleId}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: (result, error, { scheduleId }) => [
                { type: "Schedule", id: scheduleId },
                { type: "Schedule", id: "LIST" },
            ],
        }),

        // Delete a schedule
        deleteSchedule: builder.mutation<{ message: string }, number>({
            query: (scheduleId) => ({
                url: `/doctor/doctorSchedule/${scheduleId}`,
                method: "DELETE",
            }),
            transformResponse: (response: ScheduleResponse) => {
                return response;
            },
            invalidatesTags: (result, error, scheduleId) => [
                { type: "Schedule", id: scheduleId },
                { type: "Schedule", id: "LIST" },
            ],
        }),

    }),
});

export const {
    useGetSchedulesByDoctorQuery,
    useCreateScheduleMutation,
    useUpdateScheduleMutation,
    useDeleteScheduleMutation,
} = scheduleApi;