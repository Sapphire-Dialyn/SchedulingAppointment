'use client';

import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import {
  useGetPatientProfilesQuery,
  useCreateProfileMutation,
  useUpdateProfileMutation, // Sử dụng mutation mới cho admin
  useDeleteProfileMutation,
} from '@/services/patientService';

import {
  openCreateModal,
  closeCreateModal,
  openEditModal,
  closeEditModal,
  openDeleteModal,
  closeDeleteModal,
  setSearchTerm,
} from '@/lib/slices/adminSlice';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import * as z from 'zod';

const profileFormSchema = z.object({
  fullName: z.string().min(2),
  dateOfBirth: z.string(),
  phone: z.string().min(10).max(11).regex(/^[0-9]+$/),
  occupation: z.string().optional(),
  email: z.string().email(),
  gender: z.enum(['Nam', 'Nữ', 'Khác']),
  idNumber: z.string().min(9).max(12).regex(/^[0-9]+$/),
  ethnicity: z.string(),
  address: z.string().min(5),
  insurance: z.string().optional(),
  allergies: z.string().optional(),
  chronicDiseases: z.string().optional(),
  obstetricHistory: z.string().optional(),
  surgicalHistory: z.string().optional(),
  familyHistory: z.string().optional(),
  socialHistory: z.string().optional(),
  medicationHistory: z.string().optional(),
});

type GenderType = 'Nam' | 'Nữ' | 'Khác';

interface PatientProfileForm {
  fullName: string;
  dateOfBirth: string;
  gender: GenderType;
  phone: string;
  email: string;
  address: string;
  occupation?: string;
  idNumber: string;
  ethnicity: string;
  insurance?: string;
  allergies?: string;
  chronicDiseases?: string;
  obstetricHistory?: string;
  surgicalHistory?: string;
  familyHistory?: string;
  socialHistory?: string;
  medicationHistory?: string;
}

