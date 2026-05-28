"use client"

import { useState, useMemo, useEffect } from "react"

// UI Components
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { Star, MapPin, Loader2, Users, Award, ChevronRight } from "lucide-react"

// Services & Types
import { 
  useGetDoctorsBySpecialtyQuery,
  useFilterDoctorsQuery,
  useGetDoctorByIdQuery,
  Doctor,
  Schedule
} from "@/services/doctorService" 
import { BookingData, Appointment } from "@/services/appointmentService"

export interface DateTimeSelectionProps {
  data: BookingData;
  onNext: (data: Partial<BookingData>) => void;
  onBack: () => void
  canGoBack: boolean
}

const generateTimeRanges = (startTime: string, endTime: string, intervalMinutes: number): string[] => {
  const ranges: string[] = [];
  const start = new Date(`1970-01-01T${startTime}:00`);
  const end = new Date(`1970-01-01T${endTime}:00`);
  const formatTime = (date: Date): string => date.toTimeString().substring(0, 5);
  let currentSlotStart = new Date(start);

  while (currentSlotStart < end) {
    const formattedStart = formatTime(currentSlotStart);
    const currentSlotEnd = new Date(currentSlotStart);
    currentSlotEnd.setMinutes(currentSlotStart.getMinutes() + intervalMinutes);
    
    const finalSlotEnd = currentSlotEnd > end ? end : currentSlotEnd;
    const formattedEnd = formatTime(finalSlotEnd);
    
    ranges.push(`${formattedStart} - ${formattedEnd}`);
    currentSlotStart = currentSlotEnd;
  }
  return ranges;
};

