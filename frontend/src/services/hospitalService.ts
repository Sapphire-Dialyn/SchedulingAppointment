import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQuery";

// ============= Hospital Interfaces =============
export interface Hospital {
    hospitalId: number;
    name: string;
    address: string;
    phone: string;
    description: string;
    email: string;
    establishYear: number;
    logo: string;
    workScheduling: string;
    type: string;
    website?: string;
    latitude?: number;
    longitude?: number;
    gallery?: string; // JSON string of gallery image URLs
    certificates?: string; // JSON string of certificate data
    createdAt?: string;
    updatedAt?: string;
    // Additional fields for frontend display
    rating?: number;
    reviews?: number;
    verified?: boolean;
    distance?: string;
    openHours?: string;
    specialties?: string[];
    services?: string[];
    facilities?: {
        icon: any;
        name: string;
        available: boolean;
    }[];
    achievements?: string[];
    totalBeds?: number;
    totalDoctors?: number;
    totalNurses?: number;
}

export interface HospitalCreateRequest {
    name: string;
    address: string;
    phone: string;
    description: string;
    email: string;
    establishYear: number;
    logo: string;
    workScheduling: string;
    type: string;
    website?: string;
    latitude?: number;
    longitude?: number;
}

export interface HospitalUpdateRequest extends Partial<HospitalCreateRequest> {
    hospitalId: number;
}

export interface HospitalFilterParams {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
    specialty?: string;
    location?: string;
    latitude?: number;
    longitude?: number;
    radius?: number; // in km
}

// ============= Response Interfaces =============
interface HospitalResponse {
    message: string;
    code: number;
    data: Hospital;
}

