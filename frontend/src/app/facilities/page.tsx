"use client"

import { useState, useMemo, useEffect } from "react"
import { Header } from "../../components/layout/header"
import { Footer } from "../../components/layout/footer"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Badge } from "../../components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
import { Checkbox } from "../../components/ui/checkbox"
import { GoongMap, GoongMapAutoFit } from "../../components/ui/goong-map"
import { useGetAllHospitalsQuery, type Hospital } from "../../services/hospitalService"
import { useGetTopSpecialtiesByDoctorCountQuery } from "../../services/specialtyService"
import {
  Search,
  MapPin,
  Star,
  Phone,
  Clock,
  Filter,
  Heart,
  Brain,
  Eye,
  Bone,
  Loader2,
  AlertCircle,
  Building,
  Users,
  Bed,
  Shield,
  Navigation,
  Grid,
  List,
  X,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

// Helper function to convert Hospital to MapHospital format
const convertToMapHospital = (hospital: Hospital) => {
  // Parse gallery images if available
  let galleryImages: string[] = []
  try {
    if (hospital.gallery) {
      galleryImages = JSON.parse(hospital.gallery)
    }
  } catch {
    console.warn("Failed to parse gallery for hospital", hospital.hospitalId)
  }

  return {
    ...hospital,
    id: hospital.hospitalId,
    // Make sure all required properties are present
    name: hospital.name,
    address: hospital.address,
    phone: hospital.phone,
    type: hospital.type,
    rating: hospital.rating || 0,
    // Use gallery first image, fallback to logo/imageUrl, then placeholder
    image:
    hospital.logo || galleryImages[0] || (hospital as { imageUrl?: string }).imageUrl || "/hospital-placeholder.svg",
    openHours: hospital.workScheduling || "Liên hệ",
    distance: "N/A",
    verified: hospital.verified || false,
    reviews: hospital.reviews || 0,
    specialties: hospital.specialties || [],
    gallery: galleryImages,
  }
}

export default function FacilitiesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedLocation, setSelectedLocation] = useState("")
  const [selectedSpecialty, setSelectedSpecialty] = useState("")
  const [selectedType, setSelectedType] = useState("")
  const [selectedRating, setSelectedRating] = useState("")
  const [showFilters, setShowFilters] = useState(false)
  const [viewMode, setViewMode] = useState<"list" | "grid">("list")
  const [page, setPage] = useState(1)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)

  const limit = 12

  // Fix hydration mismatch
  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        () => {
      // Location access denied
    },
      )
    }
  }, [])

  // RTK Query to fetch hospitals
  const {
    data: hospitalsResponse,
    isLoading,
    isError,
  } = useGetAllHospitalsQuery({
    page,
    limit,
    search: searchTerm || undefined,
    type: selectedType === "all" ? undefined : selectedType || undefined,
    location: selectedLocation === "all" ? undefined : selectedLocation || undefined,
  })

  // RTK Query to fetch top specialties
  const {
    data: topSpecialtiesResponse,
    isLoading: isLoadingSpecialties,
  } = useGetTopSpecialtiesByDoctorCountQuery({ limit: 6 })

  // Process hospitals data
  const hospitals = useMemo(() => hospitalsResponse?.data || [], [hospitalsResponse?.data])
  const totalHospitals = hospitalsResponse?.meta?.total || 0

  // Convert to map format
  const mapHospitals = useMemo(() => hospitals.map(convertToMapHospital), [hospitals])

  // Selected hospital for map interaction
  const [selectedHospital, setSelectedHospital] = useState<ReturnType<typeof convertToMapHospital> | null>(null)

  // Map specialty names to icons and colors
  const specialtyIconMap: Record<string, { icon: any; color: string }> = {
    "Tim mạch": { icon: Heart, color: "bg-red-500" },
    "Thần kinh": { icon: Brain, color: "bg-purple-500" },
    "Mắt": { icon: Eye, color: "bg-blue-500" },
    "Xương khớp": { icon: Bone, color: "bg-orange-500" },
    "Nhi khoa": { icon: Users, color: "bg-pink-500" },
    "Tổng quát": { icon: Building, color: "bg-green-500" },
    "Ngoại tổng quát": { icon: Building, color: "bg-green-600" },
    "Nội tổng quát": { icon: Building, color: "bg-green-700" },
    "Da liễu": { icon: Users, color: "bg-yellow-500" },
    "Ung bướu": { icon: AlertCircle, color: "bg-orange-600" },
    "Phụ sản": { icon: Users, color: "bg-pink-600" },
  }

  // Process top specialties data
  const specialties = useMemo(() => {
    if (!topSpecialtiesResponse?.data) return []
    
    return topSpecialtiesResponse.data.map(specialty => ({
      id: specialty.id,
      name: specialty.name,
      doctorCount: specialty.doctorCount,
      icon: specialtyIconMap[specialty.name]?.icon || Building,
      color: specialtyIconMap[specialty.name]?.color || "bg-gray-500",
    }))
  }, [topSpecialtiesResponse])

  const hospitalTypes = [
    { id: "Công lập", name: "Bệnh viện công lập", icon: Building },
    { id: "Tư nhân", name: "Bệnh viện tư nhân", icon: Building },
    { id: "Quốc tế", name: "Bệnh viện quốc tế", icon: Building },
  ]

  // Handle hospital selection
  const handleHospitalSelect = (hospital: Hospital) => {
    setSelectedHospital(convertToMapHospital(hospital))
  }

  // Search nearby hospitals
  const searchNearby = async () => {
    if (!userLocation) {
      alert("Vui lòng cho phép truy cập vị trí")
      return
    }
    // Here you would implement nearby search logic
    // Searching near user location
  }

  // Filter by rating
  const filteredHospitals = useMemo(() => {
    let filtered = hospitals

    if (selectedRating && selectedRating !== "all") {
      const rating = Number.parseInt(selectedRating)
      filtered = filtered.filter((h) => (h.rating || 0) >= rating)
    }

    return filtered
  }, [hospitals, selectedRating])

  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6 text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-red-700 mb-2">Lỗi tải dữ liệu</h3>
              <p className="text-red-600">Không thể tải danh sách bệnh viện. Vui lòng thử lại sau.</p>
              <Button variant="outline" className="mt-4 bg-transparent" onClick={() => window.location.reload()}>
                Tải lại trang
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Tìm kiếm cơ sở y tế
          </h1>
          <p className="text-xl text-muted-foreground mb-6">
            Khám phá và đặt lịch tại các bệnh viện, phòng khám uy tín
          </p>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4 text-center">
                <Building className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-600">{totalHospitals}</div>
                <div className="text-sm text-blue-700">Cơ sở y tế</div>
              </CardContent>
            </Card>
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4 text-center">
                <Shield className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-600">{hospitals.filter((h) => h.verified).length}</div>
                <div className="text-sm text-green-700">Đã xác thực</div>
              </CardContent>
            </Card>
            <Card className="bg-yellow-50 border-yellow-200">
              <CardContent className="p-4 text-center">
                <Star className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-yellow-600">
                  {hospitals.filter((h) => (h.rating || 0) >= 4).length}
                </div>
                <div className="text-sm text-yellow-700">Đánh giá cao</div>
              </CardContent>
            </Card>
            <Card className="bg-purple-50 border-purple-200">
              <CardContent className="p-4 text-center">
                <Clock className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-purple-600">24/7</div>
                <div className="text-sm text-purple-700">Cấp cứu</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4 mb-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Tìm kiếm bệnh viện, phòng khám, chuyên khoa..."
                  className="pl-10 h-12"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={searchNearby}
                  className="h-12 bg-transparent"
                  disabled={!userLocation}
                >
                  <Navigation className="h-4 w-4 mr-2" />
                  Gần tôi
                </Button>
                <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="h-12">
                  <Filter className="h-4 w-4 mr-2" />
                  Bộ lọc
                  {showFilters && <X className="h-4 w-4 ml-2" />}
                </Button>
              </div>
            </div>

            {/* Quick Filters */}
            <div className="flex flex-wrap gap-2 mb-4">
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Loại hình" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả loại hình</SelectItem>
                  {hospitalTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedRating} onValueChange={setSelectedRating}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Đánh giá" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả đánh giá</SelectItem>
                  <SelectItem value="4">4+ sao</SelectItem>
                  <SelectItem value="3">3+ sao</SelectItem>
                  <SelectItem value="2">2+ sao</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Khu vực" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả khu vực</SelectItem>
                  <SelectItem value="district1">Quận 1</SelectItem>
                  <SelectItem value="district3">Quận 3</SelectItem>
                  <SelectItem value="district5">Quận 5</SelectItem>
                  <SelectItem value="district7">Quận 7</SelectItem>
                  <SelectItem value="binhtan">Bình Tân</SelectItem>
                  <SelectItem value="tanbinh">Tân Bình</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="mt-6 pt-6 border-t bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <h4 className="font-semibold mb-4">Bộ lọc nâng cao</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <h5 className="font-medium mb-3">Chuyên khoa</h5>
                    <div className="space-y-2">
                      {specialties.map((specialty) => (
                        <div key={specialty.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={specialty.id}
                            checked={selectedSpecialty === specialty.name}
                            onCheckedChange={(checked) => setSelectedSpecialty(checked ? specialty.name : "")}
                          />
                          <label htmlFor={specialty.id} className="text-sm flex items-center">
                            <specialty.icon className="h-4 w-4 mr-2" />
                            {specialty.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium mb-3">Dịch vụ</h5>
                    <div className="space-y-2">
                      {["Khám cấp cứu 24/7", "Có bãi đỗ xe", "Thanh toán thẻ", "Có wifi", "Dịch vụ online"].map(
                        (service) => (
                          <div key={service} className="flex items-center space-x-2">
                            <Checkbox id={service} />
                            <label htmlFor={service} className="text-sm">
                              {service}
                            </label>
                          </div>
                        ),
                      )}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium mb-3">Tiện ích</h5>
                    <div className="space-y-2">
                      {[
                        "Có thang máy",
                        "Phòng VIP",
                        "Dành cho người khuyết tật",
                        "Khu vực trẻ em",
                        "Phòng chờ riêng",
                      ].map((facility) => (
                        <div key={facility} className="flex items-center space-x-2">
                          <Checkbox id={facility} />
                          <label htmlFor={facility} className="text-sm">
                            {facility}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Hospitals List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {isLoading ? (
                  <div className="flex items-center">
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    Đang tải...
                  </div>
                ) : (
                  `Tìm thấy ${filteredHospitals.length} cơ sở y tế`
                )}
              </h2>

              <div className="flex items-center space-x-2">
                <div className="flex border rounded-lg">
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                </div>

                <Select defaultValue="distance">
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Sắp xếp" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="distance">Khoảng cách</SelectItem>
                    <SelectItem value="rating">Đánh giá</SelectItem>
                    <SelectItem value="name">Tên A-Z</SelectItem>
                    <SelectItem value="newest">Mới nhất</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className={`space-y-4 ${viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 gap-4" : ""}`}>
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="overflow-hidden">
                    <div className={`${viewMode === "list" ? "flex flex-col md:flex-row" : ""}`}>
                      <div className={`${viewMode === "list" ? "md:w-1/3" : "w-full"}`}>
                        <div className="h-48 bg-gray-200 animate-pulse"></div>
                      </div>
                      <div className={`${viewMode === "list" ? "md:w-2/3" : "w-full"} p-6 space-y-3`}>
                        <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Hospitals List/Grid */}
            {!isLoading && (
              <div
                className={`space-y-4 ${viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 gap-4 space-y-0" : ""}`}
              >
                {filteredHospitals.map((hospital: Hospital) => {
                  // Parse gallery images for this hospital
                  let galleryImages: string[] = []
                  try {
                    if (hospital.gallery) {
                      galleryImages = JSON.parse(hospital.gallery)
                    }
                  } catch {
                    console.warn("Failed to parse gallery for hospital", hospital.hospitalId)
                  }

                  // Get the best available image: ưu tiên logo, sau đó gallery, sau đó imageUrl, cuối cùng mới placeholder
                  const hospitalImage =
                    hospital.logo || galleryImages[0] || (hospital as { imageUrl?: string }).imageUrl || null

                  return (
                    <Card
                      key={hospital.hospitalId}
                      className={`overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer border-2 ${
                        selectedHospital?.hospitalId === hospital.hospitalId
                          ? "ring-2 ring-blue-500 shadow-lg border-blue-200"
                          : "border-transparent hover:border-blue-100"
                      }`}
                      onClick={() => handleHospitalSelect(hospital)}
                      data-hospital-id={hospital.hospitalId}
                    >
                      <div className={`${viewMode === "list" ? "flex flex-col md:flex-row" : ""}`}>
                        {/* Image Container - Fixed */}
                        <div
                          className={`${
                            viewMode === "list" ? "md:w-1/3" : "w-full"
                          } relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900 dark:to-indigo-900`}
                        >
                          <div className={`${viewMode === "list" ? "h-full min-h-[200px]" : "aspect-[4/3]"} relative`}>
                            {hospitalImage ? (
                              <Image
                                src={hospitalImage}
                                alt={hospital.name}
                                fill
                                className="object-cover transition-transform duration-300 hover:scale-105"
                                sizes={
                                  viewMode === "list"
                                    ? "(max-width: 768px) 100vw, 33vw"
                                    : "(max-width: 768px) 100vw, 50vw"
                                }
                                onError={(e) => {
                                  e.currentTarget.style.display = "none"
                                  const fallback = e.currentTarget.parentElement?.querySelector(".fallback-icon")
                                  if (fallback) {
                                    ;(fallback as HTMLElement).style.display = "flex"
                                  }
                                }}
                              />
                            ) : (
                              <div
                                className="fallback-icon absolute inset-0 flex items-center justify-center flex"
                              >
                                <div className="text-center">
                                  <Building className="h-16 w-16 text-blue-400 mx-auto mb-2" />
                                  <p className="text-sm text-blue-600 font-medium">Bệnh viện</p>
                                </div>
                              </div>
                            )}

                            {/* Overlay Badges */}
                            <div className="absolute inset-0">
                              {hospital.verified && (
                                <Badge className="absolute top-3 left-3 bg-green-500 hover:bg-green-600 shadow-lg">
                                  <Shield className="h-3 w-3 mr-1" />
                                  Xác thực
                                </Badge>
                              )}
                              {galleryImages.length > 1 && (
                                <Badge className="absolute top-3 right-3 bg-black/70 hover:bg-black/80 text-white shadow-lg">
                                  +{galleryImages.length - 1} ảnh
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Content */}
                        <div className={`${viewMode === "list" ? "md:w-2/3" : "w-full"} p-6`}>
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="text-xl font-semibold mb-2 hover:text-blue-600 transition-colors line-clamp-2">
                                {hospital.name}
                              </h3>
                              <div className="flex flex-wrap gap-2 mb-2">
                                <Badge
                                  variant="secondary"
                                  className={
                                    hospital.type === "Công lập"
                                      ? "bg-blue-100 text-blue-800"
                                      : hospital.type === "Tư nhân"
                                        ? "bg-green-100 text-green-800"
                                        : "bg-purple-100 text-purple-800"
                                  }
                                >
                                  {hospital.type}
                                </Badge>
                                {hospital.establishYear && (
                                  <Badge variant="outline">Thành lập {hospital.establishYear}</Badge>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 mb-4">
                            <div className="flex items-center text-sm text-muted-foreground">
                              <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                              <span className="line-clamp-1">{hospital.address}</span>
                            </div>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Phone className="h-4 w-4 mr-2 flex-shrink-0" />
                              <a href={`tel:${hospital.phone}`} className="hover:text-blue-600 transition-colors">
                                {hospital.phone}
                              </a>
                            </div>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                              <span className="line-clamp-1">{hospital.workScheduling}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center">
                                <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                                <span className="font-medium">{hospital.rating?.toFixed(1) || "N/A"}</span>
                                <span className="text-sm text-muted-foreground ml-1">
                                  ({hospital.reviews || 0} đánh giá)
                                </span>
                              </div>
                              {hospital.totalBeds && (
                                <div className="flex items-center text-sm text-muted-foreground">
                                  <Bed className="h-4 w-4 mr-1" />
                                  {hospital.totalBeds} giường
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Link
                              href={`/booking?service=hospital&hospitalId=${hospital.hospitalId}`}
                              className="flex-1"
                            >
                              <Button className="w-full" size="sm">
                                <Clock className="h-4 w-4 mr-2" />
                                Đặt khám
                              </Button>
                            </Link>
                            <Link href={`/facilities/${hospital.hospitalId}`}>
                              <Button variant="outline" size="sm">
                                Chi tiết
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}

            {/* Empty State */}
            {!isLoading && filteredHospitals.length === 0 && (
              <Card className="border-dashed border-2">
                <CardContent className="p-12 text-center">
                  <Search className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Không tìm thấy cơ sở y tế</h3>
                  <p className="text-muted-foreground mb-4">
                    Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc để có kết quả tốt hơn
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm("")
                      setSelectedType("")
                      setSelectedLocation("")
                      setSelectedRating("all")
                      setSelectedSpecialty("")
                    }}
                  >
                    Xóa bộ lọc
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Pagination */}
            {!isLoading && filteredHospitals.length > 0 && totalHospitals > limit && (
              <div className="flex justify-center mt-8">
                <div className="flex space-x-2">
                  <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                    Trước
                  </Button>
                  <span className="flex items-center px-4">
                    Trang {page} / {Math.ceil(totalHospitals / limit)}
                  </span>
                  <Button
                    variant="outline"
                    disabled={page >= Math.ceil(totalHospitals / limit)}
                    onClick={() => setPage(page + 1)}
                  >
                    Sau
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Map */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  Bản đồ cơ sở y tế
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <GoongMapAutoFit
                  hospitals={mapHospitals}
                  height="350px"
                />
              </CardContent>
            </Card>

            {/* Popular Specialties */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Chuyên khoa phổ biến</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingSpecialties ? (
                  <div className="flex items-center justify-center p-6">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="ml-2 text-sm text-muted-foreground">Đang tải...</span>
                  </div>
                ) : specialties.length === 0 ? (
                  <div className="text-center p-6">
                    <p className="text-sm text-muted-foreground">Chưa có dữ liệu chuyên khoa</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {specialties.map((specialty) => (
                      <Button
                        key={specialty.id}
                        variant={selectedSpecialty === specialty.name ? "default" : "outline"}
                        className="h-auto flex-col p-4 group"
                        onClick={() => setSelectedSpecialty(selectedSpecialty === specialty.name ? "" : specialty.name)}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${specialty.color} group-hover:scale-110 transition-transform`}
                        >
                          <specialty.icon className="h-4 w-4 text-white" />
                        </div>
                        <span className="text-xs font-medium">{specialty.name}</span>
                        <Badge variant="secondary" className="text-xs mt-1">
                          {specialty.doctorCount} bác sĩ
                        </Badge>
                      </Button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Emergency */}
            <Card className="border-red-200 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900 shadow-lg">
              <CardHeader>
                <CardTitle className="text-red-700 dark:text-red-300 flex items-center">
                  <AlertCircle className="h-5 w-5 mr-2" />
                  Cấp cứu 24/7
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-red-600 dark:text-red-400 mb-4">Cần hỗ trợ y tế khẩn cấp?</p>
                <div className="space-y-2">
                  <a href="tel:115">
                    <Button className="w-full bg-red-600 hover:bg-red-700 text-white">
                      <Phone className="h-4 w-4 mr-2" />
                      Gọi 115 - Cấp cứu
                    </Button>
                  </a>
                  <a href="tel:114">
                    <Button
                      variant="outline"
                      className="w-full border-red-300 text-red-700 hover:bg-red-50 bg-transparent"
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      Gọi 114 - Tư vấn y tế
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>

            {/* Hospital Types Quick Filter */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Loại hình bệnh viện</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {hospitalTypes.map((type) => (
                    <Button
                      key={type.id}
                      variant={selectedType === type.id ? "default" : "ghost"}
                      className="w-full justify-start"
                      onClick={() => setSelectedType(selectedType === type.id ? "" : type.id)}
                    >
                      <type.icon className="h-4 w-4 mr-2" />
                      {type.name}
                      <Badge className="ml-auto" variant="secondary">
                        {hospitals.filter((h) => h.type === type.id).length}
                      </Badge>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
