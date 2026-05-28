export interface Schedule {
    scheduleId: number;
    doctorId: number;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
}

export interface ScheduleResponse {
    message: string;
    schedule: Schedule;
}

export interface ScheduleListResponse {
    message: string;
    schedules: Schedule[];
}

export interface ScheduleCreateRequest {
    doctorId: number;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
}

export interface ScheduleUpdateRequest {
    scheduleId: number;
    doctorId?: number;
    dayOfWeek?: number;
    startTime?: string;
    endTime?: string;
}
