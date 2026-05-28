"use client"

import { useState, useMemo } from "react"
import { useGetAppointmentsQuery, useGetAppointmentCountsQuery } from "@/services/appointmentService"
import { useCreateConversationMutation } from "@/services/chatService"
import { AppointmentStatus } from "@/services/appointmentService"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { ServerCrash, Calendar } from "lucide-react"

// Import các component con từ thư mục con
import { AppointmentCard } from "./components/AppointmentCard"
import { LoadingSkeleton } from "./components/LoadingSkeleton"
import { PaginationControls } from "./components/PaginationControls"

export function PatientAppointmentsView({ user }: { user: { sub: number } }) {
  const [activeTab, setActiveTab] = useState("all")
  const [page, setPage] = useState(1)
  const [createConversationMutation] = useCreateConversationMutation()
  const limit = 5;

  const createConversation = async (args: { userA: number; userB: number }) => {
    const result = await createConversationMutation(args).unwrap()
    return { data: { conversationId: result.conversationId } }
  }

  const apiStatus = useMemo(() => (activeTab === "all" ? undefined : (activeTab.toUpperCase() as AppointmentStatus)), [activeTab])
  const { data: appointmentData, isLoading, isFetching, isError } = useGetAppointmentsQuery({ status: apiStatus, page, limit, userId: user.sub })
  const { data: counts, isLoading: isLoadingCounts } = useGetAppointmentCountsQuery({ userId: user.sub })

  const handleTabChange = (tabValue: string) => { setPage(1); setActiveTab(tabValue); }

  const renderContent = () => {
    if (isLoading || isFetching) return <LoadingSkeleton />
    if (isError) return (<div className="text-center py-16"><ServerCrash className="w-16 h-16 mx-auto mb-4 text-red-500" /><h3 className="text-xl font-semibold">Lỗi tải dữ liệu</h3><p className="text-gray-600">Đã có lỗi xảy ra, vui lòng thử lại sau.</p></div>);
    if (!appointmentData?.data || appointmentData.data.length === 0) return (<div className="text-center py-16"><Calendar className="w-16 h-16 mx-auto mb-4 text-blue-500" /><h3 className="text-xl font-semibold">Chưa có lịch hẹn</h3><p className="text-gray-600 mb-4">Bạn chưa có lịch hẹn nào trong mục này.</p><Button>Đặt lịch ngay</Button></div>);
    
    return (
      <>
        <div className="space-y-6">
          {appointmentData.data.map((appointment) => (
            <AppointmentCard
              key={appointment.appointmentId}
              appointment={appointment}
              createConversation={createConversation}
              userRole="USER"
            />
          ))}
        </div>
        <PaginationControls meta={appointmentData.meta} setPage={setPage} />
      </>
    )
  }
  
  const getCount = (status: string) => isLoadingCounts ? "..." : (counts?.[status.toUpperCase() as keyof typeof counts] ?? 0)

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
      <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-5 mb-8 bg-white rounded-xl shadow-sm p-1 border">
        <TabsTrigger value="all">Tất cả ({getCount("ALL")})</TabsTrigger>
        <TabsTrigger value="scheduled">Đã đặt ({getCount("SCHEDULED")})</TabsTrigger>
        <TabsTrigger value="completed">Hoàn thành ({getCount("COMPLETED")})</TabsTrigger>
        <TabsTrigger value="cancelled">Đã hủy ({getCount("CANCELLED")})</TabsTrigger>
        <TabsTrigger value="pending">Chờ thanh toán ({getCount("PENDING")})</TabsTrigger>
      </TabsList>
      {renderContent()}
    </Tabs>
  )
}