'use client';

import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import {
  useGetHospitalsQuery,
  useCreateHospitalMutation,
  useUpdateHospitalMutation,
  useDeleteHospitalMutation,
} from '@/services/adminService';
import {
  useCreateHospitalWithMediaMutation,
  useUpdateHospitalWithMediaMutation,
  useGetAllHospitalsQuery,
} from '@/services/hospitalService';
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { GoongMapAddressPicker, searchGoongAddress, getGoongPlaceDetails } from '@/components/ui/goong-map';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Hospital,
  Globe,
  Building,
  X,
  Image as ImageIcon,
  Calendar,
  Clock,
  Star,
  Users,
  Bed,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserNurse } from '@fortawesome/free-solid-svg-icons';

interface HospitalType {
  id: number;
  name: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  type: string;
  description?: string;
  imageUrl?: string;
  logo?: string;
  establishYear?: number;
  workScheduling?: string;
  latitude?: number;
  longitude?: number;
  gallery?: string;
  rating?: number;
  totalBeds?: number;
  totalDoctors?: number;
  totalNurses?: number;
  verified?: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CreateHospitalForm {
  name: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  type: string;
  description: string;
  establishYear: number;
  workScheduling: string;
  logo: string;
  latitude?: number;
  longitude?: number;
  totalBeds?: number;
  totalNurses?: number;
  rating?: number;
  verified?: boolean;
}

interface HospitalData {
  hospitalId?: number;
  id?: number;
  name: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  type: string;
  description?: string;
  imageUrl?: string;
  logo?: string;
  establishYear?: number;
  workScheduling?: string;
  latitude?: number;
  longitude?: number;
  gallery?: string;
  rating?: number;
  totalBeds?: number;
  totalDoctors?: number;
  totalNurses?: number;
  verified?: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function HospitalsPage() {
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

  const [formData, setFormData] = useState<CreateHospitalForm>({
    name: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    type: '',
    description: '',
    establishYear: new Date().getFullYear(),
    workScheduling: '',
    logo: '',
    latitude: undefined,
    longitude: undefined,
    totalBeds: undefined,
    totalNurses: undefined,
    rating: undefined,
    verified: true,
  });

  // Map and location states
  const [showMapModal, setShowMapModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{
    address: string;
    latitude: number;
    longitude: number;
  } | null>(null);

  // File upload states
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [imageType, setImageType] = useState<'exterior' | 'interior' | 'facility' | 'equipment'>('facility');

  // Use only hospital service for consistent data
  const { data: hospitalServiceData, isLoading } = useGetAllHospitalsQuery({
    page: currentPage,
    limit: itemsPerPage,
  });

  const [createHospital, { isLoading: isCreating }] = useCreateHospitalMutation();
  const [updateHospital, { isLoading: isUpdating }] = useUpdateHospitalMutation();
  const [deleteHospital, { isLoading: isDeleting }] = useDeleteHospitalMutation();
  
  // New mutations for combined operations
  const [createHospitalWithMedia, { isLoading: isCreatingWithMedia }] = useCreateHospitalWithMediaMutation();
  const [updateHospitalWithMedia, { isLoading: isUpdatingWithMedia }] = useUpdateHospitalWithMediaMutation();

  const hospitals: HospitalType[] = (hospitalServiceData?.data || []).map(hospital => ({
    ...hospital,
    id: hospital.hospitalId || 0,
    createdAt: hospital.createdAt || '',
    updatedAt: hospital.updatedAt || '',
  }));


  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      phone: '',
      email: '',
      website: '',
      type: '',
      description: '',
      establishYear: new Date().getFullYear(),
      workScheduling: '',
      logo: '',
      latitude: undefined,
      longitude: undefined,
      totalBeds: undefined,
      totalNurses: undefined,
      rating: undefined,
      verified: true,
    });
    setLogoFile(null);
    setGalleryFiles([]);
    setImageType('facility');
  };

  const handleCreateClick = () => {
    resetForm();
    dispatch(openCreateModal());
  };

