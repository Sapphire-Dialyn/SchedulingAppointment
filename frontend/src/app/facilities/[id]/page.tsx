"use client"

import { useParams, useRouter } from "next/navigation"
import { Header } from "../../../components/layout/header"
import { Footer } from "../../../components/layout/footer"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { Button } from "../../../components/ui/button"
import { Badge } from "../../../components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../components/ui/tabs"
import { GoongMap } from "../../../components/ui/goong-map"
import { HospitalGallery } from "../../../components/ui/image-gallery"
import { useGetHospitalByIdQuery } from "../../../services/hospitalService"
import { useGetSpecialtiesByHospitalIdQuery } from "../../../services/specialtyService"
import { 
  MapPin, 
  Star, 
  Phone, 
  Clock, 
  Globe, 
  Calendar,
  Award,
  ArrowLeft,
  Stethoscope,
  Building,
  Car,
  Wifi,
  CreditCard,
  Shield,
  AlertCircle
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function HospitalDetailPage() {
  const params = useParams()
  const router = useRouter()
  const hospitalId = parseInt(params.id as string)

  // RTK Query to fetch hospital details
  const { 
    data: hospitalResponse, 
    isLoading, 
    isError
  } = useGetHospitalByIdQuery(hospitalId, {
    skip: !hospitalId || isNaN(hospitalId)
  })

  // RTK Query to fetch specialties by hospital ID
  const { 
    data: specialtiesResponse, 
    isLoading: specialtiesLoading,
    isError: specialtiesError
  } = useGetSpecialtiesByHospitalIdQuery(
    { hospitalId, limit: 20, page: 1 }, 
    {
      skip: !hospitalId || isNaN(hospitalId)
    }
  )

  const hospital = hospitalResponse?.data
  const specialties = specialtiesResponse?.data || []

  // Mock data for display purposes (should come from backend)
  const mockExtensions = {
    gallery: [
      "/placeholder.svg?height=300&width=400",
      "/placeholder.svg?height=300&width=400",
      "/placeholder.svg?height=300&width=400",
    ],
    services: [
      "Cấp cứu 24/7",
      "Khám tổng quát", 
      "Xét nghiệm",
      "Chẩn đoán hình ảnh",
      "Phẫu thuật",
      "Hồi sức tích cực",
      "Khoa dược",
      "Dinh dưỡng"
    ],
    facilities: [
      { icon: Car, name: "Bãi đỗ xe", available: true },
      { icon: Wifi, name: "WiFi miễn phí", available: true },
      { icon: CreditCard, name: "Thanh toán thẻ", available: true },
      { icon: Shield, name: "Bảo hiểm y tế", available: true },
    ],
    workScheduling: {
      monday: "6:00 - 22:00",
      tuesday: "6:00 - 22:00", 
      wednesday: "6:00 - 22:00",
      thursday: "6:00 - 22:00",
      friday: "6:00 - 22:00",
      saturday: "6:00 - 18:00",
      sunday: "6:00 - 18:00",
      emergency: "24/7"
    },
    achievements: [
      "Bệnh viện hạng đặc biệt",
      "Chứng nhận ISO 9001:2015",
      "Giải thưởng chất lượng dịch vụ y tế 2023",
      "Top 10 bệnh viện tốt nhất Việt Nam"
    ]
  }

  // Error state
  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6 text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-red-700 mb-2">Lỗi tải dữ liệu</h3>
              <p className="text-red-600 mb-4">Không thể tải thông tin bệnh viện. Vui lòng thử lại sau.</p>
              <Button onClick={() => router.back()} variant="outline">
                Quay lại
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    )
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-64 bg-gray-200 rounded mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-48 bg-gray-200 rounded"></div>
                <div className="h-32 bg-gray-200 rounded"></div>
              </div>
              <div className="space-y-6">
                <div className="h-32 bg-gray-200 rounded"></div>
                <div className="h-48 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  // No hospital found
  if (!hospital) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Không tìm thấy bệnh viện</h3>
              <p className="text-muted-foreground mb-4">Bệnh viện với ID này không tồn tại hoặc đã bị xóa.</p>
              <Button onClick={() => router.push('/facilities')}>
                Về danh sách bệnh viện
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
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => router.back()}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Quay lại
        </Button>

        {/* Hospital Header */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6">
                                    <div className="md:w-1/3">
                    {hospital.logo || (hospital as { imageUrl?: string }).imageUrl ? (
                      <Image
                        src={hospital.logo || (hospital as { imageUrl?: string }).imageUrl || "/hospital-placeholder.svg"}
                        alt={hospital.name}
                        width={300}
                        height={200}
                        className="w-full h-48 object-cover rounded-lg"
                        onError={(e) => {
                          const target = e.currentTarget
                          target.src = "/hospital-placeholder.svg"
                        }}
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                        <Building className="h-12 w-12 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="md:w-2/3">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h1 className="text-3xl font-bold mb-2">{hospital.name}</h1>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary">{hospital.type}</Badge>
                          {hospital.verified && <Badge className="bg-green-500">Đã xác thực</Badge>}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 mr-2" />
                        {hospital.address}
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Phone className="h-4 w-4 mr-2" />
                        {hospital.phone}
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Clock className="h-4 w-4 mr-2" />
                        {hospital.workScheduling}
                      </div>
                      {hospital.website && (
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Globe className="h-4 w-4 mr-2" />
                          <Link href={hospital.website} target="_blank" className="text-blue-600 hover:underline">
                            {hospital.website}
                          </Link>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center mb-4">
                      <div className="flex items-center mr-6">
                        <Star className="h-5 w-5 text-yellow-400 fill-current mr-1" />
                        <span className="font-semibold text-lg">{hospital.rating || 'N/A'}</span>
                        <span className="text-sm text-muted-foreground ml-1">
                          ({hospital.reviews || 0} đánh giá)
                        </span>
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4 mr-1" />
                        Thành lập {hospital.establishYear}
                      </div>
                    </div>

                    <p className="text-muted-foreground mb-6">
                      {hospital.description}
                    </p>

                    <div className="flex gap-3">
                      <Link href={`/booking?facility=${hospital.hospitalId}`}>
                        <Button size="lg">
                          <Calendar className="h-4 w-4 mr-2" />
                          Đặt khám ngay
                        </Button>
                      </Link>
                      <Button variant="outline" size="lg">
                        <Phone className="h-4 w-4 mr-2" />
                        Gọi ngay
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Thống kê</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{hospital.totalBeds || 'N/A'}</div>
                    <div className="text-xs text-muted-foreground">Giường bệnh</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{hospital.totalDoctors || 'N/A'}</div>
                    <div className="text-xs text-muted-foreground">Bác sĩ</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{hospital.totalNurses || 'N/A'}</div>
                    <div className="text-xs text-muted-foreground">Y tá</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{specialties.length}</div>
                    <div className="text-xs text-muted-foreground">Chuyên khoa</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Map */}
            <Card>
              <CardHeader>
                <CardTitle>Vị trí</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {hospital.latitude && hospital.longitude ? (
                  <GoongMap
                    hospitals={[{
                      ...hospital,
                      id: hospital.hospitalId,
                      gallery: hospital.gallery ? JSON.parse(hospital.gallery) : [],
                    }]}
                    selectedHospital={null}
                    height="300px"
                  />
                ) : (
                  <div className="h-64 bg-gray-100 flex items-center justify-center">
                    <p className="text-muted-foreground">Chưa có thông tin vị trí</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Detailed Information Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Tổng quan</TabsTrigger>
            <TabsTrigger value="gallery">Hình ảnh</TabsTrigger>
            <TabsTrigger value="specialties">Chuyên khoa</TabsTrigger>
            <TabsTrigger value="services">Dịch vụ</TabsTrigger>
            <TabsTrigger value="schedule">Lịch làm việc</TabsTrigger>
            <TabsTrigger value="facilities">Tiện ích</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Giới thiệu</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {hospital.description}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Thành tích & Chứng nhận</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {mockExtensions.achievements.map((achievement, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm">{achievement}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="gallery" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Hình ảnh bệnh viện</CardTitle>
              </CardHeader>
              <CardContent>
                <HospitalGallery hospital={hospital} />
              </CardContent>
            </Card>
          </TabsContent>

                    <TabsContent value="specialties" className="space-y-6">
            {specialtiesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3 mb-4"></div>
                      <div className="h-8 bg-gray-200 rounded w-24"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : specialtiesError ? (
              <div className="grid grid-cols-1 gap-6">
                <Card className="border-yellow-200 bg-yellow-50">
                  <CardContent className="p-6 text-center">
                    <AlertCircle className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                    <p className="text-yellow-700">Không thể tải danh sách chuyên khoa</p>
                  </CardContent>
                </Card>
              </div>
            ) : specialties.length === 0 ? (
              <div className="grid grid-cols-1 gap-6">
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-muted-foreground">Bệnh viện này chưa có chuyên khoa nào</p>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {specialties.map((specialty, index) => (
                  <Card key={specialty.specialtyId || index}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>{specialty.name}</span>
                        <Badge variant="outline">
                          {specialty.doctorCount || 0} bác sĩ
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">
                        {specialty.description}
                      </p>
                      <Button variant="outline" size="sm">
                        <Calendar className="h-4 w-4 mr-2" />
                        Đặt khám
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="services" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Dịch vụ y tế</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {mockExtensions.services.map((service, index) => (
                    <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                      <Stethoscope className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium">{service}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Giờ làm việc</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(mockExtensions.workScheduling).map(([day, hours]) => (
                    <div key={day} className="flex justify-between items-center py-2 border-b last:border-b-0">
                      <span className="font-medium capitalize">
                        {day === 'monday' && 'Thứ Hai'}
                        {day === 'tuesday' && 'Thứ Ba'}
                        {day === 'wednesday' && 'Thứ Tư'}
                        {day === 'thursday' && 'Thứ Năm'}
                        {day === 'friday' && 'Thứ Sáu'}
                        {day === 'saturday' && 'Thứ Bảy'}
                        {day === 'sunday' && 'Chủ Nhật'}
                        {day === 'emergency' && 'Cấp cứu'}
                      </span>
                      <span className="text-muted-foreground">{hours}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="facilities" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Tiện ích & Dịch vụ hỗ trợ</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockExtensions.facilities.map((facility, index) => (
                    <div 
                      key={index} 
                      className={`flex items-center gap-3 p-4 rounded-lg border ${
                        facility.available 
                          ? 'bg-green-50 border-green-200 text-green-800' 
                          : 'bg-gray-50 border-gray-200 text-gray-500'
                      }`}
                    >
                      <facility.icon className="h-5 w-5" />
                      <span className="font-medium">{facility.name}</span>
                      {facility.available && (
                        <Badge variant="outline" className="ml-auto bg-green-100 text-green-700">
                          Có sẵn
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  )
} 