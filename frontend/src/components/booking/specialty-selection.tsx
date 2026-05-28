"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Badge } from "../ui/badge"
import { useGetSpecialtiesQuery, useGetSpecialtiesByHospitalIdQuery } from "@/services/specialtyService"
import { useGetDoctorByIdQuery } from "@/services/doctorService" 
import { Specialty } from "@/services/doctorService"
import { Search as SearchIcon, Loader2 } from "lucide-react"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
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
  'Tim mạch':                { icon: faHeartPulse,       colorClass: 'text-red-400' },
  'Da liễu':                 { icon: faLayerGroup,       colorClass: 'text-green-400' },
  'Nhi khoa':                 { icon: faChild,            colorClass: 'text-blue-400' },
  'Thần kinh':                { icon: faBrain,            colorClass: 'text-purple-400' },
  'Ung bướu':                 { icon: faRibbon,           colorClass: 'text-amber-400' },
  'Chấn thương chỉnh hình':    { icon: faBone,             colorClass: 'text-orange-400' },
  'Mắt':                      { icon: faEye,              colorClass: 'text-sky-400' },
  'Nha khoa':                 { icon: faTooth,            colorClass: 'text-yellow-400' },
  'Phụ sản':                  { icon: faPersonPregnant,   colorClass: 'text-pink-400' },
  'Tiết niệu':                { icon: faDroplet,          colorClass: 'text-cyan-400' },
  'Tiêu hoá':                 { icon: faBacteria,         colorClass: 'text-violet-400' },
  'Nội tiết':                 { icon: faVial,             colorClass: 'text-teal-400' },
  'Hô hấp':                    { icon: faLungs,            colorClass: 'text-emerald-400' },
  'Tâm thần':                 { icon: faHeadSideVirus,    colorClass: 'text-slate-500' },
  'Xương khớp - miễn dịch':   { icon: faJoint,            colorClass: 'text-slate-400' },
  'Tổng quát':                { icon: faStethoscope,      colorClass: 'text-gray-400' },
  'Ngoại tổng quát':          { icon: faUserDoctor,       colorClass: 'text-gray-400' },
  'Nội tổng quát':            { icon: faNotesMedical,     colorClass: 'text-gray-400' },
  'Tai Mũi Họng':              { icon: faEarListen,        colorClass: 'text-orange-400' },
  'Huyết học':                { icon: faDroplet,          colorClass: 'text-rose-400' },
  'Chẩn đoán hình ảnh':       { icon: faXRay,             colorClass: 'text-violet-400' },
};

const defaultDetails = {
  icon: faCircleQuestion,
  colorClass: 'text-gray-400'
};

export interface SpecialtySelectionProps {
  data: {
    service: 'specialty' | 'doctor' | 'hospital'; 
    hospitalId?: number;
    specialtyId?: number;
    doctorId?: number;
  };
  onNext: (data: { specialtyId: number; specialtyDetail?: Specialty }) => void;
  onBack: () => void;
  canGoBack: boolean;
}

