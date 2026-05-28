export interface Doctor {
  id: number;
  fullName: string;
  specialty?: {
    id: number;
    name: string;
  };
}

export interface PatientProfile {
  id: number;
  userId: number;
  gender: string;
  dateOfBirth: string;
  address: string;
  insurance: string;
  allergies: string;
  chronicDiseases: string;
  obstetricHistory: string;
  surgicalHistory: string;
  familyHistory: string;
  socialHistory: string;
  medicationHistory: string;
  ethnicity: string; // Thêm trường này
  idNumber: string;  // Thêm trường này
  occupation?: string; // Thêm trường này
  medicalInfo?: string; // Thêm trường này cho bác sĩ nhập
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiResponse<T> {
  message: string;
  data: T;
  statusCode: number;
}


export interface Appointment {
  id: number;
  doctor: Doctor;
  specialty: {
    id: number;
    name: string;
  };
  appointmentDate: string;
  appointmentTime: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  patientName?: string;
  reason?: string;
  symptoms?: string;
  note?: string;
  createdAt?: string;
  updatedAt?: string;
}
