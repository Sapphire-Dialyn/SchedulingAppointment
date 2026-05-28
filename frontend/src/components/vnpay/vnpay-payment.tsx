"use client"

// import { useState } from 'react'  // Not currently used
import { useCreateVnpayPaymentMutation } from '@/services/vnpayService'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { Loader2, CreditCard } from 'lucide-react'

interface VnpayPaymentProps {
  amount: number
  orderId: string
  orderInfo: string
  appointmentId: number
  onSuccess?: () => void
  onError?: (error: unknown) => void
}

// 🔧 Hàm tiện ích dùng lại
function extractErrorMessage(error: unknown): string {
  if (!error) return 'Không rõ lỗi.'
  if (typeof error === 'string') return error
  if (error instanceof Error) return error.message
  if (typeof error === 'object' && error !== null) {
    if ('message' in error && typeof error.message === 'string') return error.message
    if ('data' in error && typeof error.data === 'object' && error.data !== null && 'message' in error.data) {
      return String(error.data.message)
    }
    if ('error' in error) return String(error.error)
  }
  return JSON.stringify(error)
}

export function VnpayPayment({
  amount,
  orderId,
  orderInfo,
  appointmentId,
  onSuccess: _onSuccess,
  onError,
}: VnpayPaymentProps) {
  const [createPayment, { isLoading }] = useCreateVnpayPaymentMutation()

  const handlePayment = async () => {
    try {
      const response = await createPayment({ 
        amount, 
        orderId, 
        orderInfo, 
        appointmentId 
      }).unwrap()

      if (response.success && response.paymentUrl) {
        window.location.href = response.paymentUrl
      } else {
        const message = response.message || 'Không nhận được paymentUrl từ VNPay.'
        toast.error(message)
        console.error('Lỗi từ VNPay API:', response)
        onError?.(response)
      }
    } catch (error: unknown) {
      const message = extractErrorMessage(error)

      toast.error(message)
      console.error('Lỗi chi tiết:', error)
      onError?.(error)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Thanh toán với VNPay
        </CardTitle>
        <CardDescription>
          Thanh toán an toàn và bảo mật qua cổng thanh toán VNPay
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex justify-between">
            <span>Số tiền:</span>
            <span className="font-semibold">
              {new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
              }).format(amount)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Mã đơn hàng:</span>
            <span className="font-mono">{orderId}</span>
          </div>
          <div className="text-sm text-muted-foreground">
            <p>• Hỗ trợ thanh toán qua thẻ ATM, Internet Banking</p>
            <p>• Hỗ trợ thanh toán qua ví điện tử và QR Code</p>
            <p>• Bảo mật SSL 256-bit</p>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full" onClick={handlePayment} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Thanh toán với VNPay
        </Button>
      </CardFooter>
    </Card>
  )
} 