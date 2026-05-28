"use client"

import { useEffect } from "react"
import { toast } from "sonner"
import { useAppSelector } from "@/hooks/useRedux"
import { useLazyGetProfileQuery, useUpdateUserMutation } from "@/services/userService"
import {
  useCreateAppointmentMutation,
  type AppointmentRequest,
  AppointmentStatus,
  type BookingData,
} from "@/services/appointmentService"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, Clock, FileText, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"


interface UserFormData {
  fullName: string
  phone: string
  email: string
  dateOfBirth: string
  gender: string
  address: string
  nationalId?: string // Added
  ethnicity?: string 
  note: string
}

export interface BookingConfirmationProps {
  data: Partial<BookingData>
  onNext: (data: Partial<BookingData>) => void
  onBack: () => void
  canGoBack: boolean
}

const patientInfoSchema = z.object({
  fullName: z.string().min(5, { message: "Họ và tên phải có ít nhất 5 ký tự." }),
  phone: z.string().regex(/(84|0[3|5|7|8|9])+([0-9]{8})\b/, { message: "Số điện thoại không hợp lệ." }),
  email: z.string().email({ message: "Địa chỉ email không hợp lệ." }),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  address: z.string().optional(),
  nationalId: z.string().optional(), // Added
  ethnicity: z.string().optional(),  // Added
  note: z.string().optional(),
})

