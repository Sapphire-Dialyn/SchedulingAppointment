"use client"

import { Header } from "../../components/layout/header"
import { Footer } from "../../components/layout/footer"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Badge } from "../../components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../components/ui/breadcrumb"
import { Hospital, Heart, Brain, Eye, Bone, Baby, Stethoscope, ArrowRight, CheckCircle, Star, Quote, Award, MessageSquare } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useFilterDoctorsQuery } from "@/services/doctorService"

export default function ServicesPage() {
  const mainServices = [
    {
      id: "specialty",
      title: "Đặt khám theo Chuyên khoa",
      description: "Đặt lịch khám với các chuyên gia hàng đầu theo từng lĩnh vực y tế chuyên sâu",
      icon: Heart,
      color: "from-blue-500 to-cyan-500",
      features: ["Đa dạng chuyên khoa", "Bác sĩ giàu kinh nghiệm", "Thời gian linh hoạt"],
      link: "/booking?service=specialty"
    },
    {
      id: "doctor",
      title: "Đặt khám theo bác sĩ",
      description: "Chọn trực tiếp bác sĩ mà bạn tin tưởng để được tư vấn và điều trị",
      icon: Stethoscope,
      color: "from-purple-500 to-pink-500",
      features: ["Chọn bác sĩ yêu thích", "Lịch sử khám bệnh", "Tư vấn cá nhân hóa"],
      link: "/doctors"
    },
    {
      id: "hospital",
      title: "Đặt khám theo Bệnh viện",
      description: "Tìm và đặt lịch khám tại các bệnh viện uy tín, phù hợp nhu cầu của bạn",
      icon: Hospital,
      color: "from-green-500 to-yellow-100",
      features: [
        "Chọn bệnh viện mong muốn",
        "Xem thông tin và đánh giá",
        "Thủ tục đặt khám dễ dàng"
      ],
      link: "/facilities"
    },
  ];

  const specialties = [
    { name: "Tim mạch", icon: Heart, patients: "2,500+", color: "text-red-500" },
    { name: "Thần kinh", icon: Brain, patients: "1,800+", color: "text-purple-500" },
    { name: "Mắt", icon: Eye, patients: "3,200+", color: "text-blue-500" },
    { name: "Xương khớp", icon: Bone, patients: "2,100+", color: "text-orange-500" },
    { name: "Nhi khoa", icon: Baby, patients: "4,500+", color: "text-pink-500" },
    { name: "Nội tổng quát", icon: Stethoscope, patients: "3,800+", color: "text-green-500" },
  ]

  const doctors = useFilterDoctorsQuery({ page: 1, limit: 6 }).data?.data || []

  const testimonials = [
    {
      name: "Nguyễn Lan",
      comment:
        "Dịch vụ đặt khám rất tiện lợi, bác sĩ tư vấn tận tình và chu đáo. Tôi rất hài lòng với chất lượng dịch vụ.",
      rating: 5,
      image: "/placeholder.svg?height=60&width=60",
    },
    {
      name: "Trần Minh",
      comment: "Ứng dụng dễ sử dụng, đặt lịch nhanh chóng. Đội ngũ y tế chuyên nghiệp, thời gian khám đúng hẹn.",
      rating: 5,
      image: "/placeholder.svg?height=60&width=60",
    },
    {
      name: "Lê Hoa",
      comment:
        "Tôi đã sử dụng dịch vụ nhiều lần và luôn được phục vụ tốt. Bác sĩ nhiệt tình, kết quả điều trị hiệu quả.",
      rating: 5,
      image: "/placeholder.svg?height=60&width=60",
    },
  ]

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
              <BreadcrumbPage>Dịch vụ</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-primary/10 backdrop-blur-sm rounded-full border border-primary/20 mb-6">
            <span className="text-sm font-medium text-primary">Dịch vụ chăm sóc sức khỏe</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Dịch vụ</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Chúng tôi cung cấp đa dạng dịch vụ y tế chất lượng cao, từ khám tổng quát đến các chuyên khoa sâu, giúp bạn
            chăm sóc sức khỏe một cách toàn diện và hiệu quả.
          </p>
        </div>

        {/* Main Services */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {mainServices.map((service) => (
            <Card
              key={service.id}
              className="group hover:shadow-xl transition-all duration-500 hover:-translate-y-2 overflow-hidden border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm"
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
              ></div>

              <CardHeader className="text-center relative z-10">
                <div
                  className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br ${service.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                >
                  <service.icon className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl group-hover:text-primary transition-colors duration-300">
                  {service.title}
                </CardTitle>
              </CardHeader>

              <CardContent className="text-center relative z-10">
                <p className="text-muted-foreground mb-6">{service.description}</p>

                <div className="space-y-2 mb-6">
                  {service.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center text-sm">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                      {feature}
                    </div>
                  ))}
                </div>

                <Link href={service.link}>
                  <Button
                    className={`w-full bg-gradient-to-r ${service.color} hover:shadow-lg transition-all duration-300`}
                  >
                    Đặt khám ngay
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Specialties Section */}
        <section className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Nhiều chuyên khoa khác nhau</h2>
            <p className="text-lg text-muted-foreground">
              Đội ngũ bác sĩ chuyên khoa giàu kinh nghiệm, đáp ứng mọi nhu cầu chăm sóc sức khỏe của bạn
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {specialties.map((specialty, index) => (
              <Card
                key={index}
                className="text-center p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <specialty.icon className={`h-12 w-12 mx-auto mb-4 ${specialty.color}`} />
                <h3 className="font-semibold mb-2">{specialty.name}</h3>
                <p className="text-sm text-muted-foreground">{specialty.patients}</p>
                <p className="text-xs text-muted-foreground">bệnh nhân</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="py-20 dark:from-slate-900 dark:to-slate-800">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-800 dark:text-white">Gặp gỡ các Chuyên gia</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Đội ngũ y bác sĩ tận tâm của chúng tôi cam kết mang lại dịch vụ chăm sóc sức khỏe chất lượng hàng đầu cho bạn và gia đình.
              </p>
            </div>

            {/* Bố cục lưới cho các thẻ bác sĩ */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {doctors.map((doctor) => (
                // Bọc toàn bộ thẻ trong Link để tăng trải nghiệm người dùng
                <Link href={`/booking?service=doctor&doctorId=${doctor.doctorId}`} key={doctor.doctorId}>
                  <Card className="group flex flex-col h-full bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border border-slate-200/80 dark:border-slate-700/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-primary/10 hover:-translate-y-1 transition-all duration-300">
                    <CardContent className="p-6 flex flex-col items-center text-center">
                      <div className="relative w-32 h-32 mb-5">
                        <Image
                          src={doctor.user.avatar || "/placeholder.svg"}
                          alt={doctor.user.fullName}
                          fill
                          className="rounded-full object-cover border-4 border-white dark:border-slate-800 shadow-lg"
                        />
                      </div>
                      <h3 className="font-bold text-xl text-gray-900 dark:text-white mb-1">{doctor.user.fullName}</h3>
                      <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 mb-4 font-semibold">
                        {doctor.specialty.name}
                      </Badge>
                      
                      <div className="w-full border-t border-slate-200 dark:border-slate-700 my-4"></div>

                      {/* Nhóm thông tin chi tiết */}
                      <div className="w-full space-y-3 text-left text-sm">
                        <div className="flex items-center text-muted-foreground">
                            <Award className="h-4 w-4 mr-3 text-primary/80" />
                            <span>{doctor.yearsOfExperience || "Nhiều"} năm kinh nghiệm</span>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                            <MessageSquare className="h-4 w-4 mr-3 text-primary/80" />
                            {/* Giả lập số lượng đánh giá */}
                            <span>{Math.floor(Math.random() * 100) + 50} lượt đánh giá</span>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <div className="flex items-center mr-3">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${i < Math.floor(doctor.rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
                              />
                            ))}
                          </div>
                          <span className="font-semibold text-gray-700 dark:text-slate-300">{doctor.rating?.toFixed(1) || "5.0"}</span>
                        </div>
                      </div>

                    </CardContent>
                    {/* Nút bấm được thiết kế lại, nổi bật hơn */}
                    <div className="mt-auto p-6 pt-0">
                      <Button className="w-full bg-primary/90 group-hover:bg-primary transition-all duration-300 font-bold">
                        Đặt Lịch Ngay
                      </Button>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>

            <div className="text-center mt-16">
              <Link href="/doctors">
                <Button variant="outline" size="lg" className="bg-transparent">
                  Xem tất cả bác sĩ
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-800 dark:text-white">Bệnh Nhân Nói Gì Về Chúng Tôi?</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Sự hài lòng và sức khỏe của bạn là động lực và niềm tự hào lớn nhất của HealthSche.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="relative flex flex-col bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-8 shadow-sm hover:shadow-xl hover:shadow-cyan-500/10 transition-all duration-300">
                    <Quote className="absolute top-6 right-6 h-12 w-12 text-cyan-500/10" />
                    
                    <div className="flex items-center mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                      ))}
                    </div>

                    <p className="text-muted-foreground mb-6 italic text-base leading-relaxed">&ldquo;{testimonial.comment}&rdquo;</p>

                    <div className="mt-auto flex items-center">
                      <div className="relative w-12 h-12 mr-4">
                        <Image
                          src={testimonial.image || "/placeholder.svg"}
                          alt={testimonial.name}
                          fill
                          className="rounded-full object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">{testimonial.name}</h4>
                        <p className="text-sm text-muted-foreground">Đã xác minh</p>
                      </div>
                    </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="text-center">
          <Card className="p-12 bg-gradient-to-r from-blue-600 to-cyan-600 text-white border-0">
            <h2 className="text-3xl font-bold mb-4">Sẵn sàng chăm sóc sức khỏe của bạn?</h2>
            <p className="text-lg mb-8 opacity-90">
              Đặt lịch khám ngay hôm nay để được tư vấn từ các chuyên gia hàng đầu
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/booking">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
                  Đặt khám ngay
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/guide">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                  Tìm hiểu thêm
                </Button>
              </Link>
            </div>
          </Card>
        </section>
      </div>

      <Footer />
    </div>
  )
}
