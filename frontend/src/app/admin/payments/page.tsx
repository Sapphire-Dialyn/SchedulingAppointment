"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  CreditCard, 
  Smartphone, 
  Building2, 
  Banknote,
  MoreHorizontal,
  Eye,
  Edit,
  RefreshCw,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useGetPaymentListQuery, useUpdatePaymentStatusMutation, Payment } from '@/services/paymentService'
import { toast } from 'sonner'

const paymentMethodIcons = {
  MOMO: Smartphone,
  VNPAY: CreditCard,
  CARD: CreditCard,
  BANK_TRANSFER: Building2,
  CASH: Banknote,
}

const paymentStatusColors = {
  PAID: 'bg-green-100 text-green-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  UNPAID: 'bg-red-100 text-red-800',
}

export default function AdminPaymentsPage() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<string>('')
  const [method, setMethod] = useState<string>('')
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  const { data, isLoading, refetch } = useGetPaymentListQuery({
    page,
    limit: 10,
    status: status || undefined,
    method: method || undefined,
  })

  const [updatePaymentStatus] = useUpdatePaymentStatusMutation()

  const handleStatusUpdate = async (paymentId: number, newStatus: string) => {
    try {
      await updatePaymentStatus({
        id: paymentId,
        paymentStatus: newStatus,
      }).unwrap()
      toast.success('Cập nhật trạng thái thành công!')
      refetch()
    } catch {
      toast.error('Có lỗi khi cập nhật trạng thái!')
    }
  }

  const payments = data?.data?.payments || []
  const pagination = data?.data?.pagination

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN')
  }

  const PaymentMethodIcon = ({ method }: { method: string }) => {
    const Icon = paymentMethodIcons[method as keyof typeof paymentMethodIcons] || CreditCard
    return <Icon className="h-4 w-4" />
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Quản lý Thanh toán</h1>
          <p className="text-muted-foreground">
            Theo dõi và quản lý các giao dịch thanh toán
          </p>
        </div>
        <Button onClick={refetch} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Làm mới
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Bộ lọc</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Trạng thái</label>
              <Select value={status || "ALL"} onValueChange={(val) => setStatus(val === "ALL" ? "" : val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
                  <SelectItem value="PAID">Đã thanh toán</SelectItem>
                  <SelectItem value="PENDING">Đang chờ</SelectItem>
                  <SelectItem value="UNPAID">Chưa thanh toán</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Phương thức</label>
              <Select value={method || "ALL"} onValueChange={(val) => setMethod(val === "ALL" ? "" : val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả phương thức" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tất cả phương thức</SelectItem>
                  <SelectItem value="MOMO">MoMo</SelectItem>
                  <SelectItem value="VNPAY">VNPay</SelectItem>
                  <SelectItem value="CARD">Thẻ tín dụng</SelectItem>
                  <SelectItem value="BANK_TRANSFER">Chuyển khoản</SelectItem>
                  <SelectItem value="CASH">Tiền mặt</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <CreditCard className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Tổng giao dịch</p>
                <p className="text-2xl font-bold">{pagination?.total || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <div className="h-3 w-3 rounded-full bg-green-500"></div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Đã thanh toán</p>
                <p className="text-2xl font-bold">
                  {payments.filter(p => p.paymentStatus === 'PAID').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Đang chờ</p>
                <p className="text-2xl font-bold">
                  {payments.filter(p => p.paymentStatus === 'PENDING').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <div className="h-3 w-3 rounded-full bg-red-500"></div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Chưa thanh toán</p>
                <p className="text-2xl font-bold">
                  {payments.filter(p => p.paymentStatus === 'UNPAID').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách giao dịch</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">ID</TableHead>
                  <TableHead className="min-w-[200px]">Thông tin bệnh nhân</TableHead>
                  <TableHead className="min-w-[180px]">Dịch vụ & Bác sĩ</TableHead>
                  <TableHead className="w-[120px]">Số tiền</TableHead>
                  <TableHead className="w-[120px]">Phương thức</TableHead>
                  <TableHead className="w-[120px]">Trạng thái</TableHead>
                  <TableHead className="w-[140px]">Ngày tạo</TableHead>
                  <TableHead className="w-[100px]">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.paymentId}>
                    <TableCell className="font-mono">
                      #{payment.paymentId}
                    </TableCell>
                    <TableCell className="min-w-0 max-w-[200px]">
                      <div className="space-y-1">
                        <p className="font-medium truncate" title={payment.appointment.user.fullName}>
                          {payment.appointment.user.fullName}
                        </p>
                        <p className="text-sm text-muted-foreground truncate" title={payment.appointment.user.email}>
                          📧 {payment.appointment.user.email}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          📞 {payment.appointment.user.phone}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{payment.appointment.service.name}</p>
                        <p className="text-sm text-muted-foreground">
                          với {payment.appointment.doctor.user.fullName}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(payment.price)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <PaymentMethodIcon method={payment.paymentMethod} />
                        <span>{payment.paymentMethod}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={paymentStatusColors[payment.paymentStatus]}>
                        {payment.paymentStatus === 'PAID' && 'Đã thanh toán'}
                        {payment.paymentStatus === 'PENDING' && 'Đang chờ'}
                        {payment.paymentStatus === 'UNPAID' && 'Chưa thanh toán'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDateTime(payment.createdAt)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedPayment(payment)
                              setIsDetailOpen(true)
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Xem chi tiết
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleStatusUpdate(payment.paymentId, 'PAID')}
                            disabled={payment.paymentStatus === 'PAID'}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Đánh dấu đã thanh toán
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center space-x-2">
          <Button
            variant="outline"
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
          >
            Trước
          </Button>
          <span className="py-2 px-4 text-sm">
            Trang {page} / {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setPage(Math.min(pagination.totalPages, page + 1))}
            disabled={page === pagination.totalPages}
          >
            Sau
          </Button>
        </div>
      )}

      {/* Payment Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chi tiết giao dịch #{selectedPayment?.paymentId}</DialogTitle>
            <DialogDescription>
              Thông tin chi tiết về giao dịch thanh toán
            </DialogDescription>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-6">
              {/* Thông tin bệnh nhân */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold mb-3 text-blue-800">👤 Thông tin bệnh nhân</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600">Họ tên:</span>
                      <span className="font-medium">{selectedPayment.appointment.user.fullName}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600">Điện thoại:</span>
                      <span className="font-medium">{selectedPayment.appointment.user.phone}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600">Email:</span>
                      <span className="font-medium break-all text-blue-600" title={selectedPayment.appointment.user.email}>
                        {selectedPayment.appointment.user.email}
                      </span>
                    </div>
                    {selectedPayment.appointment.user.address && (
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-600">Địa chỉ:</span>
                        <span className="font-medium break-words">{selectedPayment.appointment.user.address}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Thông tin dịch vụ */}
              <div className="bg-green-50 rounded-lg p-4">
                <h4 className="font-semibold mb-3 text-green-800">🏥 Thông tin dịch vụ</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600">Dịch vụ:</span>
                      <span className="font-medium">{selectedPayment.appointment.service.name}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600">Bác sĩ:</span>
                      <span className="font-medium">{selectedPayment.appointment.doctor.user.fullName}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600">Giá dịch vụ:</span>
                      <span className="font-medium text-green-600">{formatCurrency(selectedPayment.appointment.service.price)}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600">Thời gian hẹn:</span>
                      <span className="font-medium">{formatDateTime(selectedPayment.appointment.scheduledTime)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Thông tin thanh toán */}
              <div className="bg-orange-50 rounded-lg p-4">
                <h4 className="font-semibold mb-3 text-orange-800">💳 Thông tin thanh toán</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600">Số tiền:</span>
                      <span className="font-bold text-lg text-orange-600">{formatCurrency(selectedPayment.price)}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600">Phương thức:</span>
                      <span className="font-medium">{selectedPayment.paymentMethod}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600">Trạng thái:</span>
                      <Badge className={`w-fit ${paymentStatusColors[selectedPayment.paymentStatus]}`}>
                        {selectedPayment.paymentStatus === 'PAID' && 'Đã thanh toán'}
                        {selectedPayment.paymentStatus === 'PENDING' && 'Đang chờ'}
                        {selectedPayment.paymentStatus === 'UNPAID' && 'Chưa thanh toán'}
                      </Badge>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-600">Ngày tạo:</span>
                      <span className="font-medium">{formatDateTime(selectedPayment.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
} 