  const handleEditClick = (hospital: HospitalType) => {
    setFormData({
      name: hospital.name,
      address: hospital.address,
      phone: hospital.phone,
      email: hospital.email,
      website: hospital.website || '',
      type: hospital.type,
      description: hospital.description || '',
      establishYear: hospital.establishYear || new Date().getFullYear(),
      workScheduling: hospital.workScheduling || '',
      logo: hospital.logo || hospital.imageUrl || '',
      latitude: hospital.latitude,
      longitude: hospital.longitude,
      totalBeds: hospital.totalBeds,
      totalNurses: hospital.totalNurses,
      rating: hospital.rating,
      verified: hospital.verified,
    });
    
    // Reset file states
    setLogoFile(null);
    setGalleryFiles([]);
    setImageType('facility');
    
    // Set location if exists
    if (hospital.latitude && hospital.longitude) {
      setSelectedLocation({
        address: hospital.address,
        latitude: hospital.latitude,
        longitude: hospital.longitude,
      });
    } else {
      setSelectedLocation(null);
    }
    
    dispatch(openEditModal(hospital));
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Vui lòng chọn file hình ảnh!');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Kích thước file không được vượt quá 5MB!');
        return;
      }
      setLogoFile(file);
    }
  };

  const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        toast.error(`File ${file.name} không phải là hình ảnh!`);
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`File ${file.name} vượt quá 5MB!`);
        return false;
      }
      return true;
    });

    if (galleryFiles.length + validFiles.length > 5) {
      toast.error('Chỉ được tải lên tối đa 5 ảnh gallery!');
      return;
    }

    setGalleryFiles(prev => [...prev, ...validFiles]);
  };

  const removeGalleryFile = (index: number) => {
    setGalleryFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Search address using Goong API
  const searchAddress = async (query: string) => {
    if (!query.trim()) return;
    
    try {
      const predictions = await searchGoongAddress(query);
      
      if (predictions.length > 0) {
        const firstResult = predictions[0];
        
        // Get place details for coordinates
        const placeDetails = await getGoongPlaceDetails(firstResult.place_id);
        
        if (placeDetails?.geometry?.location) {
          const location = {
            address: firstResult.description,
            latitude: placeDetails.geometry.location.lat,
            longitude: placeDetails.geometry.location.lng
          };
          setSelectedLocation(location);
          setFormData(prev => ({
            ...prev,
            address: location.address,
            latitude: location.latitude,
            longitude: location.longitude,
          }));
          toast.success(`Đã tìm thấy: ${location.address}`);
        } else {
          toast.error('Không thể lấy tọa độ của địa chỉ');
        }
      } else {
        toast.error('Không tìm thấy địa chỉ');
      }
    } catch {
      console.error('Search error occurred');
      toast.error('Lỗi khi tìm kiếm địa chỉ');
    }
  };

  const handleCreateSubmit = async () => {
    // Form data prepared for submission
    
    try {
      // Convert form data to match backend CreateHospital DTO
      const hospitalPayload = {
        name: formData.name,
        address: formData.address,
        phone: formData.phone,
        email: formData.email,
        description: formData.description || 'Mô tả bệnh viện', // Required field
        establishYear: formData.establishYear,
        type: formData.type,
        logo: formData.logo || 'https://via.placeholder.com/150', // Required field
        workScheduling: formData.workScheduling,
        website: formData.website || undefined,
        latitude: formData.latitude,
        longitude: formData.longitude,
      };
      
      // Hospital payload prepared
      
      let result;
      
      if (logoFile || galleryFiles.length > 0) {
        // Using createHospitalWithMedia endpoint (with files)
        // Use new combined endpoint if files are provided
        result = await createHospitalWithMedia({
          hospitalData: hospitalPayload,
          logoFile: logoFile || undefined,
          galleryFiles: galleryFiles.length > 0 ? galleryFiles : undefined,
          imageType,
        }).unwrap();
              } else {
          // Using original createHospital endpoint (no files)
        // Use original endpoint if no files
        result = await createHospital(hospitalPayload).unwrap();
      }
      
              // Hospital creation result received
      
      // Check if result is valid
      if (result && result.data) {
                  // Hospital created successfully
        toast.success('Bệnh viện đã được tạo thành công!');
        
        dispatch(closeCreateModal());
        resetForm();
      } else {
                  // Unexpected response format
        toast.warning('Bệnh viện có thể đã được tạo nhưng response không như mong đợi. Vui lòng kiểm tra danh sách.');
        dispatch(closeCreateModal());
        resetForm();
      }
    } catch {
      console.error('Create hospital error occurred');
      toast.error('Có lỗi xảy ra khi tạo bệnh viện');
    }
  };

  const handleUpdateSubmit = async () => {
    if (!editingItem) return;

    try {
      if (logoFile || galleryFiles.length > 0) {
        // Use new combined endpoint if files are provided
        await updateHospitalWithMedia({
          hospitalId: editingItem.id,
          hospitalData: formData,
          logoFile: logoFile || undefined,
          galleryFiles: galleryFiles.length > 0 ? galleryFiles : undefined,
          imageType,
        }).unwrap();
      } else {
        // Use original endpoint if no files
        await updateHospital({
          id: editingItem.id,
          data: formData,
        }).unwrap();
      }
      
      toast.success('Bệnh viện đã được cập nhật thành công!');
      dispatch(closeEditModal());
      resetForm();
    } catch {
      console.error('Update hospital error occurred');
      toast.error('Có lỗi xảy ra khi cập nhật bệnh viện!');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItemId) return;
    try {
      await deleteHospital(deletingItemId).unwrap();
      toast.success('Bệnh viện đã được xóa thành công!');
      dispatch(closeDeleteModal());
    } catch {
      toast.error('Có lỗi xảy ra khi xóa bệnh viện!');
    }
  };

  const getTypeBadge = (type: string) => {
    const typeColors: { [key: string]: string } = {
      'Công lập': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'Tư nhân': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'Quốc tế': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    };

    return (
      <Badge variant="secondary" className={typeColors[type] || ''}>
        {type}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gradient">Quản lý Bệnh viện</h1>
          <p className="text-muted-foreground">
            Quản lý thông tin các bệnh viện và cơ sở y tế trong hệ thống
          </p>
        </div>
        <Button
          onClick={handleCreateClick}
          className="bg-primary hover:bg-primary/90"
        >
          <Plus className="h-4 w-4 mr-2" />
          Thêm bệnh viện mới
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng bệnh viện</CardTitle>
            <Hospital className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{hospitalServiceData?.meta?.total || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Công lập</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {hospitals.filter(h => h.type === 'Công lập').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tư nhân</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {hospitals.filter(h => h.type === 'Tư nhân').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quốc tế</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {hospitals.filter(h => h.type === 'Quốc tế').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm bệnh viện..."
                value={searchTerm}
                onChange={(e) => dispatch(setSearchTerm(e.target.value))}
                className="pl-10 w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bệnh viện</TableHead>
                <TableHead>Thông tin</TableHead>
                <TableHead>Địa chỉ</TableHead>
                <TableHead>Media</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hospitals.map((hospital: HospitalType) => (
                <TableRow key={hospital.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <div className="h-12 w-12 rounded-lg overflow-hidden bg-primary/10 flex items-center justify-center">
                        {hospital.logo || hospital.imageUrl ? (
                          <img 
                            src={hospital.logo || hospital.imageUrl} 
                            alt={hospital.name}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = '';
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                        ) : null}
                        <Hospital className={`h-6 w-6 text-primary ${hospital.logo || hospital.imageUrl ? 'hidden' : ''}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-medium truncate">{hospital.name}</div>
                        <div className="flex items-center space-x-3 mt-1">
                          {getTypeBadge(hospital.type)}
                          {hospital.verified && (
                            <Badge variant="outline" className="text-green-600 border-green-200">
                              <Star className="h-3 w-3 mr-1" />
                              Verified
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm flex items-center">
                        <Mail className="h-3 w-3 mr-1 text-muted-foreground" />
                        <span className="truncate">{hospital.email}</span>
                      </div>
                      <div className="text-sm flex items-center">
                        <Phone className="h-3 w-3 mr-1 text-muted-foreground" />
                        {hospital.phone}
                      </div>
                      {hospital.establishYear && (
                        <div className="text-sm flex items-center">
                          <Calendar className="h-3 w-3 mr-1 text-muted-foreground" />
                          {hospital.establishYear}
                        </div>
                      )}
                      {hospital.rating && (
                        <div className="text-sm flex items-center">
                          <Star className="h-3 w-3 mr-1 text-yellow-500" />
                          {hospital.rating.toFixed(1)}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-start text-sm">
                        <MapPin className="h-3 w-3 mr-1 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <span className="max-w-xs truncate">{hospital.address}</span>
                      </div>
                      {hospital.workScheduling && (
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Clock className="h-3 w-3 mr-1" />
                          <span className="truncate">{hospital.workScheduling}</span>
                        </div>
                      )}
                      {hospital.website && (
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Globe className="h-3 w-3 mr-1" />
                          <a href={hospital.website} target="_blank" rel="noopener noreferrer" 
                             className="truncate hover:text-primary">
                            {hospital.website}
                          </a>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-2">
                      {/* Gallery preview */}
                      {hospital.gallery && (() => {
                        try {
                          const galleryUrls = JSON.parse(hospital.gallery);
                          return galleryUrls.length > 0 ? (
                            <div className="flex items-center space-x-1">
                              <ImageIcon className="h-3 w-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                {galleryUrls.length} ảnh
                              </span>
                              <div className="flex space-x-1">
                                {galleryUrls.slice(0, 3).map((url: string, idx: number) => (
                                  <img 
                                    key={idx}
                                    src={url} 
                                    alt={`Gallery ${idx}`}
                                    className="h-6 w-6 rounded object-cover"
                                  />
                                ))}
                                {galleryUrls.length > 3 && (
                                  <div className="h-6 w-6 rounded bg-gray-100 flex items-center justify-center">
                                    <span className="text-xs">+{galleryUrls.length - 3}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : null;
                        } catch {
                          return null;
                        }
                      })()}
                      
                      {/* Stats */}
                      <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                        {hospital.totalBeds != null && (
                          <div className="flex items-center">
                            <Bed className="h-3 w-3 mr-1" />
                            {hospital.totalBeds}
                          </div>
                        )}
                        {hospital.totalDoctors != null && (
                          <div className="flex items-center">
                            <Users className="h-3 w-3 mr-1" />
                            {hospital.totalDoctors}
                          </div>
                        )}
                        {typeof hospital.totalNurses === 'number' && (
                          <div className="flex items-center">
                            <FontAwesomeIcon icon={faUserNurse} />
                            {hospital.totalNurses}
                          </div>
                        )}

                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditClick(hospital)}
                        title="Chỉnh sửa"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => dispatch(openDeleteModal(hospital.id))}
                        className="text-red-600 hover:text-red-700"
                        title="Xóa"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {hospitalServiceData?.meta && hospitalServiceData.meta.totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t">
          <div className="text-sm text-muted-foreground">
            Hiển thị {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, hospitalServiceData.meta.total)} trong số {hospitalServiceData.meta.total} bệnh viện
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
              Trang {currentPage} / {hospitalServiceData?.meta?.totalPages || 1}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => dispatch(setCurrentPage(currentPage + 1))}
                              disabled={currentPage === (hospitalServiceData?.meta?.totalPages || 1) || isLoading}
            >
              Trang sau
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Create Hospital Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={(open) => !open && dispatch(closeCreateModal())}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Thêm bệnh viện mới</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Tên bệnh viện *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nhập tên bệnh viện"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Loại hình *</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn loại hình" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Công lập">Công lập</SelectItem>
                    <SelectItem value="Tư nhân">Tư nhân</SelectItem>
                    <SelectItem value="Quốc tế">Quốc tế</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Số điện thoại *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Nhập số điện thoại"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Nhập email"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Địa chỉ *</Label>
              <div className="flex space-x-2">
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Nhập địa chỉ"
                  required
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowMapModal(true)}
                  className="px-3"
                >
                  <MapPin className="h-4 w-4" />
                </Button>
              </div>
              {selectedLocation && (
                <div className="text-sm text-muted-foreground">
                  📍 {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="establishYear">Năm thành lập *</Label>
                <Input
                  id="establishYear"
                  type="number"
                  value={formData.establishYear}
                  onChange={(e) => setFormData({ ...formData, establishYear: parseInt(e.target.value) || new Date().getFullYear() })}
                  placeholder="Năm thành lập"
                  min="1900"
                  max={new Date().getFullYear()}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="workScheduling">Giờ làm việc *</Label>
              <Input
                id="workScheduling"
                value={formData.workScheduling}
                onChange={(e) => setFormData({ ...formData, workScheduling: e.target.value })}
                placeholder="VD: 7:00 - 17:00, Thứ 2 - Chủ nhật"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Mô tả</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Nhập mô tả về bệnh viện"
                rows={3}
              />
            </div>

            {/* Hospital Capacity & Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="totalBeds">Số giường bệnh</Label>
                <Input
                  id="totalBeds"
                  type="number"
                  value={formData.totalBeds || ''}
                  onChange={(e) => setFormData({ ...formData, totalBeds: e.target.value ? parseInt(e.target.value) : undefined })}
                  placeholder="Số giường bệnh"
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="totalNurses">Số y tá</Label>
                <Input
                  id="totalNurses"
                  type="number"
                  value={formData.totalNurses || ''}
                  onChange={(e) => setFormData({ ...formData, totalNurses: e.target.value ? parseInt(e.target.value) : undefined })}
                  placeholder="Số y tá"
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rating">Đánh giá (1-5)</Label>
                <Input
                  id="rating"
                  type="number"
                  step="0.1"
                  value={formData.rating || ''}
                  onChange={(e) => setFormData({ ...formData, rating: e.target.value ? parseFloat(e.target.value) : undefined })}
                  placeholder="Đánh giá"
                  min="1"
                  max="5"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="verified"
                checked={formData.verified || false}
                onChange={(e) => setFormData({ ...formData, verified: e.target.checked })}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="verified">Bệnh viện đã được xác minh</Label>
            </div>

            {/* File Upload Section */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-lg font-semibold">Hình ảnh</h3>
              
              {/* Logo Upload */}
              <div className="space-y-2">
                <Label htmlFor="logo">Logo bệnh viện</Label>
                <div className="flex items-center space-x-4">
                  <Input
                    id="logo"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                  />
                  {logoFile && (
                    <div className="flex items-center space-x-2">
                      <ImageIcon className="h-4 w-4" />
                      <span className="text-sm">{logoFile.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setLogoFile(null)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Gallery Upload */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="gallery">Ảnh gallery (tối đa 5 ảnh)</Label>
                  <Select value={imageType} onValueChange={(value: 'exterior' | 'interior' | 'facility' | 'equipment') => setImageType(value)}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Loại ảnh" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="exterior">Ngoại thất</SelectItem>
                      <SelectItem value="interior">Nội thất</SelectItem>
                      <SelectItem value="facility">Cơ sở vật chất</SelectItem>
                      <SelectItem value="equipment">Thiết bị</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Input
                  id="gallery"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryChange}
                  className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-secondary file:text-secondary-foreground hover:file:bg-secondary/90"
                />
                
                {/* Gallery Files Preview */}
                {galleryFiles.length > 0 && (
                  <div className="space-y-2">
                    <Label>Ảnh đã chọn:</Label>
                    <div className="flex flex-wrap gap-2">
                      {galleryFiles.map((file, index) => (
                        <div key={index} className="flex items-center space-x-2 bg-secondary p-2 rounded">
                          <ImageIcon className="h-4 w-4" />
                          <span className="text-sm truncate max-w-[100px]">{file.name}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeGalleryFile(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => dispatch(closeCreateModal())}>
              Hủy
            </Button>
            <Button 
              onClick={handleCreateSubmit} 
              disabled={isCreating || isCreatingWithMedia}
              className="min-w-[120px]"
            >
              {(isCreating || isCreatingWithMedia) ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Đang tạo...</span>
                </div>
              ) : (
                'Tạo bệnh viện'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Hospital Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={(open) => !open && dispatch(closeEditModal())}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa bệnh viện</DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-6 py-4">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Tên bệnh viện *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nhập tên bệnh viện"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-type">Loại hình *</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn loại hình" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Công lập">Công lập</SelectItem>
                    <SelectItem value="Tư nhân">Tư nhân</SelectItem>
                    <SelectItem value="Quốc tế">Quốc tế</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Số điện thoại *</Label>
                <Input
                  id="edit-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Nhập số điện thoại"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Nhập email"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-address">Địa chỉ *</Label>
              <div className="flex space-x-2">
                <Input
                  id="edit-address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Nhập địa chỉ"
                  required
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowMapModal(true)}
                  className="px-3"
                >
                  <MapPin className="h-4 w-4" />
                </Button>
              </div>
              {selectedLocation && (
                <div className="text-sm text-muted-foreground">
                  📍 {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-website">Website</Label>
                <Input
                  id="edit-website"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-establishYear">Năm thành lập *</Label>
                <Input
                  id="edit-establishYear"
                  type="number"
                  value={formData.establishYear}
                  onChange={(e) => setFormData({ ...formData, establishYear: parseInt(e.target.value) || new Date().getFullYear() })}
                  placeholder="Năm thành lập"
                  min="1900"
                  max={new Date().getFullYear()}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-workScheduling">Giờ làm việc *</Label>
              <Input
                id="edit-workScheduling"
                value={formData.workScheduling}
                onChange={(e) => setFormData({ ...formData, workScheduling: e.target.value })}
                placeholder="VD: 7:00 - 17:00, Thứ 2 - Chủ nhật"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Mô tả</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Nhập mô tả về bệnh viện"
                rows={3}
              />
            </div>

            {/* Hospital Capacity & Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-totalBeds">Số giường bệnh</Label>
                <Input
                  id="edit-totalBeds"
                  type="number"
                  value={formData.totalBeds || ''}
                  onChange={(e) => setFormData({ ...formData, totalBeds: e.target.value ? parseInt(e.target.value) : undefined })}
                  placeholder="Số giường bệnh"
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-totalNurses">Số y tá</Label>
                <Input
                  id="edit-totalNurses"
                  type="number"
                  value={formData.totalNurses || ''}
                  onChange={(e) => setFormData({ ...formData, totalNurses: e.target.value ? parseInt(e.target.value) : undefined })}
                  placeholder="Số y tá"
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-rating">Đánh giá (1-5)</Label>
                <Input
                  id="edit-rating"
                  type="number"
                  step="0.1"
                  value={formData.rating || ''}
                  onChange={(e) => setFormData({ ...formData, rating: e.target.value ? parseFloat(e.target.value) : undefined })}
                  placeholder="Đánh giá"
                  min="1"
                  max="5"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="edit-verified"
                checked={formData.verified || false}
                onChange={(e) => setFormData({ ...formData, verified: e.target.checked })}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="edit-verified">Bệnh viện đã được xác minh</Label>
            </div>

            {/* Current Images Display */}
            {editingItem && (
              <div className="space-y-4 border-t pt-4">
                <h3 className="text-lg font-semibold">Hình ảnh hiện tại</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Current Logo */}
                  {(editingItem.logo || editingItem.imageUrl) && (
                    <div className="space-y-2">
                      <Label>Logo hiện tại</Label>
                      <div className="w-32 h-32 border rounded-lg overflow-hidden">
                        <img 
                          src={editingItem.logo || editingItem.imageUrl} 
                          alt="Current logo"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                  
                  {/* Current Gallery */}
                  {editingItem.gallery && (() => {
                    try {
                      const galleryUrls = JSON.parse(editingItem.gallery);
                      return galleryUrls.length > 0 ? (
                        <div className="space-y-2">
                          <Label>Gallery hiện tại ({galleryUrls.length} ảnh)</Label>
                          <div className="grid grid-cols-3 gap-2">
                            {galleryUrls.slice(0, 6).map((url: string, idx: number) => (
                              <img 
                                key={idx}
                                src={url} 
                                alt={`Gallery ${idx}`}
                                className="w-full h-20 object-cover rounded border"
                              />
                            ))}
                          </div>
                        </div>
                      ) : null;
                    } catch {
                      return null;
                    }
                  })()}
                </div>
              </div>
            )}

            {/* File Upload Section */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-lg font-semibold">Cập nhật hình ảnh</h3>
              
              {/* Logo Upload */}
              <div className="space-y-2">
                <Label htmlFor="edit-logo">Logo mới (thay thế logo hiện tại)</Label>
                <div className="flex items-center space-x-4">
                  <Input
                    id="edit-logo"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                  />
                  {logoFile && (
                    <div className="flex items-center space-x-2">
                      <ImageIcon className="h-4 w-4" />
                      <span className="text-sm">{logoFile.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setLogoFile(null)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Gallery Upload */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="edit-gallery">Ảnh gallery mới (tối đa 5 ảnh)</Label>
                  <Select value={imageType} onValueChange={(value: 'exterior' | 'interior' | 'facility' | 'equipment') => setImageType(value)}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Loại ảnh" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="exterior">Ngoại thất</SelectItem>
                      <SelectItem value="interior">Nội thất</SelectItem>
                      <SelectItem value="facility">Cơ sở vật chất</SelectItem>
                      <SelectItem value="equipment">Thiết bị</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Input
                  id="edit-gallery"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryChange}
                  className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-secondary file:text-secondary-foreground hover:file:bg-secondary/90"
                />
                
                {/* Gallery Files Preview */}
                {galleryFiles.length > 0 && (
                  <div className="space-y-2">
                    <Label>Ảnh mới đã chọn:</Label>
                    <div className="flex flex-wrap gap-2">
                      {galleryFiles.map((file, index) => (
                        <div key={index} className="flex items-center space-x-2 bg-secondary p-2 rounded">
                          <ImageIcon className="h-4 w-4" />
                          <span className="text-sm truncate max-w-[100px]">{file.name}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeGalleryFile(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => dispatch(closeEditModal())}>
              Hủy
            </Button>
            <Button 
              onClick={handleUpdateSubmit} 
              disabled={isUpdating || isUpdatingWithMedia}
              className="min-w-[120px]"
            >
              {(isUpdating || isUpdatingWithMedia) ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Đang cập nhật...</span>
                </div>
              ) : (
                'Cập nhật'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Map Address Picker Modal */}
      <Dialog open={showMapModal} onOpenChange={setShowMapModal}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Chọn địa chỉ trên bản đồ</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tìm kiếm địa điểm</Label>
              <div className="flex space-x-2">
                <Input
                  placeholder="Nhập địa chỉ để tìm kiếm..."
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => searchAddress(formData.address)}
                >
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="h-96 border rounded-lg overflow-hidden">
              <GoongMapAddressPicker
                onLocationSelect={(location) => {
                  setSelectedLocation(location);
                  setFormData(prev => ({
                    ...prev,
                    address: location.address,
                    latitude: location.latitude,
                    longitude: location.longitude,
                  }));
                }}
                initialLocation={selectedLocation}
              />
            </div>
            
            {selectedLocation && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="font-medium">Địa chỉ đã chọn:</p>
                <p className="text-sm text-muted-foreground">{selectedLocation.address}</p>
                <p className="text-xs text-muted-foreground">
                  Tọa độ: {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
                </p>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowMapModal(false)}>
              Hủy
            </Button>
            <Button 
              onClick={() => setShowMapModal(false)}
              disabled={!selectedLocation}
            >
              Xác nhận
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={(open) => !open && dispatch(closeDeleteModal())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            Bạn có chắc chắn muốn xóa bệnh viện này? Hành động này không thể hoàn tác.
          </p>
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
  );
} 