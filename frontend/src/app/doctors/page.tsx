"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, MapPin, ArrowRight } from "lucide-react";

import { useFilterDoctorsQuery, type Doctor, type DoctorFilterParams, type Specialty } from "@/services/doctorService";
import { useGetSpecialtiesQuery } from "@/services/specialtyService";
import { useGetAllHospitalsQuery, type Hospital } from "@/services/hospitalService";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default function DoctorsPage() {
    const [selectedFilters, setSelectedFilters] = useState({
        specialtyId: "",
        hospitalId: "",
        minRating: "",
    });

    const [activeFilters, setActiveFilters] = useState<Partial<DoctorFilterParams>>({
        page: 1,
        limit: 9,
    });

    const [currentPage, setCurrentPage] = useState(1);
    const { data, isLoading, isFetching } = useFilterDoctorsQuery(activeFilters);

    const doctors: Doctor[] = data?.data || [];
    const totalPages = Math.ceil((data?.meta?.total || 0) / 9);

    const { data: specialtyResponse } = useGetSpecialtiesQuery({ limit: 100, page: 1 });
    const { data: hospitalResponse } = useGetAllHospitalsQuery({ limit: 100, page: 1 });

    console.log("specialtyResponse",specialtyResponse);
    const specialties: Specialty[] = Array.isArray(specialtyResponse?.data)
        ? specialtyResponse.data.map((s: Specialty) => ({
            specialtyId: s.specialtyId,
            name: s.name,
            description: s.description,
        }))
        : [];

    const hospitals: Hospital[] = Array.isArray(hospitalResponse?.data)
        ? hospitalResponse.data
        : [];

    const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setSelectedFilters((prev) => ({ ...prev, [name]: value }));
    };

    const handleSearch = () => {
        setCurrentPage(1);
        setActiveFilters({
            specialtyId: selectedFilters.specialtyId ? Number(selectedFilters.specialtyId) : undefined,
            hospitalId: selectedFilters.hospitalId ? Number(selectedFilters.hospitalId) : undefined,
            minRating: selectedFilters.minRating ? parseFloat(selectedFilters.minRating) : undefined,
            page: 1,
            limit: 9,
        });
    };

    const handlePageChange = (newPage: number) => {
        setCurrentPage(newPage);
        setActiveFilters(prevFilters => ({
            ...prevFilters,
            page: newPage,
        }));
    };

    const showLoading = isLoading || isFetching;

    return (
        <div className="min-h-screen">
            <Header />
            <section className="py-20 bg-background">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h1 className="text-3xl font-bold mb-4">Tất cả bác sĩ</h1>
                        <p className="text-muted-foreground">
                            Tìm kiếm bác sĩ theo chuyên khoa, bệnh viện và đánh giá
                        </p>
                    </div>

                    {/* Filters: Không thay đổi */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                        {/* ... select inputs ... */}
                        <select
                            name="specialtyId"
                            value={selectedFilters.specialtyId}
                            onChange={handleSelectChange}
                            className="p-2 rounded-md border border-muted bg-background text-foreground"
                        >
                            <option value="">Chọn chuyên khoa</option>
                            {specialties.map((specialty) => (
                                <option key={specialty.specialtyId} value={specialty.specialtyId}>
                                    {specialty.name}
                                </option>
                            ))}
                        </select>

                        <select
                            name="hospitalId"
                            value={selectedFilters.hospitalId}
                            onChange={handleSelectChange}
                            className="p-2 rounded-md border border-muted bg-background text-foreground"
                        >
                            <option value="">Chọn bệnh viện</option>
                            {hospitals.map((hospital) => (
                                <option key={hospital.hospitalId} value={hospital.hospitalId}>
                                    {hospital.name}
                                </option>
                            ))}
                        </select>

                        <select
                            name="minRating"
                            value={selectedFilters.minRating}
                            onChange={handleSelectChange}
                            className="p-2 rounded-md border border-muted bg-background text-foreground"
                        >
                            <option value="">Tối thiểu đánh giá</option>
                            <option value="3">3 sao+</option>
                            <option value="4">4 sao+</option>
                            <option value="4.5">4.5 sao+</option>
                        </select>

                        <div className="col-span-1 md:col-span-2">
                            <Button className="w-full h-full bg-primary text-white" onClick={handleSearch}>
                                Tìm kiếm
                            </Button>
                        </div>
                    </div>

                    {/* Doctor List */}
                    {showLoading ? (
                        <p className="text-center">Đang tải dữ liệu...</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
                            {/* ... Card mapping ... */}
                            {doctors.map((doctor) => (
                                <Card
                                    key={doctor.doctorId}
                                    className="group hover:shadow-xl transition-all duration-500 hover:-translate-y-2 overflow-hidden border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm"
                                >
                                    <CardContent className="p-0">
                                        <div className="relative h-48 overflow-hidden">
                                            <Image
                                                src={doctor.user.avatar || "/placeholder.svg"}
                                                alt={doctor.user.fullName}
                                                fill
                                                className="object-cover"
                                            />
                                            <Badge
                                                variant="secondary"
                                                className="absolute top-4 right-4 z-20 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm"
                                            >
                                                {doctor.specialty.name}
                                            </Badge>
                                        </div>
                                        <div className="p-6">
                                            <h3 className="text-xl font-semibold mb-1 group-hover:text-primary transition-colors duration-300">
                                                {doctor.user.fullName}
                                            </h3>

                                            <div className="space-y-3 mb-4">
                                                <div className="flex items-center text-sm text-muted-foreground">
                                                    <MapPin className="h-4 w-4 mr-2 text-primary" />
                                                    {doctor.hospital.name}
                                                </div>

                                                {typeof doctor.rating === 'number' ? (
                                                    <div className="flex items-center">
                                                        {[...Array(5)].map((_, i) => (
                                                            <Star
                                                                key={i}
                                                                className={`h-4 w-4 ${i < Math.floor(doctor.rating as number)
                                                                    ? "text-yellow-400 fill-yellow-400"
                                                                    : "text-gray-300"
                                                                    }`}
                                                            />
                                                        ))}
                                                        <span className="ml-2 font-medium">
                                                            {(doctor.rating as number).toFixed(1)}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center text-sm text-muted-foreground">
                                                        Chưa có đánh giá
                                                    </div>
                                                )}

                                                {typeof doctor.yearsOfExperience === 'number' && (
                                                    <p className="text-sm text-muted-foreground">
                                                        {doctor.yearsOfExperience} năm kinh nghiệm
                                                    </p>
                                                )}
                                            </div>

                                            <Link href={`/booking?service=doctor&doctorId=${doctor.doctorId}`}>
                                                <Button className="w-full bg-gradient-to-r from-blue-500 to-cyan-500">
                                                    Đặt khám <ArrowRight className="ml-2 h-4 w-4" />
                                                </Button>
                                            </Link>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex justify-center gap-2">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                                <Button
                                    key={pageNum}
                                    variant={pageNum === currentPage ? "default" : "outline"}
                                    onClick={() => handlePageChange(pageNum)}
                                >
                                    {pageNum}
                                </Button>
                            ))}
                        </div>
                    )}
                </div>
            </section>
            <Footer />
        </div>
    );
}