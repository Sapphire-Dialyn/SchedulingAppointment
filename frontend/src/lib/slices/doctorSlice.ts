import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Certification, DoctorOverviewData, Schedule } from "@/services/doctorService";

interface DoctorState {
    editableOverviewData: DoctorOverviewData | null;
    isEditingOverview: boolean;

    localSchedules: Schedule[];
    deletedScheduleIds: number[];
    isEditingSchedule: boolean;

    certifications: Certification[];
    isEditingCertifications: boolean;
    selectedCertFile: File | null;
    isCreatingCertification: boolean;
    previewCertification: Certification | null;
}

const initialState: DoctorState = {
    editableOverviewData: null,
    isEditingOverview: false,

    localSchedules: [],
    deletedScheduleIds: [],
    isEditingSchedule: false,

    certifications: [],
    isEditingCertifications: false,
    selectedCertFile: null,
    isCreatingCertification: false,
    previewCertification: null,
};

const doctorSlice = createSlice({
    name: "doctor",
    initialState,
    reducers: {
        // Overview
        setEditableOverviewData(state, action: PayloadAction<DoctorOverviewData>) {
            state.editableOverviewData = action.payload;
        },
        updateOverviewField(
            state,
            action: PayloadAction<{ field: keyof DoctorOverviewData; value: string }>
        ) {
            if (state.editableOverviewData) {
                state.editableOverviewData[action.payload.field] = action.payload.value as never;
            }
        },
        setIsEditingOverview(state, action: PayloadAction<boolean>) {
            state.isEditingOverview = action.payload;
        },
        resetOverview(state, action: PayloadAction<DoctorOverviewData>) {
            state.editableOverviewData = action.payload;
            state.isEditingOverview = false;
        },

        // Schedule
        setLocalSchedules(state, action: PayloadAction<Schedule[]>) {
            state.localSchedules = action.payload;
        },
        addSchedule(state, action: PayloadAction<Schedule>) {
            state.localSchedules.push(action.payload);
        },
        updateScheduleField(
            state,
            action: PayloadAction<{
                day: number;
                index: number;
                field: "startTime" | "endTime";
                value: string;
            }>
        ) {
            const { day, index, field, value } = action.payload;
            let count = -1;
            const copy = [...state.localSchedules];
            for (let i = 0; i < copy.length; i++) {
                if (copy[i].dayOfWeek === day) {
                    count++;
                    if (count === index) {
                        copy[i] = { ...copy[i], [field]: value };
                        break;
                    }
                }
            }
            state.localSchedules = copy;
        },
        removeScheduleAt(state, action: PayloadAction<{ day: number; index: number }>) {
            const { day, index } = action.payload;
            let count = -1;
            const filtered = state.localSchedules.filter((item) => {
                if (item.dayOfWeek === day) {
                    count++;
                    if (count === index) {
                        if (item.scheduleId > 0) {
                            state.deletedScheduleIds.push(item.scheduleId);
                        }
                        return false;
                    }
                }
                return true;
            });
            state.localSchedules = filtered;
        },
        clearDeletedScheduleIds(state) {
            state.deletedScheduleIds = [];
        },
        setIsEditingSchedule(state, action: PayloadAction<boolean>) {
            state.isEditingSchedule = action.payload;
        },

        //certificate
        setCertifications(state, action: PayloadAction<Certification[]>) {
            state.certifications = action.payload;
        },
        addCertification(state, action: PayloadAction<Certification>) {
            state.certifications.push(action.payload);
        },
        removeCertification(state, action: PayloadAction<number>) {
            state.certifications = state.certifications.filter(
                (cert) => cert.certificationId !== action.payload
            );
        },
        setIsEditingCertifications(state, action: PayloadAction<boolean>) {
            state.isEditingCertifications = action.payload;
        },
        setSelectedCertFile(state, action: PayloadAction<File | null>) {
            state.selectedCertFile = action.payload;
        },
        setIsCreatingCertification(state, action: PayloadAction<boolean>) {
            state.isCreatingCertification = action.payload;
        },
        setPreviewCertification(state, action: PayloadAction<Certification | null>) {
            state.previewCertification = action.payload;
        },
    },
});

export const {
    setEditableOverviewData,
    updateOverviewField,
    setIsEditingOverview,
    resetOverview,

    setLocalSchedules,
    addSchedule,
    updateScheduleField,
    removeScheduleAt,
    clearDeletedScheduleIds,
    setIsEditingSchedule,

    setCertifications,
    addCertification,
    removeCertification,
    setIsEditingCertifications,
    setSelectedCertFile,
    setIsCreatingCertification,
    setPreviewCertification,
} = doctorSlice.actions;

export default doctorSlice.reducer;
