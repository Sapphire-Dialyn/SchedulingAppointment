"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import {
    setEditableOverviewData,
    updateOverviewField,
    setIsEditingOverview,
    resetOverview,
} from "@/lib/slices/doctorSlice";

import {
    DoctorOverviewData,
    useUpdateDoctorOverViewMutation,
} from "@/services/doctorService";

import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Edit } from "lucide-react";
import { toast } from "sonner";

interface DoctorOverviewProps {
    overviewData: DoctorOverviewData;
    setOverviewData: React.Dispatch<React.SetStateAction<DoctorOverviewData | null>>;
}

export function DoctorOverview({ overviewData, setOverviewData }: DoctorOverviewProps) {
    const dispatch = useDispatch();
    const { editableOverviewData, isEditingOverview } = useSelector((state: RootState) => state.doctor);

    const [updateOverview, { isLoading }] = useUpdateDoctorOverViewMutation();

    useEffect(() => {
        dispatch(setEditableOverviewData(overviewData));
    }, [overviewData, dispatch]);

    const handleInputChange = (field: keyof DoctorOverviewData, value: string) => {
        dispatch(updateOverviewField({ field, value }));
    };

    const handleSave = async () => {
        if (!editableOverviewData) return;

        try {
            await updateOverview(editableOverviewData).unwrap();
            setOverviewData(editableOverviewData);
            dispatch(setIsEditingOverview(false));
            toast.success("Cập nhật thông tin bác sĩ thành công!");
        } catch (error) {
            console.error("Lỗi cập nhật:", error);
            toast.error("Cập nhật thất bại. Vui lòng thử lại!");
        }
    };

    const handleCancel = () => {
        dispatch(resetOverview(overviewData));
    };

    if (!editableOverviewData) return null;

    return (
        <div className="max-w-4xl mx-auto py-8">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Giới Thiệu</CardTitle>
                        <div>
                            {isEditingOverview ? (
                                <>
                                    <Button variant="default" onClick={handleSave} className="mr-2" disabled={isLoading}>
                                        <Edit className="h-4 w-4 mr-1" />
                                        Lưu
                                    </Button>
                                    <Button variant="ghost" onClick={handleCancel} disabled={isLoading}>
                                        Hủy
                                    </Button>
                                </>
                            ) : (
                                <Button variant="outline" onClick={() => dispatch(setIsEditingOverview(true))}>
                                    <Edit className="h-4 w-4 mr-1" />
                                    Chỉnh sửa
                                </Button>
                            )}
                        </div>
                    </div>
                </CardHeader>

                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <Label htmlFor="bio" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Giới thiệu
                            </Label>
                            <Input
                                id="bio"
                                value={editableOverviewData.bio}
                                onChange={(e) => handleInputChange("bio", e.target.value)}
                                disabled={!isEditingOverview}
                                placeholder="Nhập giới thiệu về bác sĩ"
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label htmlFor="yearsOfExperience" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Kinh nghiệm (năm)
                            </Label>
                            <Input
                                id="yearsOfExperience"
                                type="number"
                                value={editableOverviewData.yearsOfExperience}
                                onChange={(e) => handleInputChange("yearsOfExperience", e.target.value)}
                                disabled={!isEditingOverview}
                                placeholder="Nhập số năm kinh nghiệm"
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label htmlFor="education" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Học vấn
                            </Label>
                            <Input
                                id="education"
                                value={editableOverviewData.education}
                                onChange={(e) => handleInputChange("education", e.target.value)}
                                disabled={!isEditingOverview}
                                placeholder="Nhập trình độ học vấn"
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label htmlFor="clinic" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Phòng khám
                            </Label>
                            <Input
                                id="clinic"
                                value={editableOverviewData.clinic}
                                onChange={(e) => handleInputChange("clinic", e.target.value)}
                                disabled={!isEditingOverview}
                                placeholder="Nhập tên phòng khám"
                                className="mt-1"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
