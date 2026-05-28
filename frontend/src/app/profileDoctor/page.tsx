"use client";

import { useEffect, useState } from "react";
import { DoctorInfo } from "@/components/profileDoctor/doctorInfo";
import { DoctorOverview } from "@/components/profileDoctor/doctorOverview";
import { DoctorScheduling } from "@/components/profileDoctor/doctorScheduling";
import { DoctorCertifications } from "@/components/profileDoctor/doctorCertifications";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Certification, DoctorOverviewData, Schedule, useGetDoctorByUserIdQuery } from "@/services/doctorService";
import { Doctor } from "@/services/doctorService";

export default function DoctorProfile() {

    const [userId, setUserId] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState("overview");
    const [isEditingInfo, setIsEditingInfo] = useState(false);
    const [doctorData, setDoctorData] = useState<Doctor | null>(null);
    const [Overview, setOverView] = useState<DoctorOverviewData | null>(null);
    const [schedulingData, setSchedulingData] = useState<Schedule[]>([]);
    const [certificationData, setCertifications] = useState<Certification[]>([]);

    useEffect(() => {
        const userIdStr = localStorage.getItem("userId");
        const id = userIdStr ? Number(userIdStr) : 0;
        setUserId(id);
    }, []);

    const {
        data: doctorDataDetail,
        isLoading,
        isError,
    } = useGetDoctorByUserIdQuery(userId!, { skip: userId === null });


    const onToggleEditInfo = () => setIsEditingInfo((prev) => !prev);

    useEffect(() => {
        if (doctorDataDetail?.data) {
            const fullData = doctorDataDetail.data;
            setDoctorData(fullData);

            // Doctor data loaded successfully

            setOverView({
                doctorId: fullData.doctorId,
                bio: fullData.bio ?? "",
                yearsOfExperience: fullData.yearsOfExperience ?? 0,
                education: fullData.education ?? "",
                clinic: fullData.clinic ?? "",
            });

            setSchedulingData(fullData.schedules ?? []);

            setCertifications(fullData.certifications ?? []);

        }
    }, [doctorDataDetail]);


    if (isLoading) {
        return <div className="min-h-screen flex justify-center items-center">Đang tải thông tin bác sĩ...</div>;
    }

    if (isError || !doctorData) {
        return <div className="min-h-screen flex justify-center items-center text-red-600">Không thể tải thông tin bác sĩ.</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <Header />
            <div className="p-4 max-w-7xl mx-auto">
                <DoctorInfo isEditing={isEditingInfo} doctor={doctorData} setDoctor={setDoctorData} onToggleEdit={onToggleEditInfo} canEdit={true} />

                <div className="mt-8">
                    <div className="flex gap-4 border-b mb-4">
                        {[
                            { key: "overview", label: "Tổng quan" },
                            { key: "scheduling", label: "Lịch làm việc" },
                            { key: "certifications", label: "Chứng chỉ" },
                        ].map(tab => (
                            <button
                                key={tab.key}
                                className={`py-2 px-4 ${activeTab === tab.key ? "font-bold border-b-2 border-blue-600" : "text-gray-600"}`}
                                onClick={() => setActiveTab(tab.key)}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {activeTab === "overview" && Overview && (<DoctorOverview overviewData={Overview} setOverviewData={setOverView} />)}
                    {activeTab === "scheduling" && <DoctorScheduling schedules={schedulingData} setSchedules={setSchedulingData} doctorId={doctorData.doctorId} />}
                    {activeTab === "certifications" && <DoctorCertifications certifications={certificationData} setCertifications={setCertifications} doctorId={doctorData.doctorId} />}
                </div>
            </div>
            <Footer />
        </div>
    );
}
