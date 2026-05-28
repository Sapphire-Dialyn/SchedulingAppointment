"use client";

import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Button } from "../../components/ui/button";
import { Edit } from "lucide-react";
import { useUpdateUserMutation } from "@/services/userService";
import { UserUpdate } from "@/services/doctorService";

interface DoctorInfoProps {
    isEditing: boolean;
    doctor: any;
    setDoctor: React.Dispatch<React.SetStateAction<any>>;
    onToggleEdit: () => void;
    canEdit: boolean; // thêm prop này
}

export function DoctorInfo({ isEditing, doctor, setDoctor, onToggleEdit, canEdit }: DoctorInfoProps) {

    const [UpdateInforDoctor] = useUpdateUserMutation();

    const handleChange = (field: string, value: string) => {
        setDoctor((prev: any) => ({
            ...prev,
            user: {
                ...prev.user,
                [field]: value,
            },
        }));
    };

    const handleSave = async () => {
        try {
            const formatData: UserUpdate = {
                fullName: doctor.user.fullName,
                phone: doctor.user.phone,
                email: doctor.user.email,
                dateOfBirth: new Date(doctor.user.dateOfBirth).toISOString(),
                gender: doctor.user.gender,
                address: doctor.user.address,
                nationalId: doctor.user.nationalId,
                ethnicity: doctor.user.ethnicity,
            };

            await UpdateInforDoctor({
                userId: doctor.user.userId,
                data: formatData,
            }).unwrap();

            onToggleEdit();
        }
        catch (error) {
            // Failed to update doctor
        }
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Thông tin bác sĩ</h2>
                {canEdit && (
                  <Button
                      variant={isEditing ? "default" : "outline"}
                      onClick={isEditing ? handleSave : onToggleEdit}
                  >
                      <Edit className="h-4 w-4 mr-2" />
                      {isEditing ? "Lưu" : "Chỉnh sửa"}
                  </Button>
                )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div>
                        <Label htmlFor="fullName">Họ tên</Label>
                        <Input
                            id="fullName"
                            value={doctor.user.fullName}
                            onChange={(e) => handleChange("fullName", e.target.value)}
                            disabled={!isEditing || !canEdit}
                            placeholder="Trống (bạn hãy điền)"
                        />
                    </div>
                    <div>
                        <Label htmlFor="phone">Số điện thoại</Label>
                        <Input
                            id="phone"
                            value={doctor.user.phone}
                            onChange={(e) => handleChange("phone", e.target.value)}
                            disabled={!isEditing || !canEdit}
                            placeholder="Trống (bạn hãy điền thông tin)"
                        />
                    </div>
                    <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={doctor.user.email}
                            onChange={(e) => handleChange("email", e.target.value)}
                            disabled={!isEditing || !canEdit}
                            placeholder="Trống (hãy điền email)"
                        />
                    </div>
                    <div>
                        <Label htmlFor="address">Địa chỉ</Label>
                        <Input
                            id="address"
                            value={doctor.user.address}
                            onChange={(e) => handleChange("address", e.target.value)}
                            disabled={!isEditing || !canEdit}
                            placeholder="Trống (hãy điền vào chính xác địa chỉ, khu phố, phường, quận, thành phố)"
                        />
                    </div>
                </div>
                <div className="space-y-6">
                    <div>
                        <Label htmlFor="birthDate">Ngày sinh</Label>
                        <Input
                            id="birthDate"
                            type="date"
                            value={
                                doctor.user.dateOfBirth
                                    ? new Date(doctor.user.dateOfBirth).toISOString().split("T")[0]
                                    : ""
                            }
                            onChange={(e) => handleChange("dateOfBirth", e.target.value)}
                            disabled={!isEditing || !canEdit}
                        />
                    </div>
                    <div>
                        <Label>Giới tính</Label>
                        <div className="mt-2 flex gap-4">
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="gender"
                                    value="Male"
                                    checked={doctor.user.gender === "Male"}
                                    onChange={(e) => handleChange("gender", e.target.value)}
                                    disabled={!isEditing || !canEdit}
                                    className="mr-2"
                                />
                                Nam
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="gender"
                                    value="Female"
                                    checked={doctor.user.gender === "Female"}
                                    onChange={(e) => handleChange("gender", e.target.value)}
                                    disabled={!isEditing || !canEdit}
                                    className="mr-2"
                                />
                                Nữ
                            </label>
                        </div>
                    </div>
                    <div>
                        <Label htmlFor="emergencyContact">Căn cước công dân</Label>
                        <Input
                            id="emergencyContact"
                            value={doctor.user.nationalId}
                            onChange={(e) => handleChange("nationalId", e.target.value)}
                            disabled={!isEditing || !canEdit}
                            placeholder="Trống"
                        />
                    </div>
                    <div>
                        <Label htmlFor="ethnicity">Dân tộc</Label>
                        <select
                            disabled={!isEditing || !canEdit}
                            value={doctor.user.ethnicity}
                            onChange={(e) => handleChange("ethnicity", e.target.value)}
                            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 dark:bg-gray-800 dark:text-white"
                        >
                            <option value="">Chọn dân tộc</option>
                            <option value="Tay">Tày</option>
                            <option value="Kinh">Kinh</option>
                            <option value="Thai">Thái</option>
                            <option value="Muong">Mường</option>
                            <option value="khmer">Khmer</option>
                            <option value="other">Khác</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    );
}