interface AdminPatientProfile {
  id: number;
  userId: number;
  insurance?: string;
  allergies?: string;
  chronicDiseases?: string;
  obstetricHistory?: string;
  surgicalHistory?: string;
  familyHistory?: string;
  socialHistory?: string;
  medicationHistory?: string;
  user?: {
    fullName?: string;
    gender?: string;
    dateOfBirth?: string;
    phone?: string;
    email?: string;
    address?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export default function PatientProfilesPage() {
  const dispatch = useDispatch();
  const {
    currentPage,
    itemsPerPage,
    searchTerm,
    isCreateModalOpen,
    isEditModalOpen,
    isDeleteModalOpen,
    editingItem,
    deletingItemId,
  } = useSelector((state: RootState) => state.admin);

  const [formData, setFormData] = useState<PatientProfileForm>({
    fullName: '',
    dateOfBirth: '',
    gender: 'Nam',
    phone: '',
    email: '',
    address: '',
    occupation: '',
    idNumber: '',
    ethnicity: 'Kinh',
    insurance: '',
    allergies: '',
    chronicDiseases: '',
    obstetricHistory: '',
    surgicalHistory: '',
    familyHistory: '',
    socialHistory: '',
    medicationHistory: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isOtherEthnicity, setIsOtherEthnicity] = useState(false);

  const { data, refetch } = useGetPatientProfilesQuery({
    page: currentPage,
    limit: itemsPerPage,
    search: searchTerm,
  });

  const [createProfile] = useCreateProfileMutation();
  const [updateProfile] = useUpdateProfileMutation(); // Sử dụng mutation mới cho admin
  const [deleteProfile] = useDeleteProfileMutation();

  const patientProfiles: AdminPatientProfile[] = Array.isArray(data?.data?.data)
    ? (data.data.data as AdminPatientProfile[]).map((p) => ({
        id: p.id ?? 0,
        userId: p.userId ?? 0,
        insurance: p.insurance ?? '',
        allergies: p.allergies ?? '',
        chronicDiseases: p.chronicDiseases ?? '',
        obstetricHistory: p.obstetricHistory ?? '',
        surgicalHistory: p.surgicalHistory ?? '',
        familyHistory: p.familyHistory ?? '',
        socialHistory: p.socialHistory ?? '',
        medicationHistory: p.medicationHistory ?? '',
        user: p.user ?? {},
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      }))
    : [];

  const resetForm = () => {
    setFormData({
      fullName: '',
      dateOfBirth: '',
      gender: 'Nam',
      phone: '',
      email: '',
      address: '',
      occupation: '',
      idNumber: '',
      ethnicity: 'Kinh',
      insurance: '',
      allergies: '',
      chronicDiseases: '',
      obstetricHistory: '',
      surgicalHistory: '',
      familyHistory: '',
      socialHistory: '',
      medicationHistory: '',
    });
    setFormErrors({});
    setIsOtherEthnicity(false);
  };

  const validateForm = () => {
    try {
      profileFormSchema.parse(formData);
      setFormErrors({});
      return true;
    } catch (err) {
      const errors: Record<string, string> = {};
      if (err && typeof err === 'object' && 'errors' in err && Array.isArray(err.errors)) {
        err.errors.forEach((e: { path: string[]; message: string }) => {
          errors[e.path[0]] = e.message;
        });
      }
      setFormErrors(errors);
      return false;
    }
  };

  const formatFormData = (data: PatientProfileForm) => ({
    fullName: data.fullName,
    dateOfBirth: new Date(data.dateOfBirth).toISOString().split('T')[0],
    gender: data.gender,
    phone: data.phone.trim(),
    email: data.email.trim().toLowerCase(),
    address: data.address,
    occupation: data.occupation?.trim() || undefined,
    idNumber: data.idNumber.trim(),
    ethnicity: data.ethnicity,
    insurance: data.insurance?.trim() || undefined,
    allergies: data.allergies?.trim() || undefined,
    chronicDiseases: data.chronicDiseases?.trim() || undefined,
    obstetricHistory: data.obstetricHistory?.trim() || undefined,
    surgicalHistory: data.surgicalHistory?.trim() || undefined,
    familyHistory: data.familyHistory?.trim() || undefined,
    socialHistory: data.socialHistory?.trim() || undefined,
    medicationHistory: data.medicationHistory?.trim() || undefined,
  });

  const handleCreateSubmit = async () => {
    if (!validateForm()) return;
    try {
      const payload = formatFormData(formData);
      await createProfile(payload).unwrap();
      toast.success('Tạo hồ sơ thành công');
      dispatch(closeCreateModal());
      resetForm();
      refetch();
    } catch (err) {
      console.error('Create error:', err);
      const errorMessage = err && typeof err === 'object' && 'data' in err && err.data && typeof err.data === 'object' && 'message' in err.data 
        ? String(err.data.message) 
        : 'Tạo hồ sơ thất bại';
      toast.error(errorMessage);
    }
  };

  const handleEditClick = (profile: AdminPatientProfile) => {
    const user = profile.user || {};
    setFormData({
      fullName: user.fullName || '',
      dateOfBirth: user.dateOfBirth || '',
      gender: (user.gender as GenderType) || 'Nam',
      phone: user.phone || '',
      email: user.email || '',
      address: user.address || '',
      occupation: '',
      idNumber: '',
      ethnicity: 'Kinh',
      insurance: profile.insurance || '',
      allergies: profile.allergies || '',
      chronicDiseases: profile.chronicDiseases || '',
      obstetricHistory: profile.obstetricHistory || '',
      surgicalHistory: profile.surgicalHistory || '',
      familyHistory: profile.familyHistory || '',
      socialHistory: profile.socialHistory || '',
      medicationHistory: profile.medicationHistory || '',
    });
    dispatch(openEditModal(profile));
  };

  const handleUpdateSubmit = async () => {
    if (!editingItem || !validateForm()) return;
    try {
      const payload = formatFormData(formData);
      await updateProfile({ id: editingItem.id, data: payload }).unwrap();
      toast.success('Cập nhật hồ sơ thành công');
      dispatch(closeEditModal());
      refetch();
    } catch (err) {
      const errorMessage = err && typeof err === 'object' && 'data' in err && err.data && typeof err.data === 'object' && 'message' in err.data 
        ? String(err.data.message) 
        : 'Cập nhật hồ sơ thất bại';
      toast.error(errorMessage);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItemId) return;
    try {
      await deleteProfile(deletingItemId).unwrap();
      toast.success('Xóa hồ sơ thành công');
      dispatch(closeDeleteModal());
      refetch();
    } catch (err) {
      const errorMessage = err && typeof err === 'object' && 'data' in err && err.data && typeof err.data === 'object' && 'message' in err.data 
        ? String(err.data.message) 
        : 'Xóa hồ sơ thất bại';
      toast.error(errorMessage);
    }
  };

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between mb-6 items-center">
        <div>
          <h2 className="text-3xl font-bold">Quản lý hồ sơ bệnh nhân</h2>
          <p className="text-muted-foreground">Xem và chỉnh sửa thông tin hồ sơ</p>
        </div>
        <Button onClick={() => { resetForm(); dispatch(openCreateModal()); }}>
          <Plus className="mr-2 h-4 w-4" /> Thêm hồ sơ
        </Button>
      </div>

      <Input
        placeholder="Tìm kiếm..."
        value={searchTerm}
        onChange={(e) => dispatch(setSearchTerm(e.target.value))}
        className="mb-4 max-w-sm"
      />

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Họ tên</TableHead>
                <TableHead>Giới tính</TableHead>
                <TableHead>Ngày sinh</TableHead>
                <TableHead>Điện thoại</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {patientProfiles.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{p.user?.fullName || '-'}</TableCell>
                  <TableCell>{p.user?.gender || '-'}</TableCell>
                  <TableCell>{p.user?.dateOfBirth ? new Date(p.user.dateOfBirth).toLocaleDateString() : '-'}</TableCell>
                  <TableCell>{p.user?.phone || '-'}</TableCell>
                  <TableCell>{p.user?.email || '-'}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEditClick(p)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => dispatch(openDeleteModal(p.id))}>
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create / Edit Modal */}
      <Dialog
        open={isCreateModalOpen || isEditModalOpen}
        onOpenChange={(open) => !open && (isCreateModalOpen ? dispatch(closeCreateModal()) : dispatch(closeEditModal()))}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isCreateModalOpen ? 'Tạo mới hồ sơ' : 'Chỉnh sửa hồ sơ'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <InputField label="Họ tên" field="fullName" formData={formData} setFormData={setFormData} error={formErrors.fullName} />
            <InputField label="Ngày sinh" field="dateOfBirth" type="date" formData={formData} setFormData={setFormData} error={formErrors.dateOfBirth} />
            <div className="space-y-1">
              <Label htmlFor="gender">Giới tính</Label>
              <Select value={formData.gender} onValueChange={(value: GenderType) => setFormData({ ...formData, gender: value })}>
                <SelectTrigger><SelectValue placeholder="Chọn giới tính" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Nam">Nam</SelectItem>
                  <SelectItem value="Nữ">Nữ</SelectItem>
                  <SelectItem value="Khác">Khác</SelectItem>
                </SelectContent>
              </Select>
              {formErrors.gender && <span className="text-sm text-red-600">{formErrors.gender}</span>}
            </div>
            <InputField label="Điện thoại" field="phone" formData={formData} setFormData={setFormData} error={formErrors.phone} />
            <InputField label="Email" field="email" type="email" formData={formData} setFormData={setFormData} error={formErrors.email} />
            <InputField label="Địa chỉ" field="address" formData={formData} setFormData={setFormData} error={formErrors.address} />
            <InputField label="CCCD" field="idNumber" formData={formData} setFormData={setFormData} error={formErrors.idNumber} />
            <InputField label="Nghề nghiệp" field="occupation" formData={formData} setFormData={setFormData} />
            <InputField label="Số bảo hiểm y tế" field="insurance" formData={formData} setFormData={setFormData} />
            <InputField label="Dị ứng" field="allergies" formData={formData} setFormData={setFormData} />
            <InputField label="Bệnh mãn tính" field="chronicDiseases" formData={formData} setFormData={setFormData} />
            <InputField label="Tiền sử sản khoa" field="obstetricHistory" formData={formData} setFormData={setFormData} />
            <InputField label="Tiền sử phẫu thuật" field="surgicalHistory" formData={formData} setFormData={setFormData} />
            <InputField label="Tiền sử gia đình" field="familyHistory" formData={formData} setFormData={setFormData} />
            <InputField label="Tiền sử xã hội" field="socialHistory" formData={formData} setFormData={setFormData} />
            <InputField label="Tiền sử dùng thuốc" field="medicationHistory" formData={formData} setFormData={setFormData} />
            <div className="space-y-1">
              <Label htmlFor="ethnicity">Dân tộc</Label>
              <Select
                value={isOtherEthnicity ? 'Khác' : formData.ethnicity}
                onValueChange={(value) => {
                  setIsOtherEthnicity(value === 'Khác');
                  if (value !== 'Khác') setFormData({ ...formData, ethnicity: value });
                }}
              >
                <SelectTrigger><SelectValue placeholder="Chọn dân tộc" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Kinh">Kinh</SelectItem>
                  <SelectItem value="Khác">Khác</SelectItem>
                </SelectContent>
              </Select>
              {isOtherEthnicity && (
                <Input
                  placeholder="Nhập dân tộc"
                  value={formData.ethnicity === 'Kinh' ? '' : formData.ethnicity}
                  onChange={(e) => setFormData({ ...formData, ethnicity: e.target.value })}
                />
              )}
              {formErrors.ethnicity && <span className="text-sm text-red-600">{formErrors.ethnicity}</span>}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => dispatch(isCreateModalOpen ? closeCreateModal() : closeEditModal())}>Hủy</Button>
            <Button onClick={isCreateModalOpen ? handleCreateSubmit : handleUpdateSubmit}>
              {isCreateModalOpen ? 'Tạo' : 'Cập nhật'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={(open) => !open && dispatch(closeDeleteModal())}>
        <DialogContent>
          <DialogHeader><DialogTitle>Xóa hồ sơ</DialogTitle></DialogHeader>
          <p>Bạn có chắc chắn muốn xóa hồ sơ này?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => dispatch(closeDeleteModal())}>Hủy</Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>Xóa</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// InputField Component
interface InputFieldProps {
  label: string;
  field: keyof PatientProfileForm;
  formData: PatientProfileForm;
  setFormData: React.Dispatch<React.SetStateAction<PatientProfileForm>>;
  type?: string;
  error?: string;
}

const InputField = ({ label, field, formData, setFormData, type = 'text', error }: InputFieldProps) => (
  <div className="space-y-1">
    <Label htmlFor={field}>{label}</Label>
    <Input
      id={field}
      type={type}
      value={formData[field] || ''}
      onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
    />
    {error && <span className="text-sm text-red-600">{error}</span>}
  </div>
);
