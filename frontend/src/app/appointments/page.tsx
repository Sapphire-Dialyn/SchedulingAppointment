"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PatientAppointmentsView } from "@/components/appointment/PatientAppointmentsView";
import { DoctorAppointmentsView } from "@/components/appointment/DoctorAppointmentsView";
import { useGetDoctorByUserIdQuery } from "@/services/doctorService";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default function AppointmentsPage() {
  const [user, setUser] = useState<{ sub: number; role: string } | null>(null);
  const router = useRouter();

  // Lấy user từ localStorage
  useEffect(() => {
    try {
      const accessToken = localStorage.getItem("accessToken");
      const userId = localStorage.getItem("userId");
      const userRole = localStorage.getItem("userRole");

      if (!accessToken || !userId || !userRole) {
        router.replace("/auth/login?callbackUrl=/appointments");
        return;
      }

      setUser({
        sub: Number(userId),
        role: userRole,
      });
    } catch (err) {
      console.error("Error getting user:", err);
      router.replace("/auth/login?callbackUrl=/appointments");
    }
  }, [router]);

  // Gọi API lấy doctor info nếu role là DOCTOR
  const { data: doctorData, isLoading: isLoadingDoctor, isUninitialized, refetch } = useGetDoctorByUserIdQuery(
    user?.sub || 0,
    { skip: !user || user.role !== "DOCTOR" }
  );

  useEffect(() => {
    if (!isUninitialized && user?.sub) {
      refetch();
    }
  }, [user?.sub, refetch, isUninitialized]);

  if (!user) {
    return <p className="text-center mt-10 text-gray-500">Đang tải thông tin người dùng...</p>;
  }

  if (user.role === "DOCTOR" && isLoadingDoctor) {
    return <p className="text-center mt-10 text-gray-500">Đang tải thông tin bác sĩ...</p>;
  }

  const pageTitle = user.role === "DOCTOR" ? "Quản lý Lịch hẹn Bệnh nhân" : "Quản lý Lịch khám của bạn";
  const pageDescription =
    user.role === "DOCTOR"
      ? "Xem và quản lý các lịch hẹn từ bệnh nhân"
      : "Theo dõi tất cả lịch hẹn khám bệnh của bạn";

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-3 tracking-tight">{pageTitle}</h1>
          <p className="text-gray-600 text-lg font-medium">{pageDescription}</p>
        </div>

        {user.role === "DOCTOR" && doctorData ? (
          <DoctorAppointmentsView user={{ doctorId: doctorData.data.doctorId }} />
        ) : (
          <PatientAppointmentsView user={{ sub: user.sub }} />
        )}
      </main>
      <Footer />
    </>
  );
}
