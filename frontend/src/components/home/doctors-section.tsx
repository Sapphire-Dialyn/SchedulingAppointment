"use client"

import { Card, CardContent } from "../ui/card"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { Star, MapPin, ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useGetTopRatedDoctorsQuery } from "@/services/doctorService"

export function DoctorsSection() {
  const { data, isLoading } = useGetTopRatedDoctorsQuery()
  const doctors = data?.data || []

  if (isLoading) {
    return (
      <section className="py-20 text-center">
        <p>Đang tải danh sách bác sĩ nổi bật...</p>
      </section>
    )
  }

  return (
    <section className="py-20 bg-gradient-to-b from-white to-blue-50/50 dark:from-gray-900 dark:to-blue-950/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-primary/10 backdrop-blur-sm rounded-full border border-primary/20 mb-6">
            <span className="text-sm font-medium text-primary">Chuyên gia y tế</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Đội ngũ bác sĩ nổi bật</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Các bác sĩ hàng đầu với nhiều năm kinh nghiệm và được bệnh nhân tin tưởng
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {doctors.map((doctor) => (
            <Card
              key={doctor.doctorId}
              className="group hover:shadow-xl transition-all duration-500 hover:-translate-y-2 overflow-hidden border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm"
            >
              <CardContent className="p-0">
                <div className="relative h-48 overflow-hidden">
                  <div
                    className={`absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-500 opacity-20 group-hover:opacity-30 transition-opacity duration-300 z-10`}
                  ></div>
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

                    <div className="flex items-center">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${i < Math.floor(doctor.rating)
                                ? "text-yellow-400 fill-yellow-400"
                                : "text-gray-300"
                              }`}
                          />
                        ))}
                        <span className="font-medium ml-2">{doctor.rating.toFixed(1)}</span>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground">{doctor.yearsOfExperience} kinh nghiệm</p>
                  </div>

                  <Link href={`/booking?doctor=${doctor.doctorId}`}>
                    <Button
                      className={`w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-lg transition-all duration-300 group-hover:scale-[1.02]`}
                    >
                      <span>Đặt khám</span>
                      <ArrowRight className="ml-2 h-4 w-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <Link href="/doctors">
            <Button
              size="lg"
              variant="outline"
              className="border-primary/30 hover:bg-primary/10 hover:border-primary transition-all duration-300 group"
            >
              Xem tất cả bác sĩ
              <ArrowRight className="ml-2 h-5 w-5 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
