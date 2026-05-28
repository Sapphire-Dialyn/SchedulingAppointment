"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { PaymentStep } from "@/components/booking/payment-step"
import { useGetAppointmentsQuery } from "@/services/appointmentService"

interface Appointment {
  appointmentId: number;
  service?: {
    price: number;
  };
}

function PaymentStepContent() {
  const searchParams = useSearchParams()
  const appointmentId = searchParams.get("appointmentId")
  // Sử dụng useGetAppointmentsQuery để lấy danh sách, sau đó tìm appointment theo id
  const { data: appointments, isLoading, error } = useGetAppointmentsQuery({}, { skip: !appointmentId })
  const appointment = appointments?.data?.find((a: Appointment) => a.appointmentId === Number(appointmentId))

  if (!appointmentId) return <div>Thiếu mã lịch hẹn!</div>
  if (isLoading) return <div>Đang tải thông tin lịch hẹn...</div>
  if (error) return <div>Lỗi khi tải thông tin lịch hẹn.</div>
  if (!appointment) return <div>Không tìm thấy lịch hẹn!</div>

  return (
    <PaymentStep
      data={{
        appointmentId: Number(appointmentId),
        appointmentDetails: appointment,
        totalPrice: appointment?.service?.price ?? 0,
        service: 'doctor',
      }}
      onBack={() => window.history.back()}
      canGoBack={true}
      onNext={() => {}}
    />
  )
}

export default function PaymentStepPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <Suspense fallback={<div>Đang tải thông tin thanh toán...</div>}>
        <PaymentStepContent />
      </Suspense>
    </div>
  )
}
