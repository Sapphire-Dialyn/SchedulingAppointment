export interface Certification {
    certificationId: number;
    fileUrl: string;
    doctorId: number;
}

export interface CertificateRespone {
    message: string;
    certification: Certification;
}

export interface CertificateListRespone {
    message: string;
    certifications: Certification[];
}

export interface CreateCertification {
    fileUrl: string;
    doctorId: number;
}

