"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Calendar } from "@/components/ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import {
  MessageCircle,
  Clock,
  User,
  Stethoscope,
  MapPin,
  CreditCard,
  CalendarPlus,
  FileText,
  CheckCircle,
  AlertCircle,
  Smartphone,
  XCircle,
  Star,
} from "lucide-react"
import type { Appointment, AppointmentStatus } from "@/services/appointmentService"
import {
  AppointmentStatus as AppointmentStatusEnum,
  useUpdateAppointmentStatusMutation,
  useCancelAppointmentMutation,
} from "@/services/appointmentService"
import { useCreateFollowUpMutation, useGetFollowUpByAppointmentIdQuery } from "@/services/followUpService"

import { useCreateVnpayPaymentMutation } from '@/services/vnpayService'
import type { FollowUp } from "@/services/followUpService"
import { Payment } from '@/services/paymentService'
import type { Schedule } from "@/services/doctorService"
import { toast } from "sonner"
import axios from 'axios'

// Update the import to match your existing service
import { useUpdateDoctorRatingMutation } from "@/services/doctorService" // or wherever your existing mutation is

const getStatusBadge = (status: AppointmentStatus) => {
  switch (status) {
    case AppointmentStatusEnum.SCHEDULED:
      return <Badge className="bg-blue-500 hover:bg-blue-500 text-white">Đã đặt lịch</Badge>
    case AppointmentStatusEnum.COMPLETED:
      return <Badge className="bg-emerald-500 hover:bg-emerald-500 text-white">Đã hoàn thành</Badge>
    case AppointmentStatusEnum.CANCELLED:
      return <Badge className="bg-red-500 hover:bg-red-500 text-white">Đã hủy</Badge>
    case AppointmentStatusEnum.PENDING:
      return <Badge className="bg-amber-500 hover:bg-amber-500 text-white">Chưa thanh toán</Badge>
    default:
      return <Badge>Không xác định</Badge>
  }
}

const formatDateTime = (dateTime: string) => {
  const date = new Date(dateTime)
  return {
    date: date.toLocaleDateString("vi-VN"),
    time: date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
  }
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price)

const generateTimeRanges = (startTime: string, endTime: string, intervalMinutes: number): string[] => {
  const ranges: string[] = []
  if (!startTime || !endTime) return ranges

  const start = new Date(`1970-01-01T${startTime}:00`)
  const end = new Date(`1970-01-01T${endTime}:00`)
  let current = new Date(start)

  while (current < end) {
    const slotEnd = new Date(current.getTime() + intervalMinutes * 60000)
    if (slotEnd <= end) {
      ranges.push(`${current.toTimeString().substring(0, 5)} - ${slotEnd.toTimeString().substring(0, 5)}`)
    }
    current = slotEnd
  }

  return ranges
}

// Star Rating Component
interface StarRatingProps {
  rating: number
  onRatingChange: (rating: number) => void
  size?: "sm" | "md" | "lg"
  readonly?: boolean
}

function StarRating({ rating, onRatingChange, size = "md", readonly = false }: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState(0)

  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
  }

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          className={`${sizeClasses[size]} transition-colors ${readonly ? "cursor-default" : "cursor-pointer hover:scale-110"
            }`}
          onMouseEnter={() => !readonly && setHoverRating(star)}
          onMouseLeave={() => !readonly && setHoverRating(0)}
          onClick={() => !readonly && onRatingChange(star)}
        >
          <Star
            className={`${sizeClasses[size]} ${star <= (hoverRating || rating) ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"
              } transition-colors`}
          />
        </button>
      ))}
    </div>
  )
}

interface AppointmentCardProps {
  appointment: Appointment
  createConversation: (args: { userA: number; userB: number }) => Promise<{ data: { conversationId: string } }>
  userRole: "USER" | "DOCTOR"
}