export function DateTimeSelection({ data, onNext, onBack, canGoBack }: DateTimeSelectionProps) {
  const { specialtyId, hospitalId, service, doctorId } = data;

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(data.scheduledTime ? new Date(data.scheduledTime) : undefined);
  const [selectedTime, setSelectedTime] = useState<string>(
  data.scheduledTime 
    ? new Date(data.scheduledTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) 
    : ""
  );
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(data.doctorId || null);
  const limit = 2;

  const isDoctorFlow = service === 'doctor' && doctorId !== undefined;
  const isSpecialtyFlow = service === 'specialty' && specialtyId !== undefined;
  const isHospitalFlow = service === 'hospital' && hospitalId !== undefined;

  const { data: doctorData, isLoading: isLoadingDoctor, isError: isErrorDoctor } = useGetDoctorByIdQuery(
      doctorId!, { skip: !isDoctorFlow }
  );
  const { data: specialtyDoctorsData, isLoading: isLoadingSpecialty, isError: isErrorSpecialty } = useGetDoctorsBySpecialtyQuery(
    { specialtyId: specialtyId!, page: currentPage, limit }, { skip: !isSpecialtyFlow }
  );
  const { data: hospitalDoctorsData, isLoading: isLoadingHospital, isError: isErrorHospital } = useFilterDoctorsQuery(
  { hospitalId: hospitalId!, specialtyId: specialtyId, page: currentPage, limit }, { skip: !isHospitalFlow }
  );

  const isLoading = isLoadingSpecialty || isLoadingHospital || isLoadingDoctor;
  const isError = isErrorSpecialty || isErrorHospital || isErrorDoctor;

  const doctors: Doctor[] = useMemo(() => {
      if (isDoctorFlow && doctorData) {
          return [doctorData.data]; 
      }
      if (isHospitalFlow) {
          return hospitalDoctorsData?.data || [];
      }
      if (isSpecialtyFlow) {
          return specialtyDoctorsData?.data || [];
      }
      return [];
  }, [isDoctorFlow, isHospitalFlow, isSpecialtyFlow, doctorData, hospitalDoctorsData, specialtyDoctorsData]);

  const totalPages = useMemo(() => {
      if (isDoctorFlow) return 1;
      const currentDoctorsData = isHospitalFlow ? hospitalDoctorsData : specialtyDoctorsData;
      return currentDoctorsData?.meta.totalPages || 1;
  }, [isDoctorFlow, isHospitalFlow, specialtyDoctorsData, hospitalDoctorsData]);

  const selectedDoctorData = useMemo(
    () => doctors.find((d) => d.doctorId === selectedDoctorId),
    [doctors, selectedDoctorId]
);

  const availableTimes = useMemo(() => {
    if (!selectedDate || !selectedDoctorData) return [];

    const dayOfWeek = selectedDate.getDay();
    const schedulesForDay = (selectedDoctorData.schedules || []).filter(
      (s: Schedule) => s.dayOfWeek === dayOfWeek
    );
    if (schedulesForDay.length === 0) return [];

    const allPossibleSlots = schedulesForDay.flatMap((schedule: Schedule) =>
      generateTimeRanges(schedule.startTime, schedule.endTime, 60)
    );

    const bookedAppointmentsOnDate = (selectedDoctorData.appointments || []).filter(
      (app: Appointment) => {
        const appointmentDate = new Date(app.scheduledTime);
        return (
          appointmentDate.toDateString() === selectedDate.toDateString() &&
          (app.status === "SCHEDULED" || app.status === "PENDING")
        );
      }
    );

    const bookedCounts = new Map<string, number>();
    bookedAppointmentsOnDate.forEach((app) => {
      const time = new Date(app.scheduledTime).toTimeString().substring(0, 5);
      bookedCounts.set(time, (bookedCounts.get(time) || 0) + 1);
    });

    const capacity = selectedDoctorData.slotCapacity || 5;
    const now = new Date();
    const isToday = selectedDate.toDateString() === now.toDateString();

    return [...new Set(allPossibleSlots)].sort().map((timeRange) => {
      const startTime = timeRange.split(" - ")[0];

      const currentBookings = bookedCounts.get(startTime) || 0;
      const isFull = currentBookings >= capacity;

      let isPast = false;
      if (isToday) {
        const [hours, minutes] = startTime.split(":").map(Number);
        const slotDateTime = new Date(selectedDate);
        slotDateTime.setHours(hours, minutes, 0, 0);
        if (slotDateTime < now) {
          isPast = true;
        }
      }

      return { time: timeRange, isFull, isPast, currentBookings, capacity };
    });
  }, [selectedDoctorData, selectedDate]);

  useEffect(() => {
    if (!selectedDate && selectedDoctorData?.schedules?.length) {
      const today = new Date(new Date().setHours(0, 0, 0, 0));
      for (let i = 0; i < 30; i++) {
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + i);
        const dayOfWeek = futureDate.getDay();
        if (
          selectedDoctorData.schedules.some(
            (s: Schedule) => s.dayOfWeek === dayOfWeek
          )
        ) {
          setSelectedDate(futureDate);
          break;
        }
      }
    }
  }, [selectedDoctorData, selectedDate]);

  const handleSelectDoctor = (doctorId: number) => {
    if (isDoctorFlow) return;
    setSelectedDoctorId(doctorId);
    setSelectedDate(undefined);
    setSelectedTime("");
  };

  const handleSelectDate = (date: Date | undefined) => {
    setSelectedDate(date);
    setSelectedTime("");
  };

    const handleNext = () => {
      if (selectedDate && selectedTime && selectedDoctorId) {
        const startTime = selectedTime.split(' - ')[0];
        const [hours, minutes] = startTime.split(':').map(Number);

        const combinedDate = new Date(selectedDate);
        combinedDate.setHours(hours, minutes, 0, 0);

        onNext({
          ...data,
          scheduledTime: combinedDate.toISOString(),
          time: selectedTime,
          doctorId: selectedDoctorId,
          doctorDetail: selectedDoctorData, 
        });
      }
    };

    if (!isSpecialtyFlow && !isHospitalFlow && !isDoctorFlow) {
     return (
        <div className="text-center">
          <p className="p-4 text-orange-500 font-medium">Thông tin không hợp lệ. Vui lòng quay lại và chọn một chuyên khoa hoặc bệnh viện.</p>
          <Button onClick={onBack} variant="outline">Quay lại</Button>
        </div>
      );
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-10 min-h-[500px]">
                <Loader2 className="mr-2 h-8 w-8 animate-spin text-primary" />
                <p>Đang tải danh sách bác sĩ...</p>
            </div>
        );
    }

    if (isError) {
        return <p className="p-4 text-red-500">Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại sau.</p>;
    }

  return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Cột chọn bác sĩ */}
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader><CardTitle>Chọn bác sĩ ({doctorData?.total || 0})</CardTitle></CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4 max-h-[600px] overflow-y-auto">
                  {doctors.length > 0 ? (
                    doctors.map((doctor) => (
                      <Card
                        key={doctor.doctorId}
                        onClick={() => handleSelectDoctor(doctor.doctorId)}
                        className={`cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
                          selectedDoctorId === doctor.doctorId
                            ? "ring-2 ring-blue-500 bg-gradient-to-r from-blue-50 to-cyan-50 shadow-lg"
                            : "hover:bg-gray-50"
                        }`}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start space-x-4">
                            <div className="relative">
                              <Avatar className="h-20 w-20 border-4 border-white shadow-lg">
                                <AvatarImage
                                  src={doctor.user.avatar || "/placeholder.svg"}
                                  alt={doctor.user.fullName}
                                />
                                <AvatarFallback className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-lg font-bold">
                                  {doctor.user.fullName.split(" ").pop()?.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              {selectedDoctorId === doctor.doctorId && (
                                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                                  <span className="text-white text-xs">✓</span>
                                </div>
                              )}
                            </div>
                            <div className="flex-1 space-y-3">
                              <div>
                                <h3 className="font-bold text-xl text-gray-800">{doctor.user.fullName}</h3>
                                <Badge className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white border-0 mt-1">
                                  {doctor.specialty.name}
                                </Badge>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                <div className="flex items-center space-x-2 text-gray-600">
                                  <MapPin className="h-4 w-4 text-blue-500" />
                                  <span>{doctor.hospital.name}</span>
                                </div>
                                <div className="flex items-center space-x-2 text-gray-600">
                                  <Award className="h-4 w-4 text-cyan-500" />
                                  <span>{doctor.yearsOfExperience || "N/A"} năm kinh nghiệm</span>
                                </div>
                              </div>

                              <div className="flex items-center space-x-2">
                                <div className="flex items-center space-x-1">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-4 w-4 ${
                                        i < Math.floor(doctor.rating || 0)
                                          ? "text-yellow-400 fill-yellow-400"
                                          : "text-gray-300"
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="font-semibold text-gray-800">
                                  {doctor.rating?.toFixed(1) || "Mới"}
                                </span>
                                <span className="text-gray-500 text-sm">
                                  ({Math.floor(Math.random() * 100) + 50} đánh giá)
                                </span>
                              </div>
                            </div>
                            <ChevronRight
                              className={`h-5 w-5 transition-colors ${
                                selectedDoctorId === doctor.doctorId ? "text-blue-500" : "text-gray-400"
                              }`}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Users className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500 font-medium">Không tìm thấy bác sĩ phù hợp</p>
                    </div>
                  )}
                </div>
                
                {/* Phân trang cho danh sách bác sĩ */}
                {totalPages > 1 && (
                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <Pagination>
                      <PaginationContent className="justify-center">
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
                        <PaginationItem className="font-medium text-sm px-4">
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
                  </div>
                )}
              </CardContent>
            </Card>

                {/* Cột chọn ngày và giờ */}
                <Card>
                    <CardHeader><CardTitle>Chọn ngày và giờ khám</CardTitle></CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h4 className="font-medium mb-3">1. Chọn ngày</h4>
                            <Calendar mode="single" selected={selectedDate} onSelect={handleSelectDate} disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))} className="rounded-md border"/>
                        </div>
                        {selectedDate && selectedDoctorId && (
                          <div>
                              <h4 className="font-medium mb-3">2. Chọn giờ khám</h4>
                              {availableTimes.length > 0 ? (
                                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                      {availableTimes.map(({ time, isFull, isPast, currentBookings, capacity }) => (
                                          <Button 
                                              key={time} 
                                              variant={selectedTime === time ? "default" : "outline"}
                                              onClick={() => setSelectedTime(time)}
                                              disabled={isFull || isPast}
                                              // Thay đổi class để nút có thể chứa 2 dòng văn bản một cách đẹp mắt
                                              className="flex flex-col h-auto py-2 px-1 text-center leading-snug"
                                          >
                                              {/* Dòng 1: Hiển thị khoảng thời gian */}
                                              <span className="font-semibold text-sm">{time}</span>

                                              {/* Dòng 2: Hiển thị thông tin sức chứa */}
                                              <span className="text-xs font-normal text-muted-foreground mt-1">
                                                  {isFull ? "Đã đầy" : `Còn ${capacity - currentBookings}/${capacity}`}
                                              </span>
                                          </Button>
                                      ))}
                                  </div>
                              ) : (
                                  <p className="text-sm text-muted-foreground p-4 bg-secondary rounded-md">
                                      Bác sĩ không có lịch khám vào ngày này hoặc các slot đã đầy. Vui lòng chọn ngày khác.
                                  </p>
                              )}
                          </div>
                      )}

                      {/* Phần hiển thị khi chưa chọn bác sĩ không đổi */}
                      {!selectedDoctorId && (
                          <p className="text-sm text-muted-foreground p-4 bg-secondary rounded-md">
                              Vui lòng chọn một bác sĩ để xem lịch hẹn có sẵn.
                          </p>
                      )}
                    </CardContent>
                </Card>
            </div>

            {/* Phân trang và Navigation */}
            <div className="flex justify-between items-center pt-4">
                <div className="flex-1">
                    {/* Removed duplicate pagination controls since they're now in the doctor selection card */}
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={onBack} disabled={!canGoBack}>Quay lại</Button>
                    <Button onClick={handleNext} disabled={!selectedDate || !selectedTime || !selectedDoctorId} size="lg">Tiếp tục</Button>
                </div>
            </div>
        </div>
    );
}
