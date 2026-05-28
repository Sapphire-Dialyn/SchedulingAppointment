import { Card, CardContent } from "../ui/card"
import { Calendar, UserCheck, CreditCard, ArrowRight } from "lucide-react"

export function ProcessSection() {
  const steps = [
    {
      icon: Calendar,
      title: "1. Chọn bác sĩ và thời gian",
      description: "Tìm kiếm bác sĩ phù hợp và chọn thời gian khám thuận tiện",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: UserCheck,
      title: "2. Xác nhận thông tin",
      description: "Điền thông tin cá nhân và triệu chứng để bác sĩ chuẩn bị tốt nhất",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: CreditCard,
      title: "3. Thanh toán và nhận lịch",
      description: "Thanh toán trực tuyến và nhận xác nhận lịch khám qua email/SMS",
      color: "from-green-500 to-emerald-500",
    },
  ]

  return (
    <section className="py-20 section-gradient">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 bg-primary/10 backdrop-blur-sm rounded-full border border-primary/20 mb-6">
            <span className="text-sm font-medium text-primary">Đơn giản</span>
          </div>

          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Đặt lịch khám chỉ với 3 bước</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Quy trình đặt lịch đơn giản, nhanh chóng và an toàn
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-500 hover:-translate-y-2 border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm h-full">
                {/* Gradient background */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-10 group-hover:opacity-20 transition-opacity duration-300`}
                ></div>

                <CardContent className="p-8 text-center relative z-10 h-full flex flex-col">
                  <div
                    className={`w-16 h-16 bg-gradient-to-br ${step.color} rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}
                  >
                    <step.icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-4 group-hover:text-primary transition-colors duration-300">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                </CardContent>
              </Card>

              {/* Connector arrow */}
              {index < steps.length - 1 && (
                <div className="hidden md:flex absolute top-1/2 -right-4 transform -translate-y-1/2 z-20">
                  <div className="bg-white dark:bg-gray-800 rounded-full p-2 shadow-lg">
                    <ArrowRight className="h-5 w-5 text-primary" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-12">
          <div className="inline-flex items-center space-x-2 text-sm text-muted-foreground">
            <span>Chỉ mất</span>
            <span className="font-bold text-primary">2 phút</span>
            <span>để hoàn tất đặt lịch</span>
          </div>
        </div>
      </div>
    </section>
  )
}