export function SpecialtySelection({ data, onNext, onBack, canGoBack }: SpecialtySelectionProps) {
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState<number | null>(data.specialtyId || null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 6;

  const isHospitalFlow = data.service === 'hospital' && !!data.hospitalId;
  const isDoctorFlow = data.service === 'doctor' && !!data.doctorId;

  const { 
    data: doctorData, 
    isLoading: isLoadingDoctor, 
    isSuccess: isDoctorSuccess,
    isError: isDoctorError,
  } = useGetDoctorByIdQuery(data.doctorId!, {
    skip: !isDoctorFlow, // Chỉ gọi khi isDoctorFlow là true
  });

      // Doctor data loaded

  // Hook này sẽ được gọi nếu đây là luồng "Đặt khám theo chuyên khoa"
  const { 
    data: specialtyData, 
    isLoading: isLoadingAll, 
    isError: isErrorAll
  } = useGetSpecialtiesQuery({ 
    limit, 
    page: currentPage,
    search: searchTerm 
  }, { 
    skip: isHospitalFlow
  });

  // Hook này sẽ được gọi nếu đây là luồng "Đặt khám theo bệnh viện"
  const { 
    data: hospitalSpecialtiesData, 
    isLoading: isLoadingHospital, 
    isError: isErrorHospital 
  } = useGetSpecialtiesByHospitalIdQuery({
    hospitalId: data.hospitalId!,
    limit,
    page: currentPage,
    search: searchTerm
  }, {
    skip: !isHospitalFlow // Bỏ qua nếu KHÔNG phải là luồng theo bệnh viện
  });

  const isLoading = isLoadingAll || isLoadingHospital || (isDoctorFlow && isLoadingDoctor);
  const isError = isErrorAll || isErrorHospital || isDoctorError;
  
  // Lấy dữ liệu từ hook tương ứng với luồng hiện tại
  const responseData = isHospitalFlow ? hospitalSpecialtiesData : specialtyData;
  const specialties = responseData?.data || [];
  const totalPages = responseData?.meta.totalPages || 1;
      // Specialties loaded

  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [searchTerm]);

  useEffect(() => {
    if (isDoctorFlow && isDoctorSuccess && doctorData) {
        const specialtyInfo = doctorData.data.specialty;
        const specialtyId = specialtyInfo.specialtyId;
        if (specialtyInfo && specialtyId) {
            console.log(`Doctor flow: Auto-selecting specialtyId: ${specialtyId}`);
            onNext({
                ...data,
                specialtyId,
                specialtyDetail: specialtyInfo,
            });
        } else {
            console.error("Doctor details fetched but no specialty info found.", doctorData);
            onBack?.();
        }
    }
  }, [isDoctorFlow, isDoctorSuccess, doctorData, onNext, data, onBack]);

  const handleNext = () => {
    if (selectedSpecialtyId) {
      const specialtyDetail = specialties.find((s: Specialty) => Number(s.specialtyId) === selectedSpecialtyId);
      onNext({ specialtyId: selectedSpecialtyId, specialtyDetail: specialtyDetail  });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-10 min-h-[400px]">
        <Loader2 className="mr-2 h-8 w-8 animate-spin text-primary" />
        <p>
            {isDoctorFlow 
                ? "Đang lấy thông tin bác sĩ..." 
                : "Đang tải danh sách chuyên khoa..."}
        </p>
      </div>
    );
  }

  if (isError) {
    return <p className="p-4 text-red-500">Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại sau.</p>;
  }

  if (isDoctorFlow) {
    return null; 
  }
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Chọn chuyên khoa</CardTitle>
        <div className="relative mt-2">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm theo tên hoặc mô tả..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 min-h-[420px]">
          {specialties.length > 0 ? (
            specialties.map((specialty: Specialty) => {
              const details = specialtyDetailsMap[specialty.name.trim()] || defaultDetails;
              const { icon, colorClass } = details;

              return (
                <Card
                  key={specialty.specialtyId}
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    selectedSpecialtyId === specialty.specialtyId ? "ring-2 ring-primary" : "hover:ring-1 hover:ring-primary/50"
                  }`}
                  onClick={() => setSelectedSpecialtyId(specialty.specialtyId)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0 w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center">
                        <FontAwesomeIcon
                          icon={icon}
                          className={`text-3xl ${colorClass}`}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-base mb-1">{specialty.name}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">{specialty.description}</p>
                        <Badge variant="secondary" className="text-xs">
                          {specialty.doctorCount} bác sĩ
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="col-span-full flex items-center justify-center">
              <p className="text-muted-foreground">Không tìm thấy chuyên khoa phù hợp.</p>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage > 1) setCurrentPage(currentPage - 1);
                  }}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
              <PaginationItem className="font-medium text-sm">
                Trang {currentPage} / {totalPages}
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                  }}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}

        <div className="flex justify-between pt-6 border-t">
          <Button variant="outline" onClick={onBack} disabled={!canGoBack}>
            Quay lại
          </Button>
          <Button onClick={handleNext} disabled={!selectedSpecialtyId} size="lg">
            Tiếp tục
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}