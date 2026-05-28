'use client';

import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import { useFilterDoctorsQuery, useDeleteDoctorMutation, useUpdateDoctorMutation} from '@/services/adminService';
import { useCreateDoctorMutation } from '@/services/doctorService';
import { useGetSpecialtiesQuery } from "@/services/specialtyService";
import { useGetAllHospitalsQuery, type Hospital } from "@/services/hospitalService";
import { useUpdateUserMutation } from '@/services/userService';
import { Specialty } from '@/services/doctorService';
import { Doctor } from '@/services/adminService';
import {
  openCreateModal, closeCreateModal, openDeleteModal, closeDeleteModal, setSearchTerm, setCurrentPage,
} from '@/lib/slices/adminSlice';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import {
  Search,
  Trash2,
  Mail,
  Star,
  Stethoscope,
  MoreHorizontal,
  UserPlus,
  User,
  Building2,
  FolderKanban,
  Edit2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';

interface CreateDoctorForm {
  user: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    address: string;
    dateOfBirth: string | Date;
    nationalId: string;
    ethnicity: string;
    gender: 'Male' | 'Female' | '';
    role: 'DOCTOR';
  };
  specialtyId: number;
  hospitalId: number;
}

export default function DoctorsPage() {
  const dispatch = useDispatch();
  const {
    currentPage,
    itemsPerPage,
    searchTerm,
    isCreateModalOpen,
    isDeleteModalOpen,
    deletingItemId,
  } = useSelector((state: RootState) => state.admin);

  const [formData, setFormData] = useState<CreateDoctorForm>({
    user: { fullName: '', email: '', phone: '', password: '', gender: '', address: '', dateOfBirth: new Date(), nationalId: '', ethnicity: '', role: 'DOCTOR' },
    specialtyId: 1, hospitalId: 1,
  });

  const { data: doctorsData, isLoading, refetch } = useFilterDoctorsQuery({
    page: currentPage,
    limit: itemsPerPage,
  });

  const [createDoctor, { isLoading: isCreating }] = useCreateDoctorMutation();
  const [deleteDoctor, { isLoading: isDeleting }] = useDeleteDoctorMutation();
  const [updateDoctor, { isLoading: isUpdatingDoctor }] = useUpdateDoctorMutation();

  const { data: specialtyResponse } = useGetSpecialtiesQuery({ limit: 30, page: 1 });
  const { data: hospitalResponse } = useGetAllHospitalsQuery({ limit: 10, page: 1 });

  // Sửa lại logic lấy data cho specialty
  const specialties: Specialty[] = Array.isArray(specialtyResponse?.data)
    ? specialtyResponse.data.map((s: Specialty) => ({
      specialtyId: s.specialtyId ?? 0,
      name: s.name,
      description: s.description,
    }))
    : [];

  const hospitals: Hospital[] = Array.isArray(hospitalResponse?.data) ? hospitalResponse.data : [];
  const doctors = doctorsData?.data || [];

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [editForm, setEditForm] = useState<any>(null);
  const [updateUser, { isLoading: isUpdatingUser }] = useUpdateUserMutation();

  const handleCreateSubmit = async () => {
    try {
      await createDoctor(formData).unwrap();
      toast.success('Bác sĩ đã được tạo thành công!');
      dispatch(closeCreateModal());
      setFormData({
        user: {
          fullName: '', email: '', phone: '', password: '', gender: '', address: '', dateOfBirth: new Date(), nationalId: '', ethnicity: '', role: 'DOCTOR',
        },
        specialtyId: 1, hospitalId: 1,
      });
      refetch();
    } catch (error: unknown) {
      const errorMessage = error && typeof error === 'object' && 'data' in error && error.data && typeof error.data === 'object' && 'message' in error.data 
        ? String(error.data.message) 
        : 'Có lỗi xảy ra khi tạo bác sĩ!';
      toast.error(errorMessage);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItemId) return;
    try {
      await deleteDoctor(deletingItemId).unwrap();
      toast.success('Bác sĩ đã được xóa thành công!');
      dispatch(closeDeleteModal());
      refetch();
    } catch (error: unknown) {
      const errorMessage = error && typeof error === 'object' && 'data' in error && error.data && typeof error.data === 'object' && 'message' in error.data 
        ? String(error.data.message) 
        : 'Có lỗi xảy ra khi xóa bác sĩ!';
      toast.error(errorMessage);
    }
  };

  const handleEditClick = (doctor: Doctor) => {
    if (!doctor.user) return;
    setEditingDoctor(doctor);
    setEditForm({
      user: {
        fullName: doctor.user.fullName,
        email: doctor.user.email,
        phone: doctor.user.phone,
        address: doctor.user.address,
        dateOfBirth: typeof doctor.user.dateOfBirth === 'string' ? doctor.user.dateOfBirth : new Date(doctor.user.dateOfBirth).toISOString().split('T')[0],
        nationalId: doctor.user.nationalId,
        ethnicity: doctor.user.ethnicity,
        gender: doctor.user.gender,
      },
      bio: doctor.bio,
      yearsOfExperience: doctor.yearsOfExperience,
      education: doctor.education,
      clinic: doctor.clinic,
      specialtyId: doctor.specialtyId,
      hospitalId: doctor.hospitalId,
    });
    setEditModalOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!editingDoctor) return;
    try {
      if (!editingDoctor.user) return;
      await updateUser({ userId: String(editingDoctor.user.userId), data: editForm.user }).unwrap();
      // Update doctor overview
      await updateDoctor({
        id: editingDoctor.doctorId,
        data: {
          bio: editForm.bio,
          yearsOfExperience: editForm.yearsOfExperience,
          education: editForm.education,
          clinic: editForm.clinic,
          specialtyId: editForm.specialtyId,
          hospitalId: editForm.hospitalId,
        }
      }).unwrap();
      toast.success('Cập nhật bác sĩ thành công!');
      setEditModalOpen(false);
      setEditingDoctor(null);
      refetch();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi cập nhật bác sĩ!');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gradient">Quản lý Bác sĩ</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Theo dõi, lọc và quản lý tất cả bác sĩ trong hệ thống.
          </p>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mb-8">
        <Card className="rounded-2xl shadow-md border-0 bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold text-gray-700">Tổng số bác sĩ</CardTitle>
            <User className="h-8 w-8 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-700">{doctorsData?.meta.total || 0}</div>
            <p className="text-xs text-gray-400">Bác sĩ đang hoạt động</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-md border-0 bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold text-gray-700">Tổng chuyên khoa</CardTitle>
            <Stethoscope className="h-8 w-8 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-700">{specialties.length}</div>
            <p className="text-xs text-gray-400">Phục vụ nhiều lĩnh vực</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-md border-0 bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold text-gray-700">Tổng bệnh viện</CardTitle>
            <Building2 className="h-8 w-8 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-700">{hospitals.length}</div>
            <p className="text-xs text-gray-400">Mạng lưới liên kết</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
        <div className="relative w-full md:w-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-400" />
          <Input
            placeholder="Tìm kiếm bác sĩ..."
            value={searchTerm}
            onChange={(e) => dispatch(setSearchTerm(e.target.value))}
            className="pl-12 pr-4 py-3 w-full md:w-96 rounded-xl border border-blue-200 shadow-sm focus:border-blue-400 focus:ring-2 focus:ring-blue-100 text-base"
          />
        </div>
        <Button onClick={() => dispatch(openCreateModal())} className="w-full md:w-auto rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 shadow flex items-center gap-2 text-base">
          <UserPlus className="h-5 w-5" />
          Thêm bác sĩ mới
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-medium text-sm">Bác sĩ</TableHead>
              <TableHead className="hidden md:table-cell font-medium text-sm">Chuyên khoa</TableHead>
              <TableHead className="hidden lg:table-cell font-medium text-sm">Bệnh viện</TableHead>
              <TableHead className="font-medium text-sm">Đánh giá</TableHead>
              <TableHead className="text-right font-medium text-sm">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {doctors.length > 0 ? (
              doctors.map((doctor: Doctor) => (
                <TableRow key={doctor.doctorId}>
                  <TableCell className="py-3 text-sm">
                    <div className="flex items-center space-x-3">
                      <img src={`https://i.pravatar.cc/150?u=${doctor.user?.avatar ?? ''}`} alt={doctor.user?.fullName ?? ''} className="h-10 w-10 rounded-full object-cover" />
                      <div>
                        <div className="font-medium text-sm">{doctor.user?.fullName}</div>
                        <div className="text-xs text-gray-500 flex items-center gap-1"><Mail className="h-3 w-3" />{doctor.user?.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell py-3 text-sm">
                    <Badge variant="secondary">{doctor.specialty?.name || 'N/A'}</Badge>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell py-3 text-sm">
                    <span className='font-medium truncate max-w-[200px] text-xs'>{doctor.hospital?.name || 'N/A'}</span>
                  </TableCell>
                  <TableCell className="py-3 text-sm">
                    <div className="flex items-center font-medium text-xs">
                      <Star className="h-4 w-4 text-yellow-400 fill-yellow-400 mr-1" />
                      {doctor.rating?.toFixed(1) || 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell className="text-right py-3 text-sm">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditClick(doctor)}>
                          <Edit2 className="h-4 w-4 mr-2" />Chỉnh sửa
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => dispatch(openDeleteModal(doctor.doctorId))} className="text-red-600 focus:text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" />Xóa
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-48 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <FolderKanban className="h-12 w-12 text-muted-foreground/50" />
                    <h3 className="font-semibold">Không có dữ liệu bác sĩ</h3>
                    <p className="text-sm text-muted-foreground">Hãy bắt đầu bằng cách thêm một bác sĩ mới.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {doctorsData?.meta && doctorsData.meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t">
            <div className="text-sm text-muted-foreground">
              Hiển thị {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, doctorsData.meta.total)} trong số {doctorsData.meta.total} bác sĩ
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
                Trang {currentPage} / {doctorsData.meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => dispatch(setCurrentPage(currentPage + 1))}
                disabled={currentPage === doctorsData.meta.totalPages || isLoading}
              >
                Trang sau
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Dialog open={isCreateModalOpen} onOpenChange={(open) => !open && dispatch(closeCreateModal())}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto rounded-2xl shadow-2xl bg-white p-8">
          <DialogHeader className="items-center text-center mb-4">
            <DialogTitle className="text-2xl font-bold mb-1">Tạo tài khoản Bác sĩ mới</DialogTitle>
            <DialogDescription className="text-base text-gray-500">Điền đầy đủ thông tin để tạo một bác sĩ mới cho hệ thống.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-2 md:grid-cols-2">
            <div className="space-y-2"><Label className="font-semibold">Họ và tên</Label><Input className="rounded-lg" value={formData.user.fullName || ""} onChange={(e) => setFormData(prev => ({ ...prev, user: { ...prev.user, fullName: e.target.value } }))} /></div>
            <div className="space-y-2"><Label className="font-semibold">Email</Label><Input className="rounded-lg" type="email" value={formData.user.email || ""} onChange={(e) => setFormData(prev => ({ ...prev, user: { ...prev.user, email: e.target.value } }))} /></div>
            <div className="space-y-2"><Label className="font-semibold">Số điện thoại</Label><Input className="rounded-lg" value={formData.user.phone || ""} onChange={(e) => setFormData(prev => ({ ...prev, user: { ...prev.user, phone: e.target.value } }))} /></div>
            <div className="space-y-2"><Label className="font-semibold">Mật khẩu</Label><Input className="rounded-lg" type="password" value={formData.user.password || ""} onChange={(e) => setFormData(prev => ({ ...prev, user: { ...prev.user, password: e.target.value } }))} /></div>
            <div className="space-y-2"><Label className="font-semibold">Địa Chỉ</Label><Input className="rounded-lg" value={formData.user.address || ""} onChange={(e) => setFormData(prev => ({ ...prev, user: { ...prev.user, address: e.target.value } }))} /></div>
            <div className="space-y-2">
              <Label className="font-semibold">Ngày Sinh</Label>
              <Input
                className="rounded-lg"
                type="date"
                value={formData.user.dateOfBirth ? typeof formData.user.dateOfBirth === 'string' ? formData.user.dateOfBirth : new Date(formData.user.dateOfBirth).toISOString().split('T')[0] : ''}
                onChange={(e) => setFormData(prev => ({ ...prev, user: { ...prev.user, dateOfBirth: e.target.value } }))}
              />
            </div>
            <div className="space-y-2"><Label className="font-semibold">Căn Cước Công Dân</Label><Input className="rounded-lg" value={formData.user.nationalId || ""} onChange={(e) => setFormData(prev => ({ ...prev, user: { ...prev.user, nationalId: e.target.value } }))} /></div>
            <div className="space-y-2">
              <Label className="font-semibold">Dân Tộc</Label>
              <Select value={formData.user.ethnicity || ""} onValueChange={(value) => setFormData(prev => ({ ...prev, user: { ...prev.user, ethnicity: value } }))}>
                <SelectTrigger className="rounded-lg"><SelectValue placeholder="-- Chọn dân tộc --" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Kinh">Kinh</SelectItem>
                  <SelectItem value="Tày">Tày</SelectItem>
                  <SelectItem value="Thái">Thái</SelectItem>
                  <SelectItem value="Mường">Mường</SelectItem>
                  <SelectItem value="Khmer">Khmer</SelectItem>
                  <SelectItem value="H&apos;Mông">H&apos;Mông</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label className="font-semibold">Giới tính</Label>
              <Select value={formData.user.gender || ""} onValueChange={(value: 'Male' | 'Female') => setFormData(prev => ({ ...prev, user: { ...prev.user, gender: value } }))}>
                <SelectTrigger className="rounded-lg"><SelectValue placeholder="-- Chọn giới tính --" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Nam</SelectItem>
                  <SelectItem value="Female">Nữ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2"><Label className="font-semibold">Chuyên khoa</Label>
              <Select value={String(formData.specialtyId) || ""} onValueChange={(value) => setFormData(prev => ({ ...prev, specialtyId: Number(value) }))}>
                <SelectTrigger className="rounded-lg"><SelectValue placeholder="-- Chọn chuyên khoa --" /></SelectTrigger>
                <SelectContent>
                  {specialties.map(s => <SelectItem key={s.specialtyId} value={String(s.specialtyId)}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2"><Label className="font-semibold">Bệnh viện</Label>
              <Select value={String(formData.hospitalId) || ""} onValueChange={(value) => setFormData(prev => ({ ...prev, hospitalId: Number(value) }))}>
                <SelectTrigger className="rounded-lg"><SelectValue placeholder="-- Chọn bệnh viện --" /></SelectTrigger>
                <SelectContent>
                  {hospitals.map(h => <SelectItem key={h.hospitalId} value={String(h.hospitalId)}>{h.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="flex flex-col sm:flex-row gap-2 justify-end mt-6">
            <Button variant="outline" className="rounded-lg px-6 py-2 text-base border-gray-300 hover:bg-gray-100" onClick={() => dispatch(closeCreateModal())}>Hủy</Button>
            <Button className="rounded-lg px-6 py-2 text-base bg-blue-600 hover:bg-blue-700 text-white shadow" onClick={handleCreateSubmit} disabled={isCreating}>{isCreating ? 'Đang tạo...' : 'Tạo bác sĩ'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteModalOpen} onOpenChange={(open) => !open && dispatch(closeDeleteModal())}>
        <DialogContent className="max-w-md rounded-2xl shadow-2xl bg-white p-8">
          <DialogHeader className="items-center text-center mb-4">
            <DialogTitle className="text-xl font-bold mb-1 text-red-600">Xác nhận xóa</DialogTitle>
            <DialogDescription className="text-base text-gray-500">Bạn có chắc chắn muốn xóa bác sĩ này? Hành động này không thể hoàn tác.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-2 justify-end mt-6">
            <Button variant="outline" className="rounded-lg px-6 py-2 text-base border-gray-300 hover:bg-gray-100" onClick={() => dispatch(closeDeleteModal())}>Hủy</Button>
            <Button variant="destructive" className="rounded-lg px-6 py-2 text-base bg-red-600 hover:bg-red-700 text-white shadow" onClick={handleDeleteConfirm} disabled={isDeleting}>{isDeleting ? 'Đang xóa...' : 'Xóa'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto rounded-2xl shadow-2xl bg-white p-8">
          <DialogHeader className="items-center text-center mb-4">
            <DialogTitle className="text-2xl font-bold mb-1">Chỉnh sửa Bác sĩ</DialogTitle>
            <DialogDescription className="text-base text-gray-500">Cập nhật thông tin bác sĩ.</DialogDescription>
          </DialogHeader>
          {editForm && (
            <div className="grid gap-6 py-2 md:grid-cols-2">
              <div className="space-y-2"><Label className="font-semibold">Họ và tên</Label><Input className="rounded-lg" value={editForm.user.fullName || ""} onChange={(e) => setEditForm((prev: any) => ({ ...prev, user: { ...prev.user, fullName: e.target.value } }))} /></div>
              <div className="space-y-2"><Label className="font-semibold">Email</Label><Input className="rounded-lg" type="email" value={editForm.user.email || ""} onChange={(e) => setEditForm((prev: any) => ({ ...prev, user: { ...prev.user, email: e.target.value } }))} /></div>
              <div className="space-y-2"><Label className="font-semibold">Số điện thoại</Label><Input className="rounded-lg" value={editForm.user.phone || ""} onChange={(e) => setEditForm((prev: any) => ({ ...prev, user: { ...prev.user, phone: e.target.value } }))} /></div>
              <div className="space-y-2"><Label className="font-semibold">Địa Chỉ</Label><Input className="rounded-lg" value={editForm.user.address || ""} onChange={(e) => setEditForm((prev: any) => ({ ...prev, user: { ...prev.user, address: e.target.value } }))} /></div>
              <div className="space-y-2">
                <Label className="font-semibold">Ngày Sinh</Label>
                <Input
                  className="rounded-lg"
                  type="date"
                  value={editForm.user.dateOfBirth || ""}
                  onChange={(e) => setEditForm((prev: any) => ({ ...prev, user: { ...prev.user, dateOfBirth: e.target.value } }))}
                />
              </div>
              <div className="space-y-2"><Label className="font-semibold">Căn Cước Công Dân</Label><Input className="rounded-lg" value={editForm.user.nationalId || ""} onChange={(e) => setEditForm((prev: any) => ({ ...prev, user: { ...prev.user, nationalId: e.target.value } }))} /></div>
              <div className="space-y-2">
                <Label className="font-semibold">Dân Tộc</Label>
                <Select
                  value={editForm.user.ethnicity || ""} onValueChange={(value) => setEditForm((prev: any) => ({ ...prev, user: { ...prev.user, ethnicity: value } }))}
                >
                  <SelectTrigger className="rounded-lg"><SelectValue placeholder="-- Chọn dân tộc --" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Kinh">Kinh</SelectItem>
                    <SelectItem value="Tày">Tày</SelectItem>
                    <SelectItem value="Thái">Thái</SelectItem>
                    <SelectItem value="Mường">Mường</SelectItem>
                    <SelectItem value="Khmer">Khmer</SelectItem>
                    <SelectItem value="H&apos;Mông">H&apos;Mông</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label className="font-semibold">Giới tính</Label>
                <Select value={editForm.user.gender || ""} onValueChange={(value: 'Male' | 'Female') => setEditForm((prev: any) => ({ ...prev, user: { ...prev.user, gender: value } }))}>
                  <SelectTrigger className="rounded-lg"><SelectValue placeholder="-- Chọn giới tính --" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Nam</SelectItem>
                    <SelectItem value="Female">Nữ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 md:col-span-2"><Label className="font-semibold">Chuyên khoa</Label>
                <Select value={String(editForm.specialtyId) || ""} onValueChange={(value) => setEditForm((prev: any) => ({ ...prev, specialtyId: Number(value) }))}>
                  <SelectTrigger className="rounded-lg"><SelectValue placeholder="-- Chọn chuyên khoa --" /></SelectTrigger>
                  <SelectContent>
                    {specialties.map(s => <SelectItem key={s.specialtyId} value={String(s.specialtyId)}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 md:col-span-2"><Label className="font-semibold">Bệnh viện</Label>
                <Select value={String(editForm.hospitalId) || ""} onValueChange={(value) => setEditForm((prev: any) => ({ ...prev, hospitalId: Number(value) }))}>
                  <SelectTrigger className="rounded-lg"><SelectValue placeholder="-- Chọn bệnh viện --" /></SelectTrigger>
                  <SelectContent>
                    {hospitals.map(h => <SelectItem key={h.hospitalId} value={String(h.hospitalId)}>{h.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 md:col-span-2"><Label className="font-semibold">Tiểu sử</Label><Input className="rounded-lg" value={editForm.bio || ""} onChange={(e) => setEditForm((prev: any) => ({ ...prev, bio: e.target.value }))} /></div>
              <div className="space-y-2"><Label className="font-semibold">Kinh nghiệm</Label><Input className="rounded-lg" value={editForm.yearsOfExperience || ""} onChange={(e) => setEditForm((prev: any) => ({ ...prev, yearsOfExperience: e.target.value }))} /></div>
              <div className="space-y-2"><Label className="font-semibold">Học vấn</Label><Input className="rounded-lg" value={editForm.education || ""} onChange={(e) => setEditForm((prev: any) => ({ ...prev, education: e.target.value }))} /></div>
              <div className="space-y-2"><Label className="font-semibold">Phòng khám</Label><Input className="rounded-lg" value={editForm.clinic || ""} onChange={(e) => setEditForm((prev: any) => ({ ...prev, clinic: e.target.value }))} /></div>
            </div>
          )}
          <DialogFooter className="flex flex-col sm:flex-row gap-2 justify-end mt-6">
            <Button variant="outline" className="rounded-lg px-6 py-2 text-base border-gray-300 hover:bg-gray-100" onClick={() => setEditModalOpen(false)}>Hủy</Button>
            <Button className="rounded-lg px-6 py-2 text-base bg-blue-600 hover:bg-blue-700 text-white shadow" onClick={handleEditSubmit} disabled={isUpdatingDoctor || isUpdatingUser}>{isUpdatingDoctor || isUpdatingUser ? 'Đang cập nhật...' : 'Cập nhật'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}