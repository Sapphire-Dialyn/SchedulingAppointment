'use client';

import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import {
  useGetAppointmentsQuery,
  useUpdateAppointmentStatusMutation,
  useDeleteAppointmentMutation,
} from '@/services/adminService';
import {
  openDeleteModal,
  closeDeleteModal,
  setSearchTerm,
  setCurrentPage,
} from '@/lib/slices/adminSlice';

// --- UI Components & Icons ---
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Search,
  Trash2,
  Calendar,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Inbox
} from 'lucide-react';
import { toast } from 'sonner';
import { Appointment } from '@/services/adminService';

export default function AppointmentsPage() {
  const dispatch = useDispatch();
  // --- Giữ nguyên các biến từ Redux ---
  const {
    currentPage,
    itemsPerPage,
    searchTerm,
    isDeleteModalOpen,
    deletingItemId,
  } = useSelector((state: RootState) => state.admin);

  // --- State cho bộ lọc phía client ---
  const [statusFilter, setStatusFilter] = useState('ALL');

  // --- Giữ nguyên các hook query và mutation ---
  const { data: appointmentsData, isLoading, refetch } = useGetAppointmentsQuery({
    page: currentPage,
    limit: itemsPerPage,
  });

  const [updateAppointmentStatus] = useUpdateAppointmentStatusMutation();
  const [deleteAppointment, { isLoading: isDeleting }] = useDeleteAppointmentMutation();

  const appointments = useMemo(() => appointmentsData?.data || [], [appointmentsData?.data]);
  const meta = appointmentsData?.meta;

  // --- Lọc dữ liệu phía client dựa trên searchTerm và statusFilter ---
  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment: Appointment) => {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = searchTerm === '' ||
        (appointment.user.fullName?.toLowerCase().includes(searchLower)) ||
        (appointment.doctor.user?.fullName?.toLowerCase().includes(searchLower)) ||
        (`Bệnh nhân #${appointment.user.userId}`.toLowerCase().includes(searchLower));

      const matchesStatus = statusFilter === 'ALL' || appointment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [appointments, searchTerm, statusFilter]);


  // --- Giữ nguyên các hàm xử lý ---
  const handleStatusChange = async (appointmentId: number, newStatus: string) => {
    try {
      await updateAppointmentStatus({ id: appointmentId, status: newStatus }).unwrap();
      toast.success('Trạng thái lịch hẹn đã được cập nhật!');
      refetch();
    } catch {
      toast.error('Có lỗi xảy ra khi cập nhật trạng thái!');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItemId) return;
    try {
      await deleteAppointment(deletingItemId).unwrap();
      toast.success('Lịch hẹn đã được xóa thành công!');
      dispatch(closeDeleteModal());
      refetch();
    } catch {
      toast.error('Có lỗi xảy ra khi xóa lịch hẹn!');
    }
  };

  if (isLoading && !appointmentsData) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
              Quản lý Lịch hẹn
            </h1>
            <p className="text-muted-foreground">
              Theo dõi, lọc và quản lý tất cả các lịch hẹn trong hệ thống.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      {/* Card Tổng Lịch Hẹn */}
      <Card className="border-l-4 border-l-gray-400 transition-transform transform hover:scale-[1.02] hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Tổng Lịch Hẹn
          </CardTitle>
          <Users className="h-5 w-5 text-gray-400" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{meta?.total || 0}</div>
          <p className="text-xs text-muted-foreground">
            Tổng số lịch hẹn trong hệ thống
          </p>
        </CardContent>
      </Card>

      {/* Card Chờ Xác Nhận */}
      <Card className="border-l-4 border-l-yellow-400 transition-transform transform hover:scale-[1.02] hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Chờ Xác Nhận
          </CardTitle>
          <Clock className="h-5 w-5 text-yellow-500" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-yellow-600">
            {appointments.filter(a => a.status === 'PENDING').length}
          </div>
          <p className="text-xs text-muted-foreground">
            Lịch hẹn cần được admin xử lý
          </p>
        </CardContent>
      </Card>

      {/* Card Đã Xác Nhận */}
      <Card className="border-l-4 border-l-blue-400 transition-transform transform hover:scale-[1.02] hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Đã Xác Nhận
          </CardTitle>
          <Calendar className="h-5 w-5 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-blue-600">
            {appointments.filter(a => a.status === 'SCHEDULED').length}
          </div>
          <p className="text-xs text-muted-foreground">
            Lịch hẹn đã được lên lịch
          </p>
        </CardContent>
      </Card>

      {/* Card Hoàn Thành */}
      <Card className="border-l-4 border-l-green-400 transition-transform transform hover:scale-[1.02] hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Hoàn Thành
          </CardTitle>
          <CheckCircle className="h-5 w-5 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600">
            {appointments.filter(a => a.status === 'COMPLETED').length}
          </div>
          <p className="text-xs text-muted-foreground">
            Các cuộc hẹn đã kết thúc tốt đẹp
          </p>
        </CardContent>
      </Card>

      {/* Card Đã Hủy */}
      <Card className="border-l-4 border-l-red-400 transition-transform transform hover:scale-[1.02] hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Đã Hủy
          </CardTitle>
          <XCircle className="h-5 w-5 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-red-600">
            {appointments.filter(a => a.status === 'CANCELLED').length}
          </div>
          <p className="text-xs text-muted-foreground">
            Lịch hẹn bị hủy bởi người dùng
          </p>
        </CardContent>
      </Card>
    </div>

      {/* Table Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="relative w-full md:w-auto flex-grow">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm bệnh nhân, bác sĩ..."
                value={searchTerm}
                onChange={(e) => dispatch(setSearchTerm(e.target.value))}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Lọc theo trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
                <SelectItem value="PENDING">Chờ xác nhận</SelectItem>
                <SelectItem value="SCHEDULED">Đã xác nhận</SelectItem>
                <SelectItem value="COMPLETED">Hoàn thành</SelectItem>
                <SelectItem value="CANCELLED">Đã hủy</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bệnh nhân</TableHead>
                <TableHead>Bác sĩ</TableHead>
                <TableHead>Ngày giờ hẹn</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && <TableRow><TableCell colSpan={5} className="h-24 text-center">Đang tải dữ liệu...</TableCell></TableRow>}
              {!isLoading && filteredAppointments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <Inbox className="h-12 w-12 text-gray-400" />
                      <h3 className="text-lg font-semibold">Không tìm thấy lịch hẹn</h3>
                      <p className="text-muted-foreground">
                        Vui lòng thử lại với từ khóa hoặc bộ lọc khác.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredAppointments.map((appointment: Appointment) => (
                  <TableRow key={appointment.appointmentId}>
                    <TableCell>
                      <div className="font-medium">{appointment.user?.fullName || `Bệnh nhân #${appointment.userId}`}</div>
                      <div className="text-sm text-muted-foreground">ID: {appointment.userId || 0}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{appointment.doctor?.user?.fullName || `Bác sĩ #${appointment.doctorId}`}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {new Date(appointment.scheduledTime).toLocaleDateString('vi-VN')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={appointment.status}
                        onValueChange={(value) => handleStatusChange(appointment.appointmentId, value)}
                      >
                        <SelectTrigger
                          className={`w-[160px] font-medium border-0.5 transition-colors focus:ring-2 focus:ring-ring focus:ring-offset-2 ${
                            ({
                              PENDING: 'text-yellow-900 border-yellow-400 bg-yellow-100 hover:bg-yellow-200',
                              SCHEDULED: 'text-blue-900 border-blue-400 bg-blue-100 hover:bg-blue-200',
                              COMPLETED: 'text-green-900 border-green-400 bg-green-100 hover:bg-green-200',
                              CANCELLED: 'text-red-900 border-red-400 bg-red-100 hover:bg-red-200',
                            } as Record<'PENDING' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED', string>)[appointment.status as 'PENDING' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'] || 'border-gray-300'
                          }`}
                        >
                          <SelectValue placeholder="Chọn trạng thái" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PENDING" className="font-medium text-yellow-800">
                            <div className="flex items-center">
                              <Clock className="h-3 w-3 mr-2" /> Chờ xác nhận
                            </div>
                          </SelectItem>
                          <SelectItem value="SCHEDULED" className="font-medium text-blue-800">
                            <div className="flex items-center">
                              <Calendar className="h-3 w-3 mr-2" /> Đã xác nhận
                            </div>
                          </SelectItem>
                          <SelectItem value="COMPLETED" className="font-medium text-green-800">
                            <div className="flex items-center">
                              <CheckCircle className="h-3 w-3 mr-2" /> Hoàn thành
                            </div>
                          </SelectItem>
                          <SelectItem value="CANCELLED" className="font-medium text-red-800">
                            <div className="flex items-center">
                              <XCircle className="h-3 w-3 mr-2" /> Đã hủy
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => dispatch(openDeleteModal(appointment.appointmentId))}
                        className="text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full"
                      >
                        <span className="sr-only">Xóa</span>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
        {/* Pagination UI */}
        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t">
            <div className="text-sm text-muted-foreground">
              Hiển thị {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, meta.total)} trong số {meta.total} lịch hẹn
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => dispatch(setCurrentPage(currentPage - 1))}
                disabled={currentPage === 1 || isLoading}
              >
                <ChevronLeft className="h-4 w-4" />
                Trang trước
              </Button>
              <span className="text-sm font-medium px-3">
                Trang {currentPage} / {meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => dispatch(setCurrentPage(currentPage + 1))}
                disabled={currentPage === meta.totalPages || isLoading}
              >
                Trang sau
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
      
      {/* --- Giữ nguyên Modal --- */}
      <Dialog open={isDeleteModalOpen} onOpenChange={(open) => !open && dispatch(closeDeleteModal())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa lịch hẹn</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa vĩnh viễn lịch hẹn này? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => dispatch(closeDeleteModal())}>Hủy</Button>
            <Button variant="destructive" onClick={handleDeleteConfirm} disabled={isDeleting}>
              {isDeleting ? 'Đang xóa...' : 'Xác nhận xóa'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}