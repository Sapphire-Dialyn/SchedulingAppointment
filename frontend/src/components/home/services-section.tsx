import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import { Heart, Brain, Eye, Bone, Baby, Stethoscope, ArrowRight } from "lucide-react"
import Link from "next/link"

export function ServicesSection() {
  const services = [
    {
      icon: Heart,
      title: "Tim mạch",
      description: "Khám và điều trị các bệnh về tim mạch",
      color: "from-red-500 to-pink-500",
      iconColor: "text-red-500",
      bgColor: "bg-red-50 dark:bg-red-900/20",
    },
    {
      icon: Brain,
      title: "Thần kinh",
      description: "Chuyên khoa thần kinh và tâm thần",
      color: "from-purple-500 to-indigo-500",
      iconColor: "text-purple-500",
      bgColor: "bg-purple-50 dark:bg-purple-900/20",
    },
    {
      icon: Eye,
      title: "Mắt",
      description: "Khám mắt và điều trị các bệnh về mắt",
      color: "from-blue-500 to-cyan-500",
      iconColor: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
    },
    {
      icon: Bone,
      title: "Xương khớp",
      description: "Chấn thương và bệnh lý xương khớp",
      color: "from-orange-500 to-amber-500",
      iconColor: "text-orange-500",
      bgColor: "bg-orange-50 dark:bg-orange-900/20",
    },
    {
      icon: Baby,
      title: "Nhi khoa",
      description: "Chăm sóc sức khỏe trẻ em",
      color: "from-pink-500 to-rose-500",
      iconColor: "text-pink-500",
      bgColor: "bg-pink-50 dark:bg-pink-900/20",
    },
    {
      icon: Stethoscope,
      title: "Nội tổng quát",
      description: "Khám tổng quát và tư vấn sức khỏe",
      color: "from-green-500 to-emerald-500",
      iconColor: "text-green-500",
      bgColor: "bg-green-50 dark:bg-green-900/20",
    },
  ]

  return (
    <section className="py-20 section-gradient">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 bg-primary/10 backdrop-blur-sm rounded-full border border-primary/20 mb-6">
            <span className="text-sm font-medium text-primary">Dịch vụ y tế</span>
          </div>

          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Dịch vụ</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Đa dạng chuyên khoa với đội ngũ bác sĩ giàu kinh nghiệm
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {services.map((service, index) => (
            <Card
              key={index}
              className="group hover:shadow-xl transition-all duration-500 hover:-translate-y-1 overflow-hidden border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm"
            >
              {/* Gradient background */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
              ></div>

              <CardHeader className="text-center relative z-10">
                <div
                  className={`w-16 h-16 mx-auto mb-4 rounded-full ${service.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform`}
                >
                  <service.icon className={`h-8 w-8 ${service.iconColor}`} />
                </div>
                <CardTitle className="text-xl group-hover:text-primary transition-colors duration-300">
                  {service.title}
                </CardTitle>
              </CardHeader>

              <CardContent className="text-center relative z-10">
                <p className="text-muted-foreground mb-6">{service.description}</p>
                <Link href={`/booking?specialty=${service.title.toLowerCase()}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="group-hover:bg-gradient-to-r group-hover:from-primary group-hover:to-primary/80 group-hover:text-white group-hover:border-primary transition-all duration-300"
                  >
                    <span>Đặt khám ngay</span>
                    <ArrowRight className="ml-2 h-4 w-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <Link href="/services">
            <Button
              size="lg"
              className="bg-gradient-to-r from-primary to-primary/80 hover:shadow-lg hover:shadow-primary/30 transition-all duration-300"
            >
              Xem tất cả dịch vụ
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
