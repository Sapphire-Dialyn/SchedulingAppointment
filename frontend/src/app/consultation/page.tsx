"use client"

import { useState, useEffect } from "react"
import { Header } from "../../components/layout/header"
import { Footer } from "../../components/layout/footer"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Badge } from "../../components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../components/ui/breadcrumb"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
import { Search, Star, Clock, Video, MessageSquare, Calendar, ArrowRight } from "lucide-react"
import { useOnlineUsers } from "@/contexts/ChatContext";
import Link from "next/link"
import { useGetDoctorsByUserIdsQuery } from "@/services/doctorService";
import { useCreateConversationMutation } from "@/services/chatService"


export default function ConsultationPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSpecialty, setSelectedSpecialty] = useState("")
  const [selectedType, setSelectedType] = useState("")
  const [createConversation] = useCreateConversationMutation()
  const [userId, setUserId] = useState<number | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedId = localStorage.getItem('userId')
      if (storedId) {
        setUserId(Number(storedId))
      }
    }
  }, [])

  const consultationTypes = [
    {
      id: "video",
      title: "Tư vấn video",
      description: "Tư vấn trực tiếp qua video call với bác sĩ",
      icon: Video,
      price: "150.000đ",
      duration: "30 phút",
      color: "from-blue-500 to-cyan-500",
    },
    {
      id: "chat",
      title: "Tư vấn chat",
      description: "Trao đổi qua tin nhắn với bác sĩ",
      icon: MessageSquare,
      price: "100.000đ",
      duration: "Không giới hạn",
      color: "from-green-500 to-emerald-500",
    },
    {
      id: "appointment",
      title: "Đặt lịch khám",
      description: "Đặt lịch khám trực tiếp tại cơ sở y tế",
      icon: Calendar,
      price: "Theo cơ sở",
      duration: "45 phút",
      color: "from-purple-500 to-pink-500",
    },
  ]

  const handleChat = async (doctorUserId: number) => {
    if (userId === null) {
      alert("Vui lòng đăng nhập để bắt đầu trò chuyện.")
      return
    }
    try {
      const res = await createConversation({
        userA: userId,
        userB: doctorUserId,
      }).unwrap()
      window.location.href = `/messages?conversationId=${res.conversationId}`
    } catch (err: any) {
      const errorMessage =
        err?.data?.message || "Không thể bắt đầu trò chuyện. Vui lòng thử lại."
      console.error("Lỗi tạo cuộc trò chuyện:", err)
      alert(errorMessage)
    }
  }

  const onlineUserIdsSet = useOnlineUsers();
  const onlineUserIds = Array.from(onlineUserIdsSet);

  const { data: doctorsData } = useGetDoctorsByUserIdsQuery(
    { userIds: onlineUserIds },
    { skip: onlineUserIds.length === 0 }
  );

  // Doctors data loaded

  const doctors = doctorsData?.data || [];

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch =
      doctor.user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialty.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSpecialty = !selectedSpecialty || doctor.specialty.name === selectedSpecialty
    return matchesSearch && matchesSpecialty
  })

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">Trang chủ</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Tư vấn</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center px-4 py-2 bg-primary/10 backdrop-blur-sm rounded-full border border-primary/20 mb-6">
            <span className="text-sm font-medium text-primary">Tư vấn y tế trực tuyến</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Tư vấn</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Nhận tư vấn y tế từ các chuyên gia hàng đầu một cách nhanh chóng và tiện lợi
          </p>
        </div>

        {/* Consultation Types */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {consultationTypes.map((type) => (
            <Card
              key={type.id}
              className="group hover:shadow-xl transition-all duration-500 hover:-translate-y-2 overflow-hidden border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm"
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${type.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
              ></div>

              <CardHeader className="text-center relative z-10">
                <div
                  className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br ${type.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                >
                  <type.icon className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl group-hover:text-primary transition-colors duration-300">
                  {type.title}
                </CardTitle>
              </CardHeader>

              <CardContent className="text-center relative z-10">
                <p className="text-muted-foreground mb-4">{type.description}</p>
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span>Giá:</span>
                    <span className="font-semibold text-primary">{type.price}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Thời gian:</span>
                    <span>{type.duration}</span>
                  </div>
                </div>
                <Button className={`w-full bg-gradient-to-r ${type.color} hover:shadow-lg transition-all duration-300`}>
                  Chọn dịch vụ
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Tìm kiếm bác sĩ, chuyên khoa..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Chuyên khoa" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="Tim mạch">Tim mạch</SelectItem>
                  <SelectItem value="Nhi khoa">Nhi khoa</SelectItem>
                  <SelectItem value="Thần kinh">Thần kinh</SelectItem>
                </SelectContent>
              </Select>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Loại tư vấn" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="video">Video call</SelectItem>
                  <SelectItem value="chat">Chat</SelectItem>
                  <SelectItem value="appointment">Đặt lịch</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Doctors List */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Bác sĩ có sẵn</h2>

          <div className="grid grid-cols-1 gap-6">
            {filteredDoctors.map((doctor) => (
              <Card key={doctor.doctorId} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-20 w-20">
                        <AvatarImage src={doctor.user.avatar || "/placeholder.svg"} alt={doctor.user.fullName} />
                        <AvatarFallback className="text-lg">BS</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="text-xl font-semibold mb-1">{doctor.user.fullName}</h3>
                        <Badge variant="secondary" className="mb-2">
                          {doctor.specialty.name}
                        </Badge>
                        <p className="text-sm text-muted-foreground">{doctor.hospital.name}</p>
                      </div>
                    </div>

                    <div className="flex-1 space-y-3">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                          <span className="font-medium">{doctor.rating}</span>
                          <span className="text-sm text-muted-foreground ml-1">({doctor.reviews} đánh giá)</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{doctor.yearsOfExperience} kinh nghiệm</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            {true && <Badge className="bg-green-500 text-xs">Có sẵn</Badge>}
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleChat(doctor.user.userId)}
                          >
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Chat
                          </Button>
                          <Link href={`/calls?doctor=${doctor.doctorId}`}>
                            <Button variant="outline" size="sm">
                              <Video className="h-4 w-4 mr-2" />
                              Video
                            </Button>
                          </Link>
                          <Link href={`/booking?doctor=${doctor.doctorId}`}>
                            <Button size="sm">
                              <Calendar className="h-4 w-4 mr-2" />
                              Đặt khám
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <section className="mt-16 text-center">
          <Card className="p-12 bg-gradient-to-r from-blue-600 to-cyan-600 text-white border-0">
            <h2 className="text-3xl font-bold mb-4">Cần tư vấn khẩn cấp?</h2>
            <p className="text-lg mb-8 opacity-90">Đội ngũ bác sĩ trực 24/7 sẵn sàng hỗ trợ bạn</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
                Tư vấn ngay
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" className="bg-white text-blue-600 hover:bg-gray-100">
                Gọi hotline: 1900-xxxx
              </Button>
            </div>
          </Card>
        </section>
      </div>

      <Footer />
    </div>
  )
}
