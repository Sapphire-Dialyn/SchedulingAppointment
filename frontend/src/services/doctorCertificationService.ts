import { CertificateRespone, Certification } from "@/types/doctorCertidication";
import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQuery";

export const certificationApi = createApi({
    reducerPath: "certificationApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["certification"],
    endpoints: (builder) => ({
        createCertification: builder.mutation<Certification, FormData>({
            query: (body) => ({
                url: "/doctor/certification",
                method: "POST",
                body,
            }),
            transformResponse: (response: CertificateRespone) => response.certification,
            invalidatesTags: [{ type: "certification", id: "LIST" }],
        }),

        deleteCertification: builder.mutation<{ message: string }, number>({
            query: (id) => ({
                url: `/doctor/certification/${id}`,
                method: "DELETE",
            }),
            transformResponse: (res: { message: string }) => res,
            invalidatesTags: (res, err, id) => [
                { type: "certification", id },
                { type: "certification", id: "LIST" },
            ],
        }),
    }),
});

export const {
    useCreateCertificationMutation,
    useDeleteCertificationMutation,
} = certificationApi;
