"use client";

import { useEffect, useState } from "react";
import { useGetPatientAppointmentsQuery } from "@/services/patientService";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Loader2 } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AppointmentListProps {
  title: string;
  userRole?: string;
}

const statusOptions = {
  PENDING: {
    label: "Đang chờ",
    className: "border border-yellow-500 bg-yellow-100 text-yellow-800",
  },
  CONFIRMED: {
    label: "Đã xác nhận",
    className: "border border-green-500 bg-green-100 text-green-800",
  },
  COMPLETED: {
    label: "Hoàn thành",
    className: "border border-blue-500 bg-blue-100 text-blue-800",
  },
  CANCELLED: {
    label: "Đã hủy",
    className: "border border-red-500 bg-red-100 text-red-800",
  },
} as const;

type AppointmentStatus = keyof typeof statusOptions;

export function AppointmentList({ title, userRole }: AppointmentListProps) {
  const router = useRouter();
  const [filters, setFilters] = useState<{
    status?: AppointmentStatus;
    dateFrom?: string;
    dateTo?: string;
    page: number;
    limit: number;
  }>({
    page: 1,
    limit: 5,
  });

  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token && !hasCheckedAuth) {
      setHasCheckedAuth(true);
      toast.error("Vui lòng đăng nhập để xem lịch hẹn");
      router.push("/auth/login");
    } else {
      setHasCheckedAuth(true);
    }
  }, [hasCheckedAuth, router]);

  const {
    data: appointmentResponse,
    isLoading,
    isError,
    error,
  } = useGetPatientAppointmentsQuery(filters, {
    skip: !hasCheckedAuth,
    pollingInterval: 30000,
    refetchOnFocus: true,
  });

  useEffect(() => {
    if (isError && error) {
      console.error("Appointment list error:", error);

      if ("status" in error) {
        if (error.status === 401) {
          const token = localStorage.getItem("accessToken");
          if (token) {
            localStorage.removeItem("accessToken");
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại!");
            router.push("/auth/login");
          }
        } else {
          toast.error("Không thể tải danh sách lịch hẹn. Vui lòng thử lại sau!");
        }
      }
    }
  }, [isError, error, router]);

  const appointments = appointmentResponse?.data?.data ?? [];
  const totalPages = appointmentResponse?.data?.totalPages || 1;
  const totalAppointments = appointmentResponse?.data?.total || 0;

  const handleChange = (field: string, value: string) => {
    if (field === "status") {
      setFilters((prev) => ({
        ...prev,
        status: value as AppointmentStatus || undefined,
        page: 1,
      }));
    } else if (field === "dateFrom" || field === "dateTo") {
      setFilters((prev) => ({
        ...prev,
        [field]: value || undefined,
        page: 1,
      }));
    }
  };

  const handleClearFilters = () => {
    setFilters({ page: 1, limit: 5 });
  };

  const handlePrevPage = () => {
    if (filters.page > 1) {
      setFilters((prev) => ({
        ...prev,
        page: prev.page - 1,
      }));
    }
  };

  const handleNextPage = () => {
    if (filters.page < totalPages) {
      setFilters((prev) => ({
        ...prev,
        page: prev.page + 1,
      }));
    }
  };

  if (isLoading) {
    return (
      <Card className="mt-6">
        <CardContent className="pt-6">
          <div className="flex items-center justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="ml-2">Đang tải danh sách lịch hẹn...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>{title}</span>
          <span className="text-sm font-normal">
            Tổng số: {totalAppointments} lịch hẹn
          </span>
        </CardTitle>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          <div>
            <Label>Trạng thái</Label>
            <Select
              onValueChange={(val) => handleChange("status", val === "ALL" ? "" : val)}
              value={filters.status || "ALL"}
            >
              <SelectTrigger>
                <SelectValue placeholder="Tất cả" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả</SelectItem>
                {Object.entries(statusOptions).map(([value, { label }]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Từ ngày</Label>
            <Input
              type="date"
              value={filters.dateFrom || ""}
              onChange={(e) => handleChange("dateFrom", e.target.value)}
              max={filters.dateTo} // Không cho chọn ngày sau dateTo
            />
          </div>

          <div>
            <Label>Đến ngày</Label>
            <Input
              type="date"
              value={filters.dateTo || ""}
              onChange={(e) => handleChange("dateTo", e.target.value)}
              min={filters.dateFrom} // Không cho chọn ngày trước dateFrom
            />
          </div>

          <div className="flex items-end">
            <Button
              variant="outline"
              onClick={handleClearFilters}
              className="w-full"
            >
              Xóa bộ lọc
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {appointments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Không có lịch hẹn nào
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 border rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center gap-4 mb-2 md:mb-0">
                  <Calendar className="h-5 w-5 text-gray-500" />
                  <div>
                    <h4 className="font-medium">
                      {appointment.doctor?.fullName || "Chưa có bác sĩ"}
                    </h4>
                    <p className="text-sm text-gray-500">
                      {new Date(appointment.appointmentDate).toLocaleDateString(
                        "vi-VN",
                        {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}{" "}
                      - {appointment.appointmentTime}
                    </p>
                    {appointment.specialty && (
                      <p className="text-sm text-gray-600">
                        Chuyên khoa: {appointment.specialty.name}
                      </p>
                    )}
                    {appointment.reason && (
                      <p className="text-sm text-gray-600">
                        Lý do khám: {appointment.reason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-2 items-start md:items-center">
                  <Badge
                    className={
                      statusOptions[appointment.status as AppointmentStatus]
                        ?.className || "border border-gray-500 bg-gray-100 text-gray-800"
                    }
                  >
                    {
                      statusOptions[appointment.status as AppointmentStatus]
                        ?.label || "Không xác định"
                    }
                  </Badge>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/consultation/${appointment.id}`}>
                      Chi tiết
                    </Link>
                  </Button>
                  {/* Nút thanh toán chỉ hiển thị cho bệnh nhân và trạng thái PENDING */}
                  {userRole === 'USER' && appointment.status === 'PENDING' && (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => {
                        // Chuyển hướng sang trang thanh toán Momo
                        window.location.href = `/test-payment?appointmentId=${appointment.id}`;
                      }}
                    >
                      Thanh toán Momo
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-4">
            <Button
              variant="outline"
              onClick={handlePrevPage}
              disabled={filters.page <= 1}
            >
              Trang trước
            </Button>
            <span className="text-sm text-gray-500">
              Trang {filters.page} / {totalPages}
            </span>
            <Button
              variant="outline"
              onClick={handleNextPage}
              disabled={filters.page >= totalPages}
            >
              Trang sau
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
