"use client"

import { Button } from "../ui/button"
import { ArrowRight, Play, Heart, Shield, Clock } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export function HeroSection() {
  return (
    <section className="relative overflow-hidden hero-gradient min-h-screen flex items-center">
      {/* Floating background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full animate-float"></div>
        <div className="absolute top-40 right-20 w-16 h-16 bg-blue-400/20 rounded-full animate-float delay-1000"></div>
        <div className="absolute bottom-32 left-1/4 w-12 h-12 bg-cyan-300/15 rounded-full animate-float delay-2000"></div>
        <div className="absolute bottom-20 right-1/3 w-24 h-24 bg-white/5 rounded-full animate-float delay-500"></div>
      </div>

      {/* Blur overlay for smooth transition */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white dark:to-gray-900 opacity-90 pointer-events-none"></div>

      {/* Additional border blur effect */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white dark:from-gray-900 to-transparent backdrop-blur-sm pointer-events-none"></div>

      <div className="container mx-auto px-4 py-20 relative z-10 bg-transparent">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="text-white space-y-8">
            <div className="space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full border border-white/30">
                <Shield className="w-4 h-4 mr-2" />
                <span className="text-sm font-medium">Đặt lịch an toàn & tin cậy</span>
              </div>

              <h1 className="text-4xl lg:text-7xl font-bold leading-tight">
                ĐẶT LỊCH KHÁM
                <br />
                <span className="text-gradient bg-gradient-to-r from-yellow-300 via-yellow-200 to-white bg-clip-text text-transparent">
                  Dễ dàng - Nhanh chóng
                </span>
              </h1>

              <h2 className="text-xl lg:text-2xl font-medium text-white/90 leading-relaxed">
                Chủ động cho sức khỏe của bạn
                <br />
                <span className="text-lg text-white/80">
                  Sức khỏe trong tay bạn - đặt lịch khám nhanh, gặp bác sĩ chuẩn, không cần chờ đợi.
                </span>
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/booking">
                <Button
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-gray-100 font-semibold px-8 py-4 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 animate-pulse-glow"
                >
                  Đặt khám ngay
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/guide" className="flex items-center">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-[0.5px] border-cyan-600 text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 hover:text-gray-300 transition-colors duration-200 px-8 py-4 text-lg rounded-xl shadow-md"
                >
                  <Play className="mr-2 h-5 w-5" />
                  Xem video hướng dẫn
                </Button>
              </Link>
            </div>

            {/* Feature tags */}
            <div className="flex flex-wrap gap-3">
              <span className="px-4 py-2 bg-white/20 text-white text-sm rounded-full border border-white/30 backdrop-blur-sm">
                <Clock className="w-4 h-4 inline mr-2" />
                Đặt khám nhanh
              </span>
              <span className="px-4 py-2 bg-white/20 text-white text-sm rounded-full border border-white/30 backdrop-blur-sm">
                <Heart className="w-4 h-4 inline mr-2" />
                Lấy số thứ tự trực tuyến
              </span>
              <span className="px-4 py-2 bg-white/20 text-white text-sm rounded-full border border-white/30 backdrop-blur-sm">
                <Shield className="w-4 h-4 inline mr-2" />
                Tư vấn từ xa
              </span>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 pt-8">
              <div className="text-center">
                <div className="text-3xl lg:text-4xl font-bold">1000+</div>
                <div className="text-sm opacity-80">Bác sĩ</div>
              </div>
              <div className="text-center">
                <div className="text-3xl lg:text-4xl font-bold">50+</div>
                <div className="text-sm opacity-80">Bệnh viện</div>
              </div>
              <div className="text-center">
                <div className="text-3xl lg:text-4xl font-bold">10k+</div>
                <div className="text-sm opacity-80">Bệnh nhân</div>
              </div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative flex justify-center lg:justify-end">
            <div className="relative z-10">
              <div className="relative">
                <Image
                  src="/doctor_sample.png?height=600&width=500"
                  alt="Doctor consultation"
                  width={500}
                  height={600}
                  className="rounded-2xl shadow-2xl animate-float"
                />

                {/* Floating cards */}
                <div className="absolute -top-4 -left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg animate-float delay-500">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700">Bác sĩ online</span>
                  </div>
                </div>

                <div className="absolute -bottom-4 -right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg animate-float delay-1000">
                  <div className="flex items-center space-x-2">
                    <Heart className="w-4 h-4 text-red-500" />
                    <span className="text-sm font-medium text-gray-700">24/7 hỗ trợ</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Background decorative elements */}
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-yellow-300/20 rounded-full opacity-60 animate-pulse"></div>
            <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-white/10 rounded-full opacity-40 animate-pulse delay-1000"></div>
          </div>
        </div>
      </div>
    </section>
  )
}
