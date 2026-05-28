import { Card, CardContent } from "../ui/card"
import { Star, Quote } from "lucide-react"
import Image from "next/image"

export function TestimonialsSection() {
  const testimonials = [
    {
      id: 1,
      name: "Nguyễn Thị Lan",
      location: "TP. Hồ Chí Minh",
      rating: 5,
      comment: "Dịch vụ rất tốt, bác sĩ tận tình và chu đáo. Đặt lịch rất dễ dàng và nhanh chóng.",
      image: "/avatar_guest_hoa.png?height=60&width=60",
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      id: 2,
      name: "Trần Văn Minh",
      location: "Hà Nội",
      rating: 5,
      comment: "Ứng dụng rất tiện lợi, giúp tôi tiết kiệm được rất nhiều thời gian. Bác sĩ chuyên nghiệp.",
      image: "/avatar_guest_hoa.png?height=60&width=60",
      gradient: "from-purple-500 to-pink-500",
    },
    {
      id: 3,
      name: "Lê Thị Hoa",
      location: "Đà Nẵng",
      rating: 5,
      comment: "Tôi rất hài lòng với dịch vụ. Quy trình đặt lịch đơn giản và bác sĩ rất nhiệt tình.",
      image: "/avatar_guest_hoa.png?height=60&width=60",
      gradient: "from-green-500 to-emerald-500",
    },
  ]

  return (
    <section className="py-20 section-gradient">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 bg-primary/10 backdrop-blur-sm rounded-full border border-primary/20 mb-6">
            <span className="text-sm font-medium text-primary">Đánh giá</span>
          </div>

          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Nhận xét từ bệnh nhân</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Hàng nghìn bệnh nhân đã tin tưởng và sử dụng dịch vụ của chúng tôi
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <Card
              key={testimonial.id}
              className="group hover:shadow-xl transition-all duration-500 hover:-translate-y-2 overflow-hidden border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm relative"
            >
              {/* Gradient background */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${testimonial.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
              ></div>

              <CardContent className="p-6 relative z-10">
                <Quote className="h-10 w-10 text-primary/20 mb-4 absolute top-4 right-4 opacity-50 group-hover:opacity-100 transition-opacity duration-300" />

                <div className="flex items-center mb-6">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>

                <p className="text-gray-600 dark:text-gray-300">
                  &ldquo;{testimonial.comment}&rdquo;
                </p>

                <div className="flex items-center">
                  <div className="relative h-12 w-12 mr-4">
                    <Image
                      src={testimonial.image || "/placeholder.svg"}
                      alt={testimonial.name}
                      fill
                      className="rounded-full object-cover border-2 border-white dark:border-gray-700 shadow-md group-hover:shadow-lg transition-all duration-300"
                    />
                  </div>
                  <div>
                    <h4 className="font-semibold group-hover:text-primary transition-colors duration-300">
                      {testimonial.name}
                    </h4>
                    <p className="text-sm text-muted-foreground">{testimonial.location}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
