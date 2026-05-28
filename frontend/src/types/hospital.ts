export interface Hospital {
    hospitalId: number;
    name: string;
    address: string;
    phone: string;
    description: string;
    email: string;
    establishYear: number;
    type: string;
    logo: string;
    workScheduling: string;
    website?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateHospitalRequest {
    name: string;
    address: string;
    phone: string;
    description: string;
    email: string;
    establishYear: number;
    type: string;
    logo: string;
    workScheduling: string;
    website?: string;
}

export interface UpdateHospitalRequest {
    id: number;
    name?: string;
    address?: string;
    phone?: string;
    description?: string;
    email?: string;
    establishYear?: number;
    type?: string;
    logo?: string;
    workScheduling?: string;
    website?: string;
}

export interface HospitalListResponse {
    data: Hospital[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

