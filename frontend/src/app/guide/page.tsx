"use client"

import { Header } from "../../components/layout/header"
import { Footer } from "../../components/layout/footer"
import { Card, CardContent } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../components/ui/breadcrumb"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../components/ui/accordion"
import {
  Calendar,
  CreditCard,
  Phone,
  FileText,
  Users,
  Shield,
  Clock,
  HelpCircle,
  Play,
  BookOpen,
  Video,
} from "lucide-react"
import Link from "next/link"

export default function GuidePage() {
  const guideSteps = [
    {
      step: 1,
      title: "Tạo tài khoản",
      description: "Đăng ký tài khoản với email hoặc số điện thoại",
      icon: Users,
      details: [
        "Truy cập website HealthSche",
        "Nhấn nút 'Đăng ký' ở góc phải màn hình",
        "Điền thông tin cá nhân: họ tên, email, số điện thoại",
        "Xác thực qua email hoặc SMS",
        "Hoàn tất đăng ký và đăng nhập",
      ],
    },
    {
      step: 2,
      title: "Chọn dịch vụ khám",
      description: "Lựa chọn loại hình khám bệnh phù hợp",
      icon: Calendar,
      details: [
        "Chọn 'Đặt khám theo chuyên khoa' hoặc 'Đặt khám theo bác sĩ'",
        "Tìm kiếm theo tên bác sĩ, chuyên khoa hoặc bệnh viện",
        "Xem thông tin chi tiết về bác sĩ và đánh giá",
        "So sánh giá và thời gian khám",
        "Chọn bác sĩ phù hợp với nhu cầu",
      ],
    },
    {
      step: 3,
      title: "Đặt lịch khám",
      description: "Chọn ngày giờ khám phù hợp",
      icon: Clock,
      details: [
        "Xem lịch trống của bác sĩ",
        "Chọn ngày và giờ khám thuận tiện",
        "Chọn loại dịch vụ (khám thường, VIP, tư vấn online)",
        "Điền thông tin bệnh nhân và triệu chứng",
        "Xác nhận thông tin đặt lịch",
      ],
    },
    {
      step: 4,
      title: "Thanh toán",
      description: "Thanh toán trực tuyến an toàn",
      icon: CreditCard,
      details: [
        "Chọn phương thức thanh toán (thẻ, ví điện tử, chuyển khoản)",
        "Nhập thông tin thanh toán",
        "Xác nhận giao dịch",
        "Nhận xác nhận thanh toán thành công",
        "Lưu hóa đơn điện tử",
      ],
    },
    {
      step: 5,
      title: "Nhận xác nhận",
      description: "Nhận thông tin lịch khám qua email/SMS",
      icon: FileText,
      details: [
        "Nhận email xác nhận lịch khám",
        "Nhận SMS nhắc nhở trước giờ khám",
        "Tải ứng dụng để quản lý lịch khám",
        "Chuẩn bị giấy tờ cần thiết",
        "Đến đúng giờ hẹn tại cơ sở y tế",
      ],
    },
  ]

  const faqs = [
    {
      question: "Làm thế nào để hủy lịch khám?",
      answer:
        "Bạn có thể hủy lịch khám bằng cách đăng nhập vào tài khoản, vào mục 'Lịch khám của tôi', chọn lịch cần hủy và nhấn 'Hủy lịch'. Lưu ý: phải hủy trước 24 giờ để được hoàn tiền 100%.",
    },
    {
      question: "Tôi có thể thay đổi thời gian khám không?",
      answer:
        "Có, bạn có thể thay đổi thời gian khám nếu bác sĩ còn lịch trống. Vào 'Lịch khám của tôi', chọn 'Thay đổi lịch' và chọn thời gian mới phù hợp.",
    },
    {
      question: "Làm sao biết bác sĩ có uy tín không?",
      answer:
        "Tất cả bác sĩ trên hệ thống đều được xác thực bằng cấp và kinh nghiệm. Bạn có thể xem thông tin chi tiết, đánh giá từ bệnh nhân khác và thành tích chuyên môn của bác sĩ.",
    },
    {
      question: "Tôi cần chuẩn bị gì khi đi khám?",
      answer:
        "Cần mang theo CMND/CCCD, thẻ bảo hiểm y tế (nếu có), kết quả xét nghiệm cũ (nếu có) và danh sách thuốc đang sử dụng. Đến đúng giờ hẹn và mang theo mã đặt lịch.",
    },
    {
      question: "Có thể đặt lịch cho người khác không?",
      answer:
        "Có, bạn có thể đặt lịch cho người thân. Khi đặt lịch, chọn 'Đặt cho người khác' và điền đầy đủ thông tin của người cần khám.",
    },
    {
      question: "Phí dịch vụ đặt lịch là bao nhiêu?",
      answer:
        "Hiện tại, việc đặt lịch qua HealthSche hoàn toàn miễn phí. Bạn chỉ cần thanh toán phí khám bệnh theo quy định của từng cơ sở y tế.",
    },
  ]

  const supportOptions = [
    {
      title: "Hotline 24/7",
      description: "Gọi ngay để được hỗ trợ",
      icon: Phone,
      contact: "1900-xxxx",
      action: "Gọi ngay",
    },
    {
      title: "Chat trực tuyến",
      description: "Nhắn tin với tư vấn viên",
      icon: HelpCircle,
      contact: "Online",
      action: "Chat ngay",
    },
    {
      title: "Email hỗ trợ",
      description: "Gửi email cho chúng tôi",
      icon: FileText,
      contact: "support@healthsche.com",
      action: "Gửi email",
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
              <BreadcrumbPage>Hướng dẫn</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-primary/10 backdrop-blur-sm rounded-full border border-primary/20 mb-6">
            <BookOpen className="w-4 h-4 mr-2" />
            <span className="text-sm font-medium text-primary">Hướng dẫn sử dụng</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Hướng dẫn</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Hướng dẫn chi tiết cách sử dụng dịch vụ đặt lịch khám bệnh trực tuyến HealthSche
          </p>
        </div>

        {/* Video Guide */}
        <Card className="mb-16 overflow-hidden">
          <div className="relative h-64 md:h-96 bg-gradient-to-r from-blue-600 to-cyan-600 flex items-center justify-center">
            <div className="text-center text-white">
              <Play className="h-16 w-16 mx-auto mb-4 opacity-80" />
              <h3 className="text-xl font-semibold mb-2">Video hướng dẫn chi tiết</h3>
              <p className="text-white/80 mb-4">Xem video để hiểu rõ cách đặt lịch khám</p>
              <Button className="bg-white text-blue-600 hover:bg-gray-100">
                <Video className="mr-2 h-4 w-4" />
                Xem video
              </Button>
            </div>
          </div>
        </Card>

        {/* Step by Step Guide */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Hướng dẫn từng bước</h2>
            <p className="text-lg text-muted-foreground">Làm theo 5 bước đơn giản để đặt lịch khám thành công</p>
          </div>

          <div className="space-y-8">
            {guideSteps.map((step, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-lg transition-all duration-300">
                <CardContent className="p-8">
                  <div className="flex flex-col md:flex-row items-start gap-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {step.step}
                      </div>
                      <div className="hidden md:block">
                        <step.icon className="h-8 w-8 text-primary" />
                      </div>
                    </div>

                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                      <p className="text-muted-foreground mb-4">{step.description}</p>

                      <div className="space-y-2">
                        {step.details.map((detail, idx) => (
                          <div key={idx} className="flex items-start text-sm">
                            <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                            <span>{detail}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {index < guideSteps.length - 1 && (
                      <div className="hidden md:flex w-8 justify-center">
                        <div className="w-px h-16 bg-gradient-to-b from-primary to-transparent"></div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Câu hỏi thường gặp</h2>
            <p className="text-lg text-muted-foreground">Những thắc mắc phổ biến khi sử dụng dịch vụ</p>
          </div>

          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="bg-white dark:bg-gray-800 rounded-lg px-6 border shadow-sm"
                >
                  <AccordionTrigger className="text-left font-medium py-4 hover:text-primary">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* Support Section */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Cần hỗ trợ thêm?</h2>
            <p className="text-lg text-muted-foreground">Đội ngũ hỗ trợ khách hàng 24/7 sẵn sàng giúp đỡ bạn</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {supportOptions.map((option, index) => (
              <Card key={index} className="text-center p-6 hover:shadow-lg transition-all duration-300">
                <option.icon className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">{option.title}</h3>
                <p className="text-muted-foreground mb-4">{option.description}</p>
                <p className="font-medium mb-4">{option.contact}</p>
                <Button className="w-full">{option.action}</Button>
              </Card>
            ))}
          </div>
        </section>

        {/* Quick Start CTA */}
        <section className="text-center">
          <Card className="p-12 bg-gradient-to-r from-green-600 to-emerald-600 text-white border-0">
            <Shield className="h-16 w-16 mx-auto mb-6 opacity-80" />
            <h2 className="text-3xl font-bold mb-4">Sẵn sàng bắt đầu?</h2>
            <p className="text-lg mb-8 opacity-90">Chỉ cần 5 phút để đặt lịch khám với bác sĩ uy tín</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/booking">
                <Button size="lg" className="bg-white text-green-600 hover:bg-gray-100">
                  Đặt khám ngay
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button size="lg" variant="outline" className="bg-white text-green-600 hover:bg-gray-100">
                  Tạo tài khoản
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
