"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useCreateCertificationMutation, useDeleteCertificationMutation } from "@/services/doctorCertificationService";
import { RootState } from "@/lib/store";
import {
    addCertification,
    removeCertification,
    setCertifications,
    setIsEditingCertifications,
    setIsCreatingCertification,
    setPreviewCertification,
} from "@/lib/slices/doctorSlice";

import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Certification } from "@/services/doctorService";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface DoctorCertificationsProps {
    certifications: Certification[];
    setCertifications?: React.Dispatch<React.SetStateAction<Certification[]>>;
    doctorId: number;
}

export function DoctorCertifications({
    certifications,
    setCertifications: setExternalCertifications,
    doctorId,
}: DoctorCertificationsProps) {
    const dispatch = useDispatch();
    const [createCertification] = useCreateCertificationMutation();
    const [deleteCertification] = useDeleteCertificationMutation();

    const {
        certifications: localCertifications,
        isEditingCertifications,
        isCreatingCertification,
        previewCertification,
    } = useSelector((state: RootState) => state.doctor);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    // Init redux state from props
    useEffect(() => {
        dispatch(setCertifications(certifications));
    }, [certifications, dispatch]);

    const handleDelete = async (id: number) => {
        try {
            await deleteCertification(id).unwrap();
            dispatch(removeCertification(id));
            toast.success("Xóa chứng chỉ thành công");
        } catch {
            toast.error("Xóa chứng chỉ thất bại!");
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];
        const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
        if (!allowedTypes.includes(file.type)) {
            toast.error("Chỉ hỗ trợ file PDF, JPG, PNG");
            return;
        }
        setSelectedFile(file);
    };

    const handleAdd = async () => {
        if (!selectedFile) return;

        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("doctorId", doctorId.toString());

        try {
            dispatch(setIsCreatingCertification(true));
            const newCert = await createCertification(formData).unwrap();
            dispatch(addCertification(newCert));
            setSelectedFile(null);
            toast.success("Thêm chứng chỉ thành công");
        } catch (error: unknown) {
            console.error("❌ Lỗi khi thêm chứng chỉ:", error);
            const errorMessage = (error && typeof error === 'object' && 'data' in error && error.data && typeof error.data === 'object' && 'message' in error.data)
                ? String(error.data.message)
                : (error instanceof Error ? error.message : "Đã có lỗi xảy ra");
            toast.error(`Thêm chứng chỉ thất bại: ${errorMessage}`);
        } finally {
            dispatch(setIsCreatingCertification(false));
        }
    };

    const handleSave = () => {
        if (setExternalCertifications) {
            setExternalCertifications(localCertifications);
        }
        dispatch(setIsEditingCertifications(false));
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-white">
                    Chứng chỉ bác sĩ
                </h2>
                {!isEditingCertifications ? (
                    <Button onClick={() => dispatch(setIsEditingCertifications(true))}>Chỉnh sửa</Button>
                ) : (
                    <Button onClick={handleSave}>Lưu</Button>
                )}
            </div>

            <Card className="shadow-xl rounded-xl border border-gray-200 dark:border-gray-700">
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 py-8 px-10">
                    {localCertifications.map((cert) => (
                        <div
                            key={cert.certificationId}
                            className="relative border rounded-lg overflow-hidden cursor-pointer hover:shadow-xl hover:scale-105 transition-transform duration-300"
                            title={cert.fileUrl}
                            onClick={() =>
                                !isEditingCertifications && dispatch(setPreviewCertification(cert))
                            }
                        >
                            {/\.(jpe?g|png)$/i.test(cert.fileUrl) ? (
                                <img
                                    src={cert.fileUrl}
                                    alt="cert"
                                    className="w-full h-full object-cover rounded-lg"
                                />
                            ) : (
                                <iframe
                                    src={cert.fileUrl + "#toolbar=0&view=FitH"}
                                    title="PDF Preview"
                                    className="w-full h-full object-cover rounded-lg"
                                ></iframe>
                            )}
                            {isEditingCertifications && (
                                <button
                                    onClick={() => handleDelete(cert.certificationId)}
                                    className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-lg hover:bg-red-700"
                                    title="Xóa chứng chỉ"
                                >
                                    &times;
                                </button>
                            )}
                        </div>
                    ))}

                    {isEditingCertifications && (
                        <div className="flex flex-col gap-3 items-start justify-center border border-dashed border-gray-400 rounded-lg p-6 w-full">
                            <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleFileChange}
                                className="w-full"
                            />
                            <Button
                                onClick={handleAdd}
                                disabled={!selectedFile || isCreatingCertification}
                                className="flex items-center gap-2"
                            >
                                {isCreatingCertification && <Loader2 className="animate-spin w-4 h-4" />}
                                {isCreatingCertification ? "Đang tải..." : "Thêm chứng chỉ"}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Modal preview chứng chỉ */}
            {previewCertification && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm">
                    <div className="relative max-w-2xl w-full p-4">
                        <button
                            className="absolute top-4 left-4 text-white bg-black bg-opacity-50 hover:bg-opacity-80 p-2 rounded-full z-50"
                            onClick={() => dispatch(setPreviewCertification(null))}
                            title="Quay lại"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>

                        <div className="bg-white dark:bg-gray-900 rounded-lg p-4 shadow-lg max-h-[90vh] overflow-auto">
                            {/\.(jpe?g|png)$/i.test(previewCertification.fileUrl) ? (
                                <img
                                    src={previewCertification.fileUrl}
                                    alt="cert zoom"
                                    className="w-full h-auto rounded"
                                />
                            ) : (
                                <iframe
                                    src={previewCertification.fileUrl}
                                    title="PDF Preview"
                                    width="100%"
                                    height="700px"
                                    className="rounded border"
                                ></iframe>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
