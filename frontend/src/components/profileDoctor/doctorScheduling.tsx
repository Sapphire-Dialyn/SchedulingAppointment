"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import {
    setLocalSchedules,
    addSchedule,
    removeScheduleAt,
    updateScheduleField,
    setIsEditingSchedule,
    clearDeletedScheduleIds,
} from "@/lib/slices/doctorSlice";

import {
    useUpdateScheduleMutation,
    useCreateScheduleMutation,
    useDeleteScheduleMutation,
} from "@/services/doctorScheduleService";

import { Schedule } from "@/services/doctorService";
import { Button } from "../ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { toast } from "sonner";

interface DoctorSchedulingProps {
    doctorId: number;
    schedules: Schedule[];
    setSchedules: React.Dispatch<React.SetStateAction<Schedule[]>>;
}

const DAYS_OF_WEEK = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

export function DoctorScheduling({ doctorId, schedules, setSchedules }: DoctorSchedulingProps) {
    const dispatch = useDispatch();
    const { localSchedules, deletedScheduleIds, isEditingSchedule } = useSelector(
        (state: RootState) => state.doctor
    );

    const [updateSchedule, { isLoading: isUpdating }] = useUpdateScheduleMutation();
    const [createSchedule, { isLoading: isCreating }] = useCreateScheduleMutation();
    const [deleteSchedule, { isLoading: isDeleting }] = useDeleteScheduleMutation();

    const isSaving = isUpdating || isCreating || isDeleting;

    useEffect(() => {
        dispatch(setLocalSchedules(schedules));
        dispatch(clearDeletedScheduleIds());
    }, [schedules, dispatch]);

    const dayMap = localSchedules.reduce((acc, s) => {
        if (!acc[s.dayOfWeek]) acc[s.dayOfWeek] = [];
        acc[s.dayOfWeek].push(s);
        return acc;
    }, {} as Record<number, Schedule[]>);

    const maxSlots = Math.max(...Object.values(dayMap).map((v) => v.length), 1);

    const handleAddSlot = (day: number) => {
        dispatch(
            addSchedule({
                scheduleId: 0,
                doctorId,
                dayOfWeek: day,
                startTime: "08:00",
                endTime: "09:00",
            })
        );
    };

    const handleRemoveSlot = (day: number, index: number) => {
        dispatch(removeScheduleAt({ day, index }));
    };

    const handleTimeChange = (day: number, index: number, field: "startTime" | "endTime", value: string) => {
        dispatch(updateScheduleField({ day, index, field, value }));
    };

    const handleSave = async () => {
        try {
            for (const id of deletedScheduleIds) {
                try {
                    await deleteSchedule(id).unwrap();
                } catch {
                    toast.error("Xóa lịch thất bại");
                }
            }

            for (const schedule of localSchedules) {
                try {
                    if (schedule.scheduleId && schedules.find((s) => s.scheduleId === schedule.scheduleId)) {
                        await updateSchedule(schedule).unwrap();
                    } else {
                        const { scheduleId: _, ...newSchedule } = schedule;
                        await createSchedule(newSchedule).unwrap();
                    }
                } catch {
                    toast.error(`Lỗi cập nhật lịch cho ${DAYS_OF_WEEK[schedule.dayOfWeek]}`);
                }
            }

            setSchedules(localSchedules);
            dispatch(clearDeletedScheduleIds());
            dispatch(setIsEditingSchedule(false));
            toast.success("Cập nhật lịch làm việc thành công!");
        } catch {
            toast.error("Có lỗi xảy ra khi lưu lịch");
        }
    };

    const handleCancel = () => {
        dispatch(setLocalSchedules(schedules));
        dispatch(clearDeletedScheduleIds());
        dispatch(setIsEditingSchedule(false));
    };

    return (
        <Card>
            <CardHeader className="flex justify-between items-center">
                <CardTitle>Lịch làm việc</CardTitle>
                {isEditingSchedule ? (
                    <div>
                        <Button onClick={handleSave} className="mr-2" disabled={isSaving}>
                            {isSaving ? "Đang lưu..." : "Lưu"}
                        </Button>
                        <Button variant="ghost" onClick={handleCancel}>
                            Hủy
                        </Button>
                    </div>
                ) : (
                    <Button variant="outline" onClick={() => dispatch(setIsEditingSchedule(true))}>
                        Chỉnh sửa
                    </Button>
                )}
            </CardHeader>

            <CardContent className="py-4">
                <table className="w-full border-collapse border text-center">
                    <thead>
                        <tr className="bg-gray-100 dark:bg-gray-800">
                            {DAYS_OF_WEEK.map((day, i) => (
                                <th key={i} className="border px-3 py-2">
                                    {day}
                                    {isEditingSchedule && (
                                        <button
                                            onClick={() => handleAddSlot(i)}
                                            className="ml-2 text-sm text-blue-600 hover:underline"
                                        >
                                            +
                                        </button>
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {Array.from({ length: maxSlots }).map((_, rowIndex) => (
                            <tr key={rowIndex}>
                                {DAYS_OF_WEEK.map((_, day) => {
                                    const slot = dayMap[day]?.[rowIndex];
                                    return (
                                        <td key={day} className="border px-3 py-2 text-sm">
                                            {slot ? (
                                                isEditingSchedule ? (
                                                    <div className="flex items-center justify-center space-x-1">
                                                        <input
                                                            type="time"
                                                            value={slot.startTime}
                                                            onChange={(e) =>
                                                                handleTimeChange(day, rowIndex, "startTime", e.target.value)
                                                            }
                                                            className="w-20 border rounded px-1 py-0.5"
                                                        />
                                                        <span>-</span>
                                                        <input
                                                            type="time"
                                                            value={slot.endTime}
                                                            onChange={(e) =>
                                                                handleTimeChange(day, rowIndex, "endTime", e.target.value)
                                                            }
                                                            className="w-20 border rounded px-1 py-0.5"
                                                        />
                                                        <button
                                                            onClick={() => handleRemoveSlot(day, rowIndex)}
                                                            className="text-red-500 hover:text-red-700"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                ) : (
                                                    `${slot.startTime} - ${slot.endTime}`
                                                )
                                            ) : (
                                                "-"
                                            )}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </CardContent>
        </Card>
    );
}