interface HospitalListResponse {
    message: string;
    code: number;
    data: Hospital[];
    meta?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

interface HospitalStatsResponse {
    message: string;
    code: number;
    data: {
        totalHospitals: number;
        publicHospitals: number;
        privateHospitals: number;
        averageRating: number;
    };
}

export const hospitalApi = createApi({
    reducerPath: "hospitalApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["Hospital", "HospitalStats"],
    endpoints: (builder) => ({
        // Get all hospitals with filtering and pagination
        getAllHospitals: builder.query<HospitalListResponse, HospitalFilterParams>({
            query: (params) => ({
                url: "/hospital/hospitals",
                method: "GET",
                params: {
                    page: params.page || 1,
                    limit: params.limit || 10,
                    ...(params.search && { search: params.search }),
                    ...(params.type && { type: params.type }),
                    ...(params.specialty && { specialty: params.specialty }),
                    ...(params.location && { location: params.location }),
                    ...(params.latitude && { latitude: params.latitude }),
                    ...(params.longitude && { longitude: params.longitude }),
                    ...(params.radius && { radius: params.radius }),
                },
            }),
            providesTags: ["Hospital"],
        }),

        // Get hospital by ID
        getHospitalById: builder.query<HospitalResponse, number>({
            query: (hospitalId) => `/hospital/${hospitalId}`,
            providesTags: (result, error, hospitalId) => [
                { type: "Hospital", id: hospitalId }
            ],
        }),

        // Search hospitals by location
        searchHospitalsByLocation: builder.query<HospitalListResponse, {
            latitude: number;
            longitude: number;
            radius: number;
            limit?: number;
        }>({
            query: ({ latitude, longitude, radius, limit = 20 }) => ({
                url: "/hospital/search-by-location",
                method: "GET",
                params: { latitude, longitude, radius, limit },
            }),
            providesTags: ["Hospital"],
        }),

        // Get hospitals by specialty
        getHospitalsBySpecialty: builder.query<HospitalListResponse, {
            specialtyId: number;
            page?: number;
            limit?: number;
        }>({
            query: ({ specialtyId, page = 1, limit = 10 }) => ({
                url: `/hospital/by-specialty/${specialtyId}`,
                method: "GET",
                params: { page, limit },
            }),
            providesTags: ["Hospital"],
        }),

        // Get hospital statistics
        getHospitalStats: builder.query<HospitalStatsResponse, void>({
            query: () => "/hospital/statistics",
            providesTags: ["HospitalStats"],
        }),

        // Create new hospital (Admin only)
        createHospital: builder.mutation<HospitalResponse, HospitalCreateRequest>({
            query: (body) => ({
                url: "/hospital",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Hospital", "HospitalStats"],
        }),

        // Update hospital (Admin only)
        updateHospital: builder.mutation<HospitalResponse, HospitalUpdateRequest>({
            query: ({ hospitalId, ...body }) => ({
                url: `/hospital/${hospitalId}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: (result, error, { hospitalId }) => [
                { type: "Hospital", id: hospitalId },
                "Hospital",
                "HospitalStats",
            ],
        }),

        // Update hospital coordinates (Admin only)
        updateHospitalCoordinates: builder.mutation<HospitalResponse, {
            hospitalId: number;
            latitude: number;
            longitude: number;
        }>({
            query: ({ hospitalId, latitude, longitude }) => ({
                url: `/hospital/${hospitalId}/coordinates`,
                method: "PATCH",
                body: { latitude, longitude },
            }),
            invalidatesTags: (result, error, { hospitalId }) => [
                { type: "Hospital", id: hospitalId },
                "Hospital",
            ],
        }),

        // Delete hospital (Admin only)
        deleteHospital: builder.mutation<{ message: string; code: number }, number>({
            query: (hospitalId) => ({
                url: `/hospital/${hospitalId}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Hospital", "HospitalStats"],
        }),

        // Get nearby hospitals based on user location
        getNearbyHospitals: builder.query<HospitalListResponse, {
            latitude: number;
            longitude: number;
            limit?: number;
        }>({
            query: ({ latitude, longitude, limit = 10 }) => ({
                url: "/hospital/nearby",
                method: "GET",
                params: { latitude, longitude, limit },
            }),
            providesTags: ["Hospital"],
        }),

        // Get featured/recommended hospitals
        getFeaturedHospitals: builder.query<HospitalListResponse, { limit?: number }>({
            query: ({ limit = 6 }) => ({
                url: "/hospital/featured",
                method: "GET",
                params: { limit },
            }),
            providesTags: ["Hospital"],
        }),

        // ============= Cloudinary Image Upload Endpoints =============

        // Upload hospital logo
        uploadHospitalLogo: builder.mutation<{
            message: string;
            code: number;
            data: {
                logoUrl: string;
                publicId: string;
                hospital: Hospital;
            };
        }, { hospitalId: number; logoFile: File }>({
            query: ({ hospitalId, logoFile }) => {
                const formData = new FormData();
                formData.append('logo', logoFile);

                return {
                    url: `/hospital/${hospitalId}/upload-logo`,
                    method: 'POST',
                    body: formData,
                    formData: true,
                };
            },
            invalidatesTags: (result, error, { hospitalId }) => [
                { type: "Hospital", id: hospitalId },
                "Hospital",
            ],
        }),

        // Upload hospital gallery images
        uploadHospitalGallery: builder.mutation<{
            message: string;
            code: number;
            data: {
                images: Array<{
                    url: string;
                    publicId: string;
                }>;
            };
        }, {
            hospitalId: number;
            imageFiles: File[];
            imageType?: 'exterior' | 'interior' | 'facility' | 'equipment';
        }>({
            query: ({ hospitalId, imageFiles, imageType = 'facility' }) => {
                const formData = new FormData();
                imageFiles.forEach(file => {
                    formData.append('images', file);
                });
                formData.append('imageType', imageType);

                return {
                    url: `/hospital/${hospitalId}/upload-gallery`,
                    method: 'POST',
                    body: formData,
                    formData: true,
                };
            },
            invalidatesTags: (result, error, { hospitalId }) => [
                { type: "Hospital", id: hospitalId },
                "Hospital",
            ],
        }),

        // Upload hospital certificate
        uploadHospitalCertificate: builder.mutation<{
            message: string;
            code: number;
            data: any;
        }, {
            hospitalId: number;
            certificateFile: File;
            title: string;
            description?: string;
        }>({
            query: ({ hospitalId, certificateFile, title, description }) => {
                const formData = new FormData();
                formData.append('certificate', certificateFile);
                formData.append('title', title);
                if (description) {
                    formData.append('description', description);
                }

                return {
                    url: `/hospital/${hospitalId}/upload-certificate`,
                    method: 'POST',
                    body: formData,
                    formData: true,
                };
            },
            invalidatesTags: (result, error, { hospitalId }) => [
                { type: "Hospital", id: hospitalId },
                "Hospital",
            ],
        }),

        // Get hospital images
        getHospitalImages: builder.query<{
            message: string;
            code: number;
            data: {
                logo?: string;
                gallery: string[];
                certificates: string[];
            };
        }, number>({
            query: (hospitalId) => `/hospital/${hospitalId}/images`,
            providesTags: (result, error, hospitalId) => [
                { type: "Hospital", id: hospitalId }
            ],
        }),

    // Delete hospital image
    deleteHospitalImage: builder.mutation<{
      message: string;
      code: number;
    }, { hospitalId: number; publicId: string }>({
      query: ({ hospitalId, publicId }) => ({
        url: `/hospital/${hospitalId}/images/${publicId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { hospitalId }) => [
        { type: "Hospital", id: hospitalId },
        "Hospital",
      ],
    }),

    // ============= New Combined Create/Update with Media Endpoints =============
    
    // Create hospital with media files in one request
    createHospitalWithMedia: builder.mutation<{
      message: string;
      code: number;
      data: Hospital;
    }, { 
      hospitalData: HospitalCreateRequest; 
      logoFile?: File; 
      galleryFiles?: File[];
      imageType?: 'exterior' | 'interior' | 'facility' | 'equipment';
    }>({
      query: ({ hospitalData, logoFile, galleryFiles, imageType = 'facility' }) => {
        const formData = new FormData();
        
        // Add hospital data fields
        Object.entries(hospitalData).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            formData.append(key, value.toString());
          }
        });
        
        // Add logo file with correct field name
        if (logoFile) {
          formData.append('logoFile', logoFile);
        }
        
        // Add gallery files with correct field name
        if (galleryFiles && galleryFiles.length > 0) {
          galleryFiles.forEach(file => {
            formData.append('galleryFiles', file);
          });
        }
        
        // Add image type
        formData.append('imageType', imageType);
        
        return {
          url: '/hospital/create-with-media',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ["Hospital", "HospitalStats"],
    }),

    // Update hospital with media files in one request
    updateHospitalWithMedia: builder.mutation<{
      message: string;
      code: number;
      data: Hospital;
    }, { 
      hospitalId: number;
      hospitalData: Partial<HospitalCreateRequest>; 
      logoFile?: File; 
      galleryFiles?: File[];
      imageType?: 'exterior' | 'interior' | 'facility' | 'equipment';
    }>({
      query: ({ hospitalId, hospitalData, logoFile, galleryFiles, imageType = 'facility' }) => {
        const formData = new FormData();
        
        // Add hospital data fields
        Object.entries(hospitalData).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            formData.append(key, value.toString());
          }
        });
        
        // Add logo file
        if (logoFile) {
          formData.append('logoFile', logoFile);
        }
        
        // Add gallery files
        if (galleryFiles && galleryFiles.length > 0) {
          galleryFiles.forEach(file => {
            formData.append('galleryFiles', file);
          });
        }
        
        // Add image type
        formData.append('imageType', imageType);
        
        return {
          url: `/hospital/${hospitalId}/update-with-media`,
          method: 'PUT',
          body: formData,
        };
      },
      invalidatesTags: (result, error, { hospitalId }) => [
        { type: "Hospital", id: hospitalId },
        "Hospital",
        "HospitalStats",
      ],
    }),
  }),
});

export const {
  useGetAllHospitalsQuery,
  useGetHospitalByIdQuery,
  useSearchHospitalsByLocationQuery,
  useGetHospitalsBySpecialtyQuery,
  useGetHospitalStatsQuery,
  useCreateHospitalMutation,
  useUpdateHospitalMutation,
  useUpdateHospitalCoordinatesMutation,
  useDeleteHospitalMutation,
  useGetNearbyHospitalsQuery,
  useGetFeaturedHospitalsQuery,
  // Image upload hooks
  useUploadHospitalLogoMutation,
  useUploadHospitalGalleryMutation,
  useUploadHospitalCertificateMutation,
  useGetHospitalImagesQuery,
  useDeleteHospitalImageMutation,
  // New combined create/update with media hooks
  useCreateHospitalWithMediaMutation,
  useUpdateHospitalWithMediaMutation,
} = hospitalApi; 