export function BookingConfirmation({ data, onNext, onBack, canGoBack }: BookingConfirmationProps) {
  const { accessToken } = useAppSelector((state) => state.user)
  const isAuthenticated = !!accessToken

  const router = useRouter()

  const [triggerGetProfile, { data: accountDetailResponse, isLoading: isLoadingAccount }] = useLazyGetProfileQuery()
  const [createAppointment, { isLoading: isCreatingAppointment }] = useCreateAppointmentMutation()
  const [updateUser] = useUpdateUserMutation()

  const form = useForm<UserFormData>({
    resolver: zodResolver(patientInfoSchema),
    defaultValues: {
      fullName: (data.patientInfo?.fullName as string) || "",
      phone: (data.patientInfo?.phone as string) || "",
      email: (data.patientInfo?.email as string) || "",
      dateOfBirth: (data.patientInfo?.dateOfBirth as string) || "",
      gender: (data.patientInfo?.gender as string) || "",
      address: (data.patientInfo?.address as string) || "",
      nationalId: (data.patientInfo?.nationalId as string) || "", // Added
      ethnicity: (data.patientInfo?.ethnicity as string) || "",   // Added
      note: (data.note as string) || "",
    },
    mode: "onChange",
  })

  useEffect(() => {
    if (isAuthenticated) {
      triggerGetProfile()
    }
  }, [isAuthenticated, triggerGetProfile])

  useEffect(() => {
    if (accountDetailResponse) {
      const { fullName, email, phone, gender, address, dateOfBirth, nationalId, ethnicity } = accountDetailResponse
      const currentValues = form.getValues()
      let formattedDateOfBirth = ""
      if (dateOfBirth) {
        try {
          formattedDateOfBirth = new Date(dateOfBirth).toISOString().split("T")[0]
        } catch {
          console.warn("Failed to parse dateOfBirth:", dateOfBirth)
        }
      }
      // ADDED: nationalId and ethnicity to form population logic
      const updatedValues = {
        fullName: currentValues.fullName || fullName || "",
        email: currentValues.email || email || "",
        phone: currentValues.phone || phone || "",
        gender: currentValues.gender || gender || "",
        address: currentValues.address || address || "",
        dateOfBirth: currentValues.dateOfBirth || formattedDateOfBirth || "",
        nationalId: currentValues.nationalId || nationalId || "", // Added
        ethnicity: currentValues.ethnicity || ethnicity || "",   // Added
        note: currentValues.note || "",
      }
      form.reset(updatedValues)
    }
  }, [accountDetailResponse, form])

  function isUserInfoChanged(values: UserFormData, accountDetail?: any) {
    if (!accountDetail) return false;
    // So sánh từng trường, có thể cần chuẩn hóa dateOfBirth về cùng format
    const fields: (keyof UserFormData)[] = [
      "fullName", "phone", "email", "dateOfBirth", "gender", "address", "nationalId", "ethnicity"
    ];
    return fields.some((key) => {
      const formValue = values[key] || "";
      let accountValue = accountDetail[key] || "";
      // Đặc biệt với dateOfBirth, chuẩn hóa về yyyy-mm-dd
      if (key === "dateOfBirth" && accountValue) {
        try {
          accountValue = new Date(accountValue).toISOString().split("T")[0];
        } catch {}
      }
      return formValue !== accountValue;
    });
  }

  async function onSubmit(values: UserFormData) {
    let shouldUpdateUser = false;
    if (isAuthenticated && accountDetailResponse?.userId) {
      shouldUpdateUser = isUserInfoChanged(values, accountDetailResponse);
      if (shouldUpdateUser) {
        try {
          // Attempting to update user info
          const userPayload = {
            userId: accountDetailResponse.userId.toString(),
            data: {
              fullName: values.fullName,
              phone: values.phone,
              email: values.email,
              dateOfBirth: values.dateOfBirth ? new Date(values.dateOfBirth).toISOString().split("T")[0] : "",
              gender: values.gender,
              address: values.address,
              nationalId: values.nationalId || "",
              ethnicity: values.ethnicity || "",
            },
          };
          await updateUser(userPayload).unwrap();
          toast.info("Thông tin cá nhân của bạn đã được cập nhật.", { duration: 2000 });
        } catch (updateError) {
          console.error("Failed to update user info, but proceeding with booking:", updateError);
          toast.warning("Không thể cập nhật thông tin cá nhân, nhưng vẫn tiếp tục đặt lịch.");
        }
      }
    }
    
    const serviceId = data.serviceId || data.serviceDetails?.serviceId
    const { doctorId, scheduledTime, serviceDetails } = data
    const userId = accountDetailResponse?.userId

    if (!userId || !doctorId || !serviceId || !scheduledTime) {
      toast.error("Thông tin đặt khám chưa đầy đủ. Vui lòng quay lại các bước trước.")
      return
    }

    const price = (serviceDetails as { price?: number })?.price || 0;

    const appointmentPayload: AppointmentRequest = {
      userId: Number(userId),
      doctorId: doctorId,
      serviceId: serviceId,
      scheduledTime: scheduledTime,
      note: values.note || "",
      status: price === 0 ? AppointmentStatus.SCHEDULED : AppointmentStatus.PENDING,
    }

    try {
      const newAppointment = await createAppointment(appointmentPayload).unwrap()
      const appointmentId = newAppointment?.data?.appointmentId

      if (!appointmentId || isNaN(Number(appointmentId))) {
        toast.error("Không thể tạo lịch hẹn. Vui lòng thử lại.")
        console.error("Invalid appointmentId from backend:", newAppointment)
        return
      }

      if (price === 0) {
        toast.success("Đặt lịch khám thành công! Chuyển tới trang lịch khám.")
        router.push("/appointments")
        return
      }

      toast.success("Đặt lịch khám thành công! Chuyển đến trang thanh toán.")

      onNext({
        patientInfo: values,
        appointmentDetail: newAppointment.data,
        appointmentId: Number(appointmentId),
        totalPrice: (serviceDetails as { price: number })?.price || 0,
      })
    } catch (err: unknown) {
      console.error("Failed to create appointment:", err)
      const errorMessage = (err && typeof err === 'object' && 'data' in err && err.data && typeof err.data === 'object' && 'message' in err.data)
        ? String(err.data.message)
        : "Đã xảy ra lỗi khi đặt lịch. Vui lòng thử lại."
      toast.error(errorMessage)
    }
  }

  const appointmentDate = data.scheduledTime ? new Date(data.scheduledTime) : null
  const isProcessing = isLoadingAccount || isCreatingAppointment

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Cột 1 & 2: Form thông tin bệnh nhân */}
      <div className="lg:col-span-2">
        <Card className="relative">
          <CardHeader>
            <CardTitle>Thông tin bệnh nhân</CardTitle>
          </CardHeader>
          <CardContent>
            {isProcessing && (
              <div className="absolute inset-0 bg-white/60 dark:bg-black/60 flex items-center justify-center rounded-lg z-10">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="ml-2 font-medium">Đang xử lý...</span>
              </div>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Họ và tên *</FormLabel>
                        <FormControl>
                          <Input placeholder="Nhập họ và tên" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Số điện thoại *</FormLabel>
                        <FormControl>
                          <Input placeholder="Nhập số điện thoại" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email *</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="Nhập email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* Fix: Cải thiện field dateOfBirth */}
                  <FormField
                    control={form.control}
                    name="dateOfBirth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ngày sinh</FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            {...field}
                            value={field.value || ""}
                            onChange={(e) => field.onChange(e.target.value)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Fix: Cải thiện field gender */}
                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Giới tính</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Chọn giới tính" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Male">Nam</SelectItem>
                            <SelectItem value="Female">Nữ</SelectItem>
                            <SelectItem value="Other">Khác</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Địa chỉ</FormLabel>
                        <FormControl>
                          <Input placeholder="Nhập địa chỉ" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="note"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Triệu chứng / Lý do khám</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Mô tả triệu chứng hoặc lý do khám bệnh..."
                          rows={4}
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      {/* Cột 3: Tóm tắt lịch khám */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Tóm tắt lịch khám</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3">
              <Avatar className="h-12 w-12">
                <AvatarImage
                  src={data.doctorDetail?.user?.avatar || "/placeholder.svg"}
                  alt={data.doctorDetail?.user?.fullName || "Doctor"}
                />
                <AvatarFallback>BS</AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-semibold">
                  {(data.doctorDetail?.user as { fullName?: string })?.fullName || "Chưa chọn bác sĩ"}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {(data.doctorDetail?.specialty as { name?: string })?.name || "Chưa chọn chuyên khoa"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(data.doctorDetail?.hospital as { name?: string })?.name || "Chưa chọn bệnh viện"}
                </p>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center text-sm">
                <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>{appointmentDate ? appointmentDate.toLocaleDateString("vi-VN") : "Chưa chọn ngày"}</span>
              </div>
              <div className="flex items-center text-sm">
                <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>
                  {appointmentDate
                    ? appointmentDate.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
                    : "Chưa chọn giờ"}
                </span>
              </div>
              <div className="flex items-center text-sm">
                <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>{(data.serviceDetails as { name?: string })?.name || "Chưa chọn dịch vụ"}</span>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Phí khám:</span>
                <span>{((data.serviceDetails as { price?: number })?.price || 0).toLocaleString("vi-VN")}đ</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Phí dịch vụ:</span>
                <span>0đ</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Tổng cộng:</span>
                <span className="text-primary">
                  {((data.serviceDetails as { price?: number })?.price || 0).toLocaleString("vi-VN")}đ
                </span>
              </div>
            </div>

            <Badge variant="secondary" className="w-full justify-center">
              Thời gian khám: {(data.serviceDetails as { duration?: string })?.duration || "N/A"}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Navigation */}
      <div className="lg:col-span-3 flex justify-between mt-6">
        <Button variant="outline" onClick={onBack} disabled={isProcessing || !canGoBack}>
          Quay lại
        </Button>
        <Button onClick={form.handleSubmit(onSubmit)} disabled={isProcessing} size="lg">
          {isCreatingAppointment ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Đang xử lý...
            </>
          ) : (
            "Xác nhận và đến trang Thanh toán"
          )}
        </Button>
      </div>
    </div>
  )
}
