"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { useEffect, useState, Suspense } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, XCircle, Clock, ArrowLeft, Home } from "lucide-react"
import { toast } from "sonner"

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [paymentStatus, setPaymentStatus] = useState<'loading' | 'success' | 'failed' | 'pending'>('loading')
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  // VNPay return parameters
  const vnp_ResponseCode = searchParams.get('vnp_ResponseCode')
  const vnp_TxnRef = searchParams.get('vnp_TxnRef')
  const vnp_Amount = searchParams.get('vnp_Amount')
  const vnp_BankCode = searchParams.get('vnp_BankCode')
  const vnp_PayDate = searchParams.get('vnp_PayDate')
  const vnp_TransactionNo = searchParams.get('vnp_TransactionNo')

  // MoMo return parameters
  const momoResultCode = searchParams.get('resultCode')
  const momoOrderId = searchParams.get('orderId')

  useEffect(() => {
    const updatePaymentStatus = async () => {
      if (vnp_ResponseCode === '00' && vnp_TxnRef) {
        // ✅ VNPay payment successful - Update payment status manually
        setIsUpdatingStatus(true)
        try {
          const appointmentMatch = vnp_TxnRef.match(/VNP_(\d+)_/)
          if (appointmentMatch) {
            const appointmentId = parseInt(appointmentMatch[1])
            
            // Call backend to manually update payment status
            const response = await fetch(`${process.env.NEXT_PUBLIC_URL_SERVER}/payment/vnpay/manual-update`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                appointmentId,
                vnp_TxnRef,
                vnp_ResponseCode,
                vnp_Amount,
                vnp_TransactionNo,
                vnp_BankCode,
                vnp_PayDate
              }),
            })

            const result = await response.json()
            // Payment status updated successfully
            
            if (response.ok && result.data?.success) {
              setPaymentStatus('success')
              toast.success('Thanh toán thành công! Lịch khám đã được xác nhận.')
            } else {
              setPaymentStatus('failed')
              toast.error(result.message || result.data?.message || 'Có lỗi khi cập nhật trạng thái thanh toán')
            }
          }
        } catch (error) {
          console.error('Error updating payment status:', error)
          setPaymentStatus('failed')
          toast.error('Có lỗi khi cập nhật trạng thái thanh toán')
        } finally {
          setIsUpdatingStatus(false)
        }
      } else if (vnp_ResponseCode && vnp_ResponseCode !== '00') {
        setPaymentStatus('failed')
      } else if (momoResultCode === '0') {
        setPaymentStatus('success')
      } else if (momoResultCode && momoResultCode !== '0') {
        setPaymentStatus('failed')
      } else {
        setPaymentStatus('pending')
      }
    }

    updatePaymentStatus()
  }, [vnp_ResponseCode, momoResultCode, vnp_TxnRef, vnp_Amount, vnp_TransactionNo, vnp_BankCode, vnp_PayDate])

  // Extract appointment info from orderId
  let appointmentId = null
  if (vnp_TxnRef) {
    const appointmentMatch = vnp_TxnRef.match(/VNP_(\d+)_/)
    appointmentId = appointmentMatch ? appointmentMatch[1] : null
  }

  const amount = vnp_Amount ? (parseInt(vnp_Amount) / 100).toLocaleString('vi-VN') : 'N/A'
  const paymentDate = vnp_PayDate ? 
    `${vnp_PayDate.slice(6,8)}/${vnp_PayDate.slice(4,6)}/${vnp_PayDate.slice(0,4)} ${vnp_PayDate.slice(8,10)}:${vnp_PayDate.slice(10,12)}:${vnp_PayDate.slice(12,14)}` :
    new Date().toLocaleString('vi-VN')

  const getStatusConfig = () => {
    switch (paymentStatus) {
      case 'success':
        return {
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          title: 'Thanh toán thành công!',
          message: 'Lịch khám của bạn đã được xác nhận. Chúng tôi sẽ gửi thông tin chi tiết qua email.',
        }
      case 'failed':
        return {
          icon: XCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          title: 'Thanh toán thất bại!',
          message: 'Giao dịch không thành công. Vui lòng thử lại hoặc chọn phương thức thanh toán khác.',
        }
      default:
        return {
          icon: Clock,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          title: isUpdatingStatus ? 'Đang cập nhật trạng thái...' : 'Đang xử lý thanh toán...',
          message: isUpdatingStatus ? 'Vui lòng chờ trong giây lát...' : 'Chúng tôi đang xác nhận giao dịch của bạn.',
        }
    }
  }

  const statusConfig = getStatusConfig()
  const StatusIcon = statusConfig.icon

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <Card className="text-center">
          <CardContent className="p-8">
            <div className={`mx-auto w-16 h-16 rounded-full ${statusConfig.bgColor} flex items-center justify-center mb-6`}>
              <StatusIcon className={`w-8 h-8 ${statusConfig.color}`} />
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {statusConfig.title}
            </h1>
            
            <p className="text-gray-600 mb-6">
              {statusConfig.message}
            </p>

            {(vnp_TxnRef || momoOrderId) && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                <h3 className="font-semibold text-gray-900 mb-3">Thông tin giao dịch</h3>
                <div className="space-y-2 text-sm">
                  {appointmentId && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mã lịch khám:</span>
                      <span className="font-medium">#{appointmentId}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Mã giao dịch:</span>
                    <span className="font-medium font-mono text-xs">{vnp_TxnRef || momoOrderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Số tiền:</span>
                    <span className="font-medium">{amount} VND</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Thời gian thanh toán:</span>
                    <span className="font-medium">{paymentDate}</span>
                  </div>
                  {vnp_TransactionNo && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mã giao dịch ngân hàng:</span>
                      <span className="font-medium">{vnp_TransactionNo}</span>
                    </div>
                  )}
                  {vnp_BankCode && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ngân hàng:</span>
                      <span className="font-medium">{vnp_BankCode}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={() => router.push('/appointments')}
                className="flex-1"
                variant={paymentStatus === 'success' ? 'default' : 'outline'}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Xem lịch khám
              </Button>
              <Button 
                onClick={() => router.push('/')}
                variant="outline"
                className="flex-1"
              >
                <Home className="w-4 h-4 mr-2" />
                Trang chủ
              </Button>
            </div>

            {paymentStatus === 'failed' && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Cần hỗ trợ?</strong><br />
                  Nếu bạn gặp vấn đề với thanh toán, vui lòng liên hệ hotline: <strong>1900-xxxx</strong> hoặc email: <strong>support@healthcare.com</strong>
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold">Đang tải thông tin thanh toán...</h2>
        </div>
      </div>
    }>
      <PaymentSuccessContent />
    </Suspense>
  )
}