export function AppointmentCard({ appointment, createConversation, userRole }: AppointmentCardProps) {
  const { date, time } = formatDateTime(appointment.scheduledTime)
  const [notification, setNotification] = useState<{ title: string; message: string } | null>(null)
  const [reason, setReason] = useState("")
  const [isFollowUpListOpen, setFollowUpListOpen] = useState(false)
  const [isFollowUpOpen, setFollowUpOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>()
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("")

  // Rating states
  const [isRatingOpen, setRatingOpen] = useState(false)
  const [rating, setRating] = useState(0)

  // Payment states
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>("")
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)

  const [updateAppointmentStatus, { isLoading: isUpdatingStatus }] = useUpdateAppointmentStatusMutation()
  const [createFollowUp, { isLoading: isCreatingFollowUp }] = useCreateFollowUpMutation()
  const [cancelAppointment, { isLoading: isCancelling }] = useCancelAppointmentMutation()
  const [createVnpayPayment] = useCreateVnpayPaymentMutation()
  const [updateDoctorRating, { isLoading: isSubmittingRating }] = useUpdateDoctorRatingMutation()

  const {
    data: followUpsData,
    isLoading: isFetchingFollowUps,
    isError: isFollowUpError,
  } = useGetFollowUpByAppointmentIdQuery(appointment.appointmentId, {
    skip: !isFollowUpListOpen,
  })

  // Check payment status
  const hasUnpaidPayment = useMemo(() => {
    if (!appointment.payments || appointment.payments.length === 0) return true

    // Check if there's any PAID payment
    const hasPaidPayment = appointment.payments.some((payment: Payment) => payment.paymentStatus === 'PAID')
    return !hasPaidPayment
  }, [appointment.payments])

  // Payment methods
  const paymentMethods = [
    {
      id: "momo",
      name: "Ví MoMo",
      icon: Smartphone,
      description: "Thanh toán qua ví điện tử MoMo",
    },
    {
      id: "vnpay",
      name: "VNPay",
      icon: CreditCard,
      description: "Thanh toán qua cổng thanh toán VNPay",
    },
  ]

  // Generate available time slots based on doctor's schedule
  const availableTimeSlots = useMemo(() => {
    if (!selectedDate) return []

    if (!appointment.doctor || !appointment.doctor.schedules || appointment.doctor.schedules.length === 0) {
      return []
    }

    const dayOfWeek = selectedDate.getDay()
    const schedulesForDay = appointment.doctor.schedules.filter(
      (schedule: Schedule) => schedule.dayOfWeek === dayOfWeek,
    )

    if (schedulesForDay.length === 0) return []

    const allSlots = schedulesForDay.flatMap((schedule: Schedule) =>
      generateTimeRanges(schedule.startTime, schedule.endTime, 60),
    )

    const bookedAppointments = (appointment.doctor.appointments || []).filter((app: Appointment) => {
      const appointmentDate = new Date(app.scheduledTime)
      return (
        appointmentDate.toDateString() === selectedDate.toDateString() &&
        (app.status === AppointmentStatusEnum.SCHEDULED || app.status === AppointmentStatusEnum.PENDING)
      )
    })

    const bookedCounts = new Map<string, number>()
    bookedAppointments.forEach((app) => {
      const appointmentTime = new Date(app.scheduledTime)
      const timeString = `${appointmentTime.getHours().toString().padStart(2, "0")}:${appointmentTime.getMinutes().toString().padStart(2, "0")}`
      bookedCounts.set(timeString, (bookedCounts.get(timeString) || 0) + 1)
    })

    const capacity = appointment.doctor.slotCapacity || 5
    const now = new Date()
    const isToday = selectedDate.toDateString() === now.toDateString()

    return [...new Set(allSlots)].sort().map((timeRange) => {
      const startTime = timeRange.split(" - ")[0]
      const currentBookings = bookedCounts.get(startTime) || 0
      const availableSlots = capacity - currentBookings
      const isFull = availableSlots <= 0

      let isPast = false
      if (isToday) {
        const [hours, minutes] = startTime.split(":").map(Number)
        const slotDateTime = new Date(selectedDate)
        slotDateTime.setHours(hours, minutes, 0, 0)
        isPast = slotDateTime < now
      }

      return {
        time: timeRange,
        availableSlots,
        totalSlots: capacity,
        isFull,
        isPast,
      }
    })
  }, [selectedDate, appointment.doctor])

  const showChatButton =
    appointment.status === AppointmentStatusEnum.SCHEDULED || appointment.status === AppointmentStatusEnum.COMPLETED

  const hasFollowUps = appointment.followUps && appointment.followUps.length > 0

  // Check if user can rate (completed appointment and user role)
  const canRate = userRole === "USER" && appointment.status === AppointmentStatusEnum.COMPLETED

  const handleChat = async () => {
    try {
      const res = await createConversation({
        userA: appointment.userId,
        userB: appointment.doctor.userId,
      })
      window.location.href = `/messages?conversationId=${res.data.conversationId}`
    } catch (err) {
      console.error("Lỗi tạo cuộc trò chuyện:", err)
      setNotification({ title: "Lỗi", message: "Không thể bắt đầu trò chuyện. Vui lòng thử lại." })
    }
  }

  const handleQuickPayment = async () => {
    if (!selectedPaymentMethod) {
      toast.error("Vui lòng chọn phương thức thanh toán")
      return
    }

    setIsProcessingPayment(true)

    try {
      const amount = appointment.service?.price || 0
      const appointmentId = appointment.appointmentId

      if (selectedPaymentMethod === "momo") {
        const orderId = `MOMO_${appointmentId}_${Date.now()}`
        const paymentRequest = {
          appointmentId: Number(appointmentId),
          amount,
          paymentMethod: 'MOMO',
          paymentStatus: 'PENDING',
          orderId,
          orderInfo: `Thanh toán lịch khám #${appointmentId}`,
        }

        const res = await axios.post('/api/payment/momo', paymentRequest)
        const { success, payUrl } = res.data?.data || {}

        if (success && payUrl) {
          window.location.href = payUrl
        } else {
          const errorMsg = res.data?.data?.message || res.data?.message || "Không nhận được đường dẫn thanh toán từ MoMo!"
          toast.error(errorMsg)
          setIsProcessingPayment(false)
        }
      } else if (selectedPaymentMethod === "vnpay") {
        const orderId = `VNP_${appointmentId}_${Date.now()}`
        const response = await createVnpayPayment({
          appointmentId: Number(appointmentId),
          amount,
          orderId,
          orderInfo: `Thanh toan lich kham #${appointmentId}`,
        }).unwrap()

        const responseData = response?.data || response
        if (responseData?.success && responseData?.paymentUrl) {
          window.location.href = responseData.paymentUrl
        } else {
          const errorMsg = responseData?.message || response?.message || "Không nhận được đường dẫn thanh toán từ VNPay!"
          toast.error(errorMsg)
          setIsProcessingPayment(false)
        }
      }
    } catch (err: unknown) {
      console.error('Payment error:', err)
      const errorMsg = (err && typeof err === 'object' && 'data' in err && err.data && typeof err.data === 'object' && 'message' in err.data)
        ? String(err.data.message)
        : (err instanceof Error ? err.message : "Có lỗi khi tạo thanh toán!")
      toast.error(errorMsg)
      setIsProcessingPayment(false)
    }
  }

  const handleCompleteAppointment = async () => {
    try {
      await updateAppointmentStatus({
        appointmentId: appointment.appointmentId,
        status: AppointmentStatusEnum.COMPLETED,
      }).unwrap()
      setNotification({
        title: "Thành công",
        message: `Đã cập nhật trạng thái lịch hẹn #${appointment.appointmentId} thành 'Đã hoàn thành'.`,
      })
    } catch (err) {
      console.error("Lỗi hoàn thành lịch hẹn:", err)
      setNotification({ title: "Lỗi", message: "Không thể cập nhật trạng thái. Vui lòng thử lại." })
    }
  }

  const handleCreateMedicalRecord = () =>
    setNotification({
      title: "Tính năng sắp ra mắt",
      message: "Tính năng tạo hoặc xem bệnh án cho lịch hẹn đang được phát triển.",
    })

  const handleReschedule = () => {
    window.location.href = `booking?service=doctor&doctorId=${appointment.doctor.doctorId}`
  }

  const handleSubmitFollowUp = async () => {
    if (!selectedDate || !selectedTimeSlot || !reason) {
      setNotification({ title: "Thiếu thông tin", message: "Vui lòng chọn ngày, giờ và điền lý do tái khám." })
      return
    }

    try {
      const [startTime] = selectedTimeSlot.split(" - ")
      const [hours, minutes] = startTime.split(":").map(Number)
      const appointmentDateTime = new Date(selectedDate)
      appointmentDateTime.setHours(hours, minutes, 0, 0)

      await createFollowUp({
        appointmentId: appointment.appointmentId,
        nextDate: appointmentDateTime.toISOString(),
        reason,
      }).unwrap()

      setFollowUpOpen(false)
      setNotification({ title: "Thành công", message: "Đã tạo lịch tái khám thành công." })
      setReason("")
      setSelectedDate(undefined)
      setSelectedTimeSlot("")
    } catch (err) {
      console.error("Lỗi tạo lịch tái khám:", err)
      setNotification({ title: "Lỗi", message: "Không thể tạo lịch tái khám. Vui lòng thử lại." })
    }
  }

  const handleCancelAppointment = () => {
    if (isCancelling) return

    cancelAppointment({ appointmentId: appointment.appointmentId })
      .unwrap()
      .then(() => {
        setNotification({
          title: "Thành công",
          message: `Đã hủy lịch hẹn thành công.`,
        })
      })
      .catch((err) => {
        console.error("Lỗi hủy lịch hẹn:", err)
        setNotification({ title: "Lỗi", message: "Không thể hủy lịch hẹn. Vui lòng thử lại." })
      })
  }

  // Handle rating submission
  const handleSubmitRating = async (rating: number) => {
    if (rating === 0) {
      setNotification({ title: "Thiếu thông tin", message: "Vui lòng chọn số sao đánh giá." })
      return
    }

    try {
      await updateDoctorRating({
        doctorId: appointment.doctor.doctorId,
        rating,
      }).unwrap()

      setRatingOpen(false)
      setNotification({
        title: "Thành công",
        message: "Cảm ơn bạn đã đánh giá! Đánh giá của bạn sẽ giúp cải thiện chất lượng dịch vụ.",
      })
      setRating(0)
    } catch (err) {
      console.error("Lỗi gửi đánh giá:", err)
      setNotification({ title: "Lỗi", message: "Không thể gửi đánh giá. Vui lòng thử lại." })
    }
  }

  const onToggleFollowUpList = (isOpen: boolean) => {
    if (isOpen && !followUpsData) {
      setFollowUpListOpen(true)
    }
  }

  const isDateAvailable = (date: Date) => {
    if (!appointment.doctor?.schedules || appointment.doctor.schedules.length === 0) {
      return true
    }

    const dayOfWeek = date.getDay()
    return appointment.doctor.schedules.some((schedule: Schedule) => schedule.dayOfWeek === dayOfWeek)
  }

  return (
    <>
      <Card className="mb-4 hover:shadow-lg transition-shadow duration-300">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <CardTitle className="text-lg font-semibold text-gray-800">
              Lịch khám #{appointment.appointmentId}
            </CardTitle>
            {getStatusBadge(appointment.status)}
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <span className="text-sm text-gray-600">Bệnh nhân:</span>
                <span className="font-medium">{appointment.user.fullName}</span>
              </div>
              <div className="flex items-center gap-2">
                <CalendarPlus className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <span className="text-sm text-gray-600">Ngày khám:</span>
                <span className="font-medium">{date}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <span className="text-sm text-gray-600">Thời gian:</span>
                <span className="font-medium">{time}</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <span className="text-sm text-gray-600">Bác sĩ:</span>
                <span className="font-medium">{appointment.doctor.user.fullName}</span>
              </div>
              {appointment.doctor.clinic && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-600">Phòng khám:</span>
                  <span className="font-medium">{appointment.doctor.clinic}</span>
                </div>
              )}
              {appointment.service?.price != null && (
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Chi phí:</span>
                  <span className="font-medium text-green-600">{formatPrice(appointment.service.price)}</span>
                </div>
              )}
            </div>
          </div>

          {appointment.note && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
              <span className="text-sm font-semibold text-gray-700">Ghi chú của bệnh nhân:</span>
              <p className="text-sm text-gray-600 mt-1">{appointment.note}</p>
            </div>
          )}

          <div className="flex flex-wrap items-start gap-2 pt-3 border-t mt-4">
            {hasFollowUps && (
              <Accordion
                type="single"
                collapsible
                className="w-full"
                onValueChange={(value) => onToggleFollowUpList(!!value)}
              >
                <AccordionItem value="follow-up-list" className="border border-blue-200 rounded-lg bg-blue-50/30">
                  <AccordionTrigger className="px-4 py-3 hover:no-underline">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <CalendarPlus className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="text-left">
                        <span className="font-semibold text-blue-800">Xem lịch tái khám</span>
                        <p className="text-sm text-blue-600">Danh sách các lịch tái khám đã được tạo</p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4">
                    {isFetchingFollowUps && (
                      <div className="flex items-center gap-2 p-4 bg-white rounded-lg">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span className="text-sm text-gray-600">Đang tải danh sách tái khám...</span>
                      </div>
                    )}
                    {isFollowUpError && (
                      <div className="flex items-center gap-2 p-4 bg-red-50 rounded-lg border border-red-200">
                        <AlertCircle className="w-4 h-4 text-red-500" />
                        <span className="text-sm text-red-600">Lỗi khi tải danh sách tái khám.</span>
                      </div>
                    )}
                    {followUpsData?.data && (
                      <div className="space-y-3">
                        {followUpsData.data.length > 0 ? (
                          followUpsData.data.map((followUp: FollowUp, idx: number) => {
                            const { date: nextFollowUpDate, time: nextFollowUpTime } = formatDateTime(followUp.nextDate)
                            return (
                              <div
                                key={followUp.followUpId ?? idx}
                                className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm"
                              >
                                <div className="flex items-start gap-3">
                                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                    <CalendarPlus className="w-5 h-5 text-green-600" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                      <span className="font-semibold text-gray-800">Ngày tái khám:</span>
                                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                        {nextFollowUpDate} - {nextFollowUpTime}
                                      </span>
                                    </div>
                                    <div className="space-y-1">
                                      <span className="text-sm font-medium text-gray-600">Lý do:</span>
                                      <p className="text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded-md">
                                        {followUp.reason}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )
                          })
                        ) : (
                          <div className="text-center p-6 bg-white rounded-lg border border-gray-200">
                            <CalendarPlus className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                            <p className="text-gray-500 font-medium">Không có lịch tái khám nào</p>
                            <p className="text-sm text-gray-400 mt-1">
                              Chưa có lịch tái khám được tạo cho cuộc hẹn này
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}

            {showChatButton && (
              <Button onClick={handleChat} className="bg-blue-600 text-white hover:bg-blue-700">
                <MessageCircle className="w-4 h-4 mr-2" />
                {userRole === "USER" ? "Chat với bác sĩ" : "Chat với bệnh nhân"}
              </Button>
            )}

            {userRole === "USER" && appointment.status === AppointmentStatusEnum.PENDING && hasUnpaidPayment && (
              <div className="flex items-center gap-2">
                <Button
                  className="bg-green-600 text-white hover:bg-green-700"
                  onClick={() => setIsPaymentDialogOpen(true)}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Thanh toán ngay
                </Button>

                <Button
                  variant="destructive"
                  onClick={() => {
                    handleCancelAppointment()
                  }}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Hủy lịch hẹn
                </Button>
              </div>
            )}

            {userRole === "DOCTOR" && appointment.status === AppointmentStatusEnum.SCHEDULED && (
              <Button
                onClick={handleCompleteAppointment}
                disabled={isUpdatingStatus}
                className="bg-emerald-600 text-white hover:bg-emerald-700"
              >
                {isUpdatingStatus ? "Đang xử lý..." : "Xác nhận hoàn thành"}
              </Button>
            )}

            {userRole === "DOCTOR" && appointment.status === AppointmentStatusEnum.COMPLETED && (
              <>
                <Button onClick={handleCreateMedicalRecord} variant="outline">
                  Tạo/Xem bệnh án
                </Button>
                <Button onClick={() => setFollowUpOpen(true)} className="bg-indigo-500 text-white hover:bg-indigo-600">
                  Tạo lịch tái khám
                </Button>
              </>
            )}

            {userRole === "USER" && appointment.status === AppointmentStatusEnum.COMPLETED && !hasFollowUps && (
              <Button onClick={handleReschedule} className="bg-teal-500 text-white hover:bg-teal-600">
                Đặt lịch tái khám
              </Button>
            )}

            {/* Rating Button - Only show for completed appointments and user role */}
            {canRate && (
              <Button onClick={() => setRatingOpen(true)} className="bg-yellow-500 text-white hover:bg-yellow-600">
                <Star className="w-4 h-4 mr-2" />
                Đánh giá bác sĩ
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Rating Dialog */}
      <Dialog open={isRatingOpen} onOpenChange={setRatingOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader className="text-center pb-4">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="w-8 h-8 text-yellow-600" />
            </div>
            <DialogTitle className="text-xl font-bold text-gray-800">Đánh giá bác sĩ</DialogTitle>
            <DialogDescription className="text-gray-600 mt-2">
              Chia sẻ trải nghiệm của bạn với bác sĩ{" "}
              <span className="font-semibold">{appointment.doctor.user.fullName}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Star Rating */}
            <div className="text-center space-y-3">
              <h3 className="text-lg font-semibold text-gray-800">Bạn đánh giá bao nhiêu sao?</h3>
              <div className="flex justify-center">
                <StarRating rating={rating} onRatingChange={setRating} size="lg" />
              </div>
              {rating > 0 && (
                <p className="text-sm text-gray-600">
                  {rating === 1 && "Rất không hài lòng"}
                  {rating === 2 && "Không hài lòng"}
                  {rating === 3 && "Bình thường"}
                  {rating === 4 && "Hài lòng"}
                  {rating === 5 && "Rất hài lòng"}
                </p>
              )}
            </div>

            {/* Preview */}
            {rating > 0 && (
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-800 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Xem trước đánh giá
                </h4>
                <div className="flex items-center gap-2">
                  <StarRating rating={rating} onRatingChange={() => { }} readonly size="sm" />
                  <span className="text-sm font-medium text-yellow-700">{rating}/5 sao</span>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="pt-6 border-t border-gray-200 gap-2">
            <Button variant="outline" onClick={() => setRatingOpen(false)} className="flex-1">
              Hủy bỏ
            </Button>
            <Button
              onClick={() => handleSubmitRating(rating)}
              disabled={isSubmittingRating || rating === 0}
              className="bg-yellow-500 text-white hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed flex-1"
            >
              {isSubmittingRating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang gửi...
                </>
              ) : (
                <>
                  <Star className="w-4 h-4 mr-2" />
                  Gửi đánh giá
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Follow-up Dialog - keeping existing code */}
      <Dialog open={isFollowUpOpen} onOpenChange={setFollowUpOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="text-center pb-4">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CalendarPlus className="w-8 h-8 text-indigo-600" />
            </div>
            <DialogTitle className="text-xl font-bold text-gray-800">Tạo lịch tái khám</DialogTitle>
            <DialogDescription className="text-gray-600 mt-2">
              Chọn ngày và giờ phù hợp cho lịch tái khám của bệnh nhân{" "}
              <span className="font-semibold">{appointment.user.fullName}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  1
                </span>
                Chọn ngày
              </h3>
              <div className="flex justify-center">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => {
                    const today = new Date()
                    today.setHours(0, 0, 0, 0)
                    return date < today
                  }}
                  className="rounded-md border"
                />
              </div>
              {selectedDate &&
                appointment.doctor?.schedules &&
                appointment.doctor.schedules.length > 0 &&
                !isDateAvailable(selectedDate) && (
                  <p className="text-sm text-red-600 text-center">
                    Bác sĩ không có lịch làm việc vào ngày này. Vui lòng chọn ngày khác.
                  </p>
                )}
              {(!appointment.doctor?.schedules || appointment.doctor.schedules.length === 0) && (
                <p className="text-sm text-amber-600 text-center">
                  Chưa có thông tin lịch làm việc của bác sĩ. Bạn có thể chọn bất kỳ ngày nào.
                </p>
              )}
            </div>

            {selectedDate && isDateAvailable(selectedDate) && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    2
                  </span>
                  Chọn giờ khám
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {availableTimeSlots.map((slot, idx) => (
                    <Button
                      key={slot.time ?? idx}
                      variant={selectedTimeSlot === slot.time ? "default" : "outline"}
                      disabled={slot.isFull || slot.isPast}
                      onClick={() => setSelectedTimeSlot(slot.time)}
                      className={`h-auto p-3 flex flex-col items-center justify-center ${selectedTimeSlot === slot.time
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : slot.isFull || slot.isPast
                            ? "opacity-50 cursor-not-allowed"
                            : "hover:bg-indigo-50 hover:border-indigo-300"
                        }`}
                    >
                      <span className="font-medium text-sm">{slot.time}</span>
                      <span className="text-xs mt-1">
                        {slot.isFull
                          ? "Hết chỗ"
                          : slot.isPast
                            ? "Đã qua"
                            : `Còn ${slot.availableSlots}/${slot.totalSlots}`}
                      </span>
                    </Button>
                  ))}
                </div>

                {availableTimeSlots.length === 0 && (
                  <div className="text-center p-6 bg-gray-50 rounded-lg">
                    <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">Không có khung giờ nào khả dụng</p>
                    <p className="text-sm text-gray-400 mt-1">Bác sĩ không có lịch làm việc vào ngày này</p>
                  </div>
                )}
              </div>
            )}

            {selectedDate && selectedTimeSlot && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    3
                  </span>
                  Lý do tái khám
                </h3>
                <Textarea
                  rows={4}
                  placeholder="Nhập lý do tái khám chi tiết (ví dụ: Kiểm tra kết quả điều trị, theo dõi tình trạng sức khỏe, xem xét kết quả xét nghiệm...)"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 resize-none"
                />
              </div>
            )}

            {selectedDate && selectedTimeSlot && reason && (
              <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                <h4 className="font-semibold text-indigo-800 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Xem trước lịch tái khám
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3">
                    <CalendarPlus className="w-4 h-4 text-indigo-600" />
                    <span className="font-medium">Ngày:</span>
                    <span className="bg-white px-2 py-1 rounded text-indigo-700 font-medium">
                      {selectedDate.toLocaleDateString("vi-VN")}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-indigo-600" />
                    <span className="font-medium">Giờ:</span>
                    <span className="bg-white px-2 py-1 rounded text-indigo-700 font-medium">{selectedTimeSlot}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <FileText className="w-4 h-4 text-indigo-600 mt-0.5" />
                    <span className="font-medium">Lý do:</span>
                    <span className="text-indigo-700 bg-white px-2 py-1 rounded flex-1">{reason}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="pt-6 border-t border-gray-200 gap-2">
            <Button variant="outline" onClick={() => setFollowUpOpen(false)} className="flex-1">
              Hủy bỏ
            </Button>
            <Button
              onClick={handleSubmitFollowUp}
              disabled={isCreatingFollowUp || !selectedDate || !selectedTimeSlot || !reason}
              className="bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex-1"
            >
              {isCreatingFollowUp ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang lưu...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Lưu lịch tái khám
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Chọn phương thức thanh toán</DialogTitle>
            <DialogDescription>
              Thanh toán cho lịch khám #{appointment.appointmentId}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-muted rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">Dịch vụ:</span>
                <span>{appointment.service?.name}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">Bác sĩ:</span>
                <span>{appointment.doctor?.user?.fullName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">Tổng tiền:</span>
                <span className="text-lg font-bold text-primary">
                  {formatPrice(appointment.service?.price || 0)}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium">Phương thức thanh toán</label>
              <Select value={selectedPaymentMethod} onValueChange={setSelectedPaymentMethod}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn phương thức thanh toán" />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((method) => (
                    <SelectItem key={method.id} value={method.id}>
                      <div className="flex items-center space-x-2">
                        <method.icon className="h-4 w-4" />
                        <span>{method.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedPaymentMethod && (
                <p className="text-sm text-muted-foreground">
                  {paymentMethods.find(m => m.id === selectedPaymentMethod)?.description}
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="flex gap-2 mt-6">
            <Button
              variant="outline"
              onClick={() => setIsPaymentDialogOpen(false)}
              disabled={isProcessingPayment}
            >
              Hủy
            </Button>
            <Button
              onClick={handleQuickPayment}
              disabled={!selectedPaymentMethod || isProcessingPayment}
            >
              {isProcessingPayment ? "Đang xử lý..." : "Thanh toán ngay"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Notification Dialog */}
      <Dialog open={!!notification} onOpenChange={() => setNotification(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center pb-4">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${notification?.title === "Thành công"
                  ? "bg-green-100"
                  : notification?.title === "Lỗi"
                    ? "bg-red-100"
                    : "bg-yellow-100"
                }`}
            >
              {notification?.title === "Thành công" ? (
                <CheckCircle className="w-8 h-8 text-green-600" />
              ) : notification?.title === "Lỗi" ? (
                <AlertCircle className="w-8 h-8 text-red-600" />
              ) : (
                <AlertCircle className="w-8 h-8 text-yellow-600" />
              )}
            </div>
            <DialogTitle className="text-xl font-bold text-gray-800">{notification?.title}</DialogTitle>
            <DialogDescription className="pt-2 text-gray-600">{notification?.message}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-6 border-t border-gray-200">
            <Button onClick={() => setNotification(null)} className="w-full bg-gray-600 text-white hover:bg-gray-700">
              Đã hiểu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default AppointmentCard