"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import { RadioGroup, RadioGroupItem } from "../ui/radio-group"
import { Label } from "../ui/label"
import { Separator } from "../ui/separator"
import { Badge } from "../ui/badge"
import { CreditCard, Smartphone, Building, QrCode, CheckCircle } from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"

import { useCreateVnpayPaymentMutation } from '@/services/vnpayService';
import axios from 'axios';
import { BookingData } from "@/services/appointmentService"
import { toastManager } from "@/lib/toast-manager"

interface PaymentStepProps {
  data: BookingData;
  onNext: (data: Partial<BookingData>) => void;
  onBack: () => void;
  canGoBack: boolean;
}

export function PaymentStep({ data, onBack, canGoBack }: PaymentStepProps) {
  const [paymentMethod, setPaymentMethod] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [createVnpayPayment] = useCreateVnpayPaymentMutation();


  useEffect(() => {
    if (data?.paymentMethod && !paymentMethods.find(m => m.id === data.paymentMethod)?.disabled) {
      setPaymentMethod(data.paymentMethod)
    } else {
      // Auto-select VNPay as the only available option
      setPaymentMethod("vnpay")
    }
  }, [data?.paymentMethod])

  const paymentMethods = [
    {
      id: "momo",
      name: "Thanh toán qua ví điện tử MoMo",
      icon: Smartphone,
      description: "Thanh toán qua ví điện tử MoMo",
      disabled: true,
      comingSoon: true,
    },
    {
      id: "vnpay",
      name: "Thanh toán qua cổng thanh toán VNPay",
      icon: CreditCard,
      description: "Thanh toán qua cổng thanh toán VNPay",
      disabled: false,
      comingSoon: false,
    },
    {
      id: "zalopay",
      name: "Thanh toán qua ví điện tử ZaloPay",
      icon: Smartphone,
      description: "Thanh toán qua ví điện tử ZaloPay",
      disabled: true,
      comingSoon: true,
    },
    {
      id: "banking",
      name: "Chuyển khoản qua Internet Banking",
      icon: Building,
      description: "Chuyển khoản qua Internet Banking",
      disabled: true,
      comingSoon: true,
    },
    {
      id: "card",
      name: "Thanh toán bằng thẻ Visa, Mastercard",
      icon: CreditCard,
      description: "Thanh toán bằng thẻ Visa, Mastercard",
      disabled: true,
      comingSoon: true,
    },
  ]

  const handlePayment = async () => {
    if (!paymentMethod) {
      toastManager.error("Vui lòng chọn phương thức thanh toán")
      return
    }

    // Check if selected payment method is disabled
    const selectedMethod = paymentMethods.find(m => m.id === paymentMethod)
    if (selectedMethod?.disabled) {
      toastManager.error("Phương thức thanh toán này đang được phát triển. Vui lòng chọn VNPay!")
      return
    }

    setIsProcessing(true)
    
    // MoMo Payment Logic (Currently disabled - under development)
    if (paymentMethod === "momo") {
      toastManager.error("Phương thức MoMo đang được phát triển. Vui lòng chọn VNPay!")
      setIsProcessing(false);
      return;
    }

    // VNPay Payment Logic
    if (paymentMethod === "vnpay") {
      const appointmentId =data?.appointmentId;
      
      if (!appointmentId) {
        toast.error("Không tìm thấy mã lịch hẹn để thanh toán! Vui lòng thử lại hoặc liên hệ hỗ trợ.")
        setIsProcessing(false);
        return;
      }

      try {
        const amount = data?.totalPrice ?? 0;

        if (amount <= 0) {
          toast.error("Số tiền thanh toán không hợp lệ!");
          setIsProcessing(false);
          return;
        }

        const appointmentIdNum = Number(appointmentId);
        const orderId = `VNP_${appointmentIdNum}_${Date.now()}`;

        const response = await createVnpayPayment({
          appointmentId: appointmentIdNum,
          amount,
          orderId,
          orderInfo: `Thanh toan lich kham #${appointmentIdNum}`, // Không dấu để tránh encoding issues
        }).unwrap();

        // Backend trả về response với TransformInterceptor: { message, code, data: { success, paymentUrl, ... } }
        const responseData = response?.data || response; // Handle both wrapped and unwrapped response
        if (responseData?.success && responseData?.paymentUrl) {
          window.location.href = responseData.paymentUrl;
        } else {
          const errorMsg = responseData?.message || response?.message || "Không nhận được đường dẫn thanh toán từ VNPay!";
          toast.error(errorMsg);
          setIsProcessing(false);
        }
      } catch (err: unknown) {
        const errorMsg = (err && typeof err === 'object' && 'data' in err && err.data && typeof err.data === 'object' && 'message' in err.data)
          ? String(err.data.message)
          : (err instanceof Error ? err.message : "Có lỗi khi tạo thanh toán VNPay!");
        toast.error(errorMsg);
        setIsProcessing(false);
      }
      return;
    }

    // Other payment methods are currently under development
    toastManager.error("Phương thức thanh toán này đang được phát triển. Vui lòng chọn VNPay!")
    setIsProcessing(false)
  }

  if (isCompleted) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Đặt lịch thành công!</h2>
          <p className="text-muted-foreground mb-6">
            Cảm ơn bạn đã sử dụng dịch vụ. Thông tin lịch khám đã được gửi qua email và SMS.
          </p>
          <div className="space-y-2 mb-6">
            <p>
              <strong>Mã đặt lịch:</strong> HS{Date.now().toString().slice(-6)}
            </p>
            <p>
              <strong>Ngày khám:</strong> {data.date && data.scheduledTime ? new Date(data.scheduledTime).toLocaleDateString("vi-VN") : 'N/A'}
            </p>
            <p>
              <strong>Giờ khám:</strong> {data.scheduledTime ? new Date(data.scheduledTime).toLocaleTimeString("vi-VN", { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={() => (window.location.href = "/profile")}>Xem lịch khám</Button>
            <Button variant="outline" onClick={() => (window.location.href = "/")}>
              Về trang chủ
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Payment Methods */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Chọn phương thức thanh toán</CardTitle>
            <p className="text-sm text-muted-foreground">
              Hiện tại chỉ hỗ trợ thanh toán qua VNPay. Các phương thức khác đang được phát triển.
            </p>
          </CardHeader>
          <CardContent>
            <RadioGroup 
              value={paymentMethod} 
              onValueChange={(value) => {
                const selectedMethod = paymentMethods.find(m => m.id === value)
                if (!selectedMethod?.disabled) {
                  setPaymentMethod(value)
                } else {
                  toastManager.error("Phương thức thanh toán này đang được phát triển. Vui lòng chọn VNPay!")
                }
              }}
            >
              <div className="space-y-4">
                {paymentMethods.map((method) => (
                  <div 
                    key={method.id} 
                    className={`flex items-center space-x-3 p-4 border rounded-lg ${
                      method.disabled 
                        ? 'opacity-60 cursor-not-allowed bg-muted/30' 
                        : 'hover:bg-muted/50 cursor-pointer'
                    }`}
                  >
                    <RadioGroupItem 
                      value={method.id} 
                      id={method.id} 
                      disabled={method.disabled}
                    />
                    <method.icon className={`h-6 w-6 ${method.disabled ? 'text-muted-foreground' : 'text-primary'}`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Label 
                          htmlFor={method.id} 
                          className={`font-medium ${method.disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                          {method.name}
                        </Label>
                        {method.comingSoon && (
                          <Badge variant="secondary" className="text-xs">
                            Đang phát triển
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{method.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </RadioGroup>

            {/* QR Code for selected payment method
            {paymentMethod && paymentMethod !== 'momo' && (
              <div className="mt-6 p-4 border rounded-lg bg-muted/20">
                <div className="text-center">
                  <QrCode className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h4 className="font-medium mb-2">Quét mã QR để thanh toán</h4>
                  <div className="w-48 h-48 mx-auto bg-white border rounded-lg flex items-center justify-center mb-4">
                    <Image
                      src="/placeholder.svg?height=180&width=180"
                      alt="QR Code"
                      width={180}
                      height={180}
                      className="rounded"
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Mở ứng dụng {paymentMethods.find((m) => m.id === paymentMethod)?.name} và quét mã QR
                  </p>
                </div>
              </div>
            )} */}
          </CardContent>
        </Card>
      </div>

      {/* Payment Summary */}
      <div>
        <Card>
          <CardHeader>
            <CardTitle>Thông tin thanh toán</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Phí khám bệnh:</span>
                <span>{(data?.serviceDetails?.price || data?.appointmentDetail?.service.price || 0).toLocaleString("vi-VN")}đ</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Phí dịch vụ:</span>
                <span>0đ</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Giảm giá:</span>
                <span className="text-green-600">-0đ</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-lg">
                <span>Tổng thanh toán:</span>
                <span className="text-primary">{(data?.totalPrice ?? 0).toLocaleString("vi-VN")}đ</span>

              </div>
            </div>

            <Badge variant="secondary" className="w-full justify-center">
              Thanh toán an toàn với SSL
            </Badge>

            <div className="text-xs text-muted-foreground space-y-1">
              <p>• Phí khám sẽ được hoàn lại 100% nếu hủy trước 24h</p>
              <p>• Bạn sẽ nhận được xác nhận qua email và SMS</p>
              <p>• Hỗ trợ 24/7: 1900-xxxx</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Navigation */}
      <div className="lg:col-span-3 flex justify-between">
        <Button variant="outline" onClick={onBack} disabled={!canGoBack || isProcessing}>
          Quay lại
        </Button>
        <Button onClick={handlePayment} disabled={!paymentMethod || isProcessing} size="lg">
          {isProcessing ? "Đang xử lý..." : "Thanh toán ngay"}
        </Button>
      </div>
    </div>
  )
}
