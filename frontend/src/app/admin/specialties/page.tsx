'use client';

import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import {
  useGetSpecialtiesQuery,
  useCreateSpecialtyMutation,
  useUpdateSpecialtyMutation,
  useDeleteSpecialtyMutation,
} from '@/services/adminService';
import {
  openCreateModal,
  closeCreateModal,
  openEditModal,
  closeEditModal,
  openDeleteModal,
  closeDeleteModal,
  setSearchTerm,
  setCurrentPage,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Building2,
  MoreHorizontal,
  FolderKanban,
  ArrowUpDown,
  Users,
  Sparkles,
  Award,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { PaginationControls } from '@/components/appointment/components/PaginationControls';

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { IconDefinition } from "@fortawesome/fontawesome-svg-core"
import {
  faHeartPulse, faLayerGroup, faChild, faBrain, faRibbon, faBone, faEye, faTooth,
  faPersonPregnant, faDroplet, faBacteria, faVial, faLungs, faHeadSideVirus,
  faJoint, faStethoscope, faCircleQuestion, faUserDoctor, faNotesMedical,
  faEarListen, faXRay
} from "@fortawesome/free-solid-svg-icons"

const specialtyDetailsMap: Record<string, {
  icon: IconDefinition;
  colorClass: string;
}> = {
  'Tim mạch': { icon: faHeartPulse, colorClass: 'text-red-400' },
  'Da liễu': { icon: faLayerGroup, colorClass: 'text-green-400' },
  'Nhi khoa': { icon: faChild, colorClass: 'text-blue-400' },
  'Thần kinh': { icon: faBrain, colorClass: 'text-purple-400' },
  'Ung bướu': { icon: faRibbon, colorClass: 'text-amber-400' },
  'Chấn thương chỉnh hình': { icon: faBone, colorClass: 'text-orange-400' },
  'Mắt': { icon: faEye, colorClass: 'text-sky-400' },
  'Nha khoa': { icon: faTooth, colorClass: 'text-yellow-400' },
  'Phụ sản': { icon: faPersonPregnant, colorClass: 'text-pink-400' },
  'Tiết niệu': { icon: faDroplet, colorClass: 'text-cyan-400' },
  'Tiêu hoá': { icon: faBacteria, colorClass: 'text-violet-400' },
  'Nội tiết': { icon: faVial, colorClass: 'text-teal-400' },
  'Hô hấp': { icon: faLungs, colorClass: 'text-emerald-400' },
  'Tâm thần': { icon: faHeadSideVirus, colorClass: 'text-slate-500' },
  'Xương khớp - miễn dịch': { icon: faJoint, colorClass: 'text-slate-400' },
  'Tổng quát': { icon: faStethoscope, colorClass: 'text-gray-400' },
  'Ngoại tổng quát': { icon: faUserDoctor, colorClass: 'text-gray-400' },
  'Nội tổng quát': { icon: faNotesMedical, colorClass: 'text-gray-400' },
  'Tai Mũi Họng': { icon: faEarListen, colorClass: 'text-orange-400' },
  'Huyết học': { icon: faDroplet, colorClass: 'text-rose-400' },
  'Chẩn đoán hình ảnh': { icon: faXRay, colorClass: 'text-violet-400' },
};

const defaultSpecialtyDetails = {
    icon: faCircleQuestion,
    colorClass: 'text-gray-400'
};

interface Specialty {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  doctorCount?: number;
}

interface CreateSpecialtyForm {
  name: string;
  description: string;
}

type SortKey = 'name' | 'doctorCount';
type SortDirection = 'asc' | 'desc';

export default function SpecialtiesPage() {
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

  const [formData, setFormData] = useState<CreateSpecialtyForm>({
    name: '',
    description: '',
  });

  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({
    key: 'name',
    direction: 'asc',
  });

  const { data: specialtiesData, isLoading, refetch } = useGetSpecialtiesQuery({
    page: currentPage,
    limit: itemsPerPage,
  });

  const [createSpecialty, { isLoading: isCreating }] = useCreateSpecialtyMutation();
  const [updateSpecialty, { isLoading: isUpdating }] = useUpdateSpecialtyMutation();
  const [deleteSpecialty, { isLoading: isDeleting }] = useDeleteSpecialtyMutation();

  const specialties = useMemo(() => specialtiesData?.data || [], [specialtiesData?.data]);
  const totalCount = specialtiesData?.meta.total || 0;
  const totalPages = specialtiesData?.meta?.totalPages || 1;
  const meta = specialtiesData?.meta || { total: 0, totalPages: 1 };

  const stats = useMemo(() => {
    if (!specialties || specialties.length === 0) {
      return { newest: null, mostPopular: null };
    }
    const newest = specialties.reduce((latest, current) =>
      new Date(latest.createdAt) > new Date(current.createdAt) ? latest : current
    );
    const mostPopular = specialties.reduce((popular, current) =>
      (popular.doctorCount || 0) > (current.doctorCount || 0) ? popular : current
    );
    return { newest, mostPopular };
  }, [specialties]);

  const processedSpecialties = useMemo(() => {
    let filterableItems = [...specialties];

    if (searchTerm) {
      filterableItems = filterableItems.filter((specialty: Specialty) => {
        const searchLower = searchTerm.toLowerCase();
        const matchesName = specialty.name?.toLowerCase().includes(searchLower);
        const matchesDescription = specialty.description?.toLowerCase().includes(searchLower);
        return matchesName || matchesDescription;
      });
    }

    filterableItems.sort((a, b) => {
      let valA = a[sortConfig.key];
      let valB = b[sortConfig.key];
      if (valA === undefined || valA === null) valA = sortConfig.key === 'name' ? '' : 0;
      if (valB === undefined || valB === null) valB = sortConfig.key === 'name' ? '' : 0;
      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return filterableItems;
  }, [specialties, searchTerm, sortConfig]);

  const handleSort = (key: SortKey) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const resetForm = () => { setFormData({ name: '', description: '' }); };
  const handleCreateClick = () => { resetForm(); dispatch(openCreateModal()); };

  const handleEditClick = (specialty: Specialty) => {
    setFormData({ name: specialty.name, description: specialty.description || '' });
    dispatch(openEditModal(specialty));
  };

  const handleCreateSubmit = async () => {
    try {
      await createSpecialty(formData).unwrap();
      toast.success('Chuyên khoa đã được tạo thành công!');
      dispatch(closeCreateModal());
      resetForm();
      refetch();
    } catch (error) {
      const errorMessage = error && typeof error === 'object' && 'data' in error && error.data && typeof error.data === 'object' && 'message' in error.data 
        ? String(error.data.message) 
        : 'Có lỗi xảy ra khi tạo chuyên khoa!';
      toast.error(errorMessage);
    }
  };

  const handleUpdateSubmit = async () => {
    if (!editingItem) return;
    try {
      await updateSpecialty({ id: editingItem.id, data: formData }).unwrap();
      toast.success('Chuyên khoa đã được cập nhật thành công!');
      dispatch(closeEditModal());
      resetForm();
      refetch();
    } catch (error) {
      const errorMessage = error && typeof error === 'object' && 'data' in error && error.data && typeof error.data === 'object' && 'message' in error.data 
        ? String(error.data.message) 
        : 'Có lỗi xảy ra khi cập nhật chuyên khoa!';
      toast.error(errorMessage);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItemId) return;
    try {
      await deleteSpecialty(deletingItemId).unwrap();
      toast.success('Chuyên khoa đã được xóa thành công!');
      dispatch(closeDeleteModal());
      refetch();
    } catch (error) {
      const errorMessage = error && typeof error === 'object' && 'data' in error && error.data && typeof error.data === 'object' && 'message' in error.data 
        ? String(error.data.message) 
        : 'Có lỗi xảy ra khi xóa chuyên khoa!';
      toast.error(errorMessage);
    }
  };
  
  const isFormInvalid = formData.name.trim() === '';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bảng điều khiển Chuyên khoa</h1>
          <p className="text-muted-foreground mt-1">
            Tổng quan, quản lý và theo dõi hiệu quả các chuyên khoa.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card className="border-t-4 border-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tổng chuyên khoa</CardTitle>
              <Building2 className="h-5 w-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-800">{totalCount || 0}</div>
              <p className="text-xs text-muted-foreground">Chuyên khoa đang hoạt động</p>
            </CardContent>
          </Card>
          <Card className="border-t-4 border-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Chuyên khoa nổi bật</CardTitle>
              <Award className="h-5 w-5 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold truncate text-green-800">
                {stats.mostPopular?.name || 'Chưa có'}
              </div>
              <p className="text-xs text-muted-foreground">
                Có {stats.mostPopular?.doctorCount || 0} bác sĩ
              </p>
            </CardContent>
          </Card>
          <Card className="border-t-4 border-yellow-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Mới nhất</CardTitle>
              <Sparkles className="h-5 w-5 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold truncate text-yellow-800">
                {stats.newest?.name || 'Chưa có'}
              </div>
              <p className="text-xs text-muted-foreground">
                Tạo ngày {stats.newest ? new Date(stats.newest.createdAt).toLocaleDateString('vi-VN') : '...'}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm theo tên hoặc mô tả..."
                value={searchTerm}
                onChange={(e) => dispatch(setSearchTerm(e.target.value))}
                className="pl-10 w-full md:w-80"
              />
            </div>
            <Button onClick={handleCreateClick} className="w-full md:w-auto shadow-sm">
              <Plus className="h-4 w-4 mr-2" />
              Thêm chuyên khoa
            </Button>
          </div>

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort('name')}>
                      Chuyên khoa
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="hidden md:table-cell">Mô tả</TableHead>
                  <TableHead className="hidden sm:table-cell">
                    <Button variant="ghost" onClick={() => handleSort('doctorCount')}>
                      Số lượng bác sĩ
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {processedSpecialties.length > 0 ? (
                  processedSpecialties.map((specialty: Specialty) => {
                    const details = specialtyDetailsMap[specialty.name] || defaultSpecialtyDetails;
                    return (
                      <TableRow key={specialty.id} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="flex items-center space-x-4">
                            <div className="h-10 w-10 bg-secondary rounded-full flex items-center justify-center">
                              <FontAwesomeIcon
                                icon={details.icon}
                                className={`h-5 w-5 ${details.colorClass}`}
                              />
                            </div>
                            <div>
                              <div className="font-medium">{specialty.name}</div>
                              <div className="text-sm text-muted-foreground">
                                ID: {specialty.id}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell max-w-xs">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <p className="truncate text-sm text-muted-foreground">
                                {specialty.description || 'Không có mô tả'}
                              </p>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">{specialty.description}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Badge variant={(specialty.doctorCount || 0) > 0 ? "default" : "secondary"} className="flex items-center gap-2 w-fit">
                             <Users className="h-3.5 w-3.5" />
                             <span>{specialty.doctorCount || 0}</span>
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Mở menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEditClick(specialty)}>
                                <Edit2 className="h-4 w-4 mr-2" />
                                Chỉnh sửa
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => dispatch(openDeleteModal(specialty.id))}
                                className="text-red-600 focus:text-red-600"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Xóa
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-48 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <FolderKanban className="h-12 w-12 text-muted-foreground/50"/>
                        <div className="space-y-1">
                          <h3 className="font-semibold">Không tìm thấy chuyên khoa</h3>
                          <p className="text-sm text-muted-foreground">
                            Thử một từ khóa khác hoặc tạo chuyên khoa mới.
                          </p>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            {meta && meta.totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t">
                <div className="text-sm text-muted-foreground">
                  Hiển thị {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, meta.total)} trong số {meta.total} chuyên khoa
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
        </div>

        <Dialog
          open={isCreateModalOpen || isEditModalOpen}
          onOpenChange={(open) => {
            if (!open) {
              dispatch(closeCreateModal());
              dispatch(closeEditModal());
            }
          }}
        >
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {isEditModalOpen ? 'Chỉnh sửa Chuyên khoa' : 'Tạo Chuyên khoa mới'}
              </DialogTitle>
              <DialogDescription>
                {isEditModalOpen
                  ? 'Cập nhật thông tin cho chuyên khoa.'
                  : 'Điền thông tin dưới đây để thêm một chuyên khoa mới.'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Tên chuyên khoa</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ví dụ: Khoa Tim mạch"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Mô tả</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Nhập mô tả ngắn về chuyên khoa này."
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  dispatch(closeCreateModal());
                  dispatch(closeEditModal());
                }}
              >
                Hủy
              </Button>
              <Button
                onClick={isEditModalOpen ? handleUpdateSubmit : handleCreateSubmit}
                disabled={isCreating || isUpdating || isFormInvalid}
              >
                {isCreating ? 'Đang lưu...' : isUpdating ? 'Đang cập nhật...' : 'Lưu thay đổi'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isDeleteModalOpen} onOpenChange={(open) => !open && dispatch(closeDeleteModal())}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Bạn có chắc chắn không?</DialogTitle>
              <DialogDescription>
                Hành động này không thể hoàn tác. Chuyên khoa sẽ bị xóa vĩnh viễn.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => dispatch(closeDeleteModal())}>
                Hủy
              </Button>
              <Button variant="destructive" onClick={handleDeleteConfirm} disabled={isDeleting}>
                {isDeleting ? 'Đang xóa...' : 'Xóa'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}