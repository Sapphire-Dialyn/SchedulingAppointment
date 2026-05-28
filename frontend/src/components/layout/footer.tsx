import Link from "next/link"
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from "lucide-react"
import { Button } from "../ui/button"

export function Footer() {
  return (
    <footer className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 text-gray-700 dark:text-gray-300">
      <div className="container mx-auto px-4 py-12">
        {/* Top section with gradient */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 p-8 mb-12">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,rgba(255,255,255,0.5),transparent)]"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-white max-w-md">
              <h3 className="text-2xl font-bold mb-2">Đặt lịch khám ngay hôm nay</h3>
              <p className="text-white/80">Chăm sóc sức khỏe chủ động, không phải chờ đợi</p>
            </div>
            <div className="flex gap-4">
              <Link href="/booking?service=specialty" passHref>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/30 text-black hover:bg-white/10"
                >
                  <span>Đặt lịch ngay</span>
                </Button>
              </Link>
              <Button variant="outline" className="border-white/30 text-black hover:bg-white/10">
                Tìm hiểu thêm
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <span className="text-white font-bold text-lg">H</span>
              </div>
              <span className="text-xl font-bold">
                <span className="text-gradient bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 bg-clip-text text-transparent">
                  Health
                </span>
                <span className="text-gray-800 dark:text-white">Sche</span>
              </span>
            </div>
            <p className="text-sm opacity-90 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              123 Đường ABC, Quận 1, TP.HCM
            </p>
            <p className="text-sm opacity-90 flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              cskh@healthsche.com
            </p>
            <p className="text-sm opacity-90 flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" />
              0919587468
            </p>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h3 className="font-semibold text-primary">Dịch vụ</h3>
            <ul className="space-y-2 text-sm opacity-90">
              <li>
                <Link href="facilities" className="hover:text-primary transition-colors">
                  Đặt khám tại cơ sở
                </Link>
              </li>
              <li>
                <Link href="doctors" className="hover:text-primary transition-colors">
                  Đặt khám bác sĩ
                </Link>
              </li>
              <li>
                <Link href="booking?service=specialty" className="hover:text-primary transition-colors">
                  Đặt khám chuyên khoa
                </Link>
              </li>
            </ul>
          </div>

          {/* Medical Facilities */}
          <div className="space-y-4">
            <h3 className="font-semibold text-primary">Cơ sở y tế</h3>
            <ul className="space-y-2 text-sm opacity-90">
              <li>
                <Link href="/facilities/hospitals" className="hover:text-primary transition-colors">
                  Bệnh viện công
                </Link>
              </li>
              <li>
                <Link href="/facilities/private" className="hover:text-primary transition-colors">
                  Bệnh viện tư
                </Link>
              </li>
              <li>
                <Link href="/facilities/clinics" className="hover:text-primary transition-colors">
                  Phòng khám
                </Link>
              </li>
              <li>
                <Link href="/facilities/centers" className="hover:text-primary transition-colors">
                  Phòng mạch
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Contact */}
          <div className="space-y-4">
            <h3 className="font-semibold text-primary">Liên hệ hợp tác</h3>
            <ul className="space-y-2 text-sm opacity-90">
              <li>
                <Link href="/about" className="hover:text-primary transition-colors">
                  Về HealthSche
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary transition-colors">
                  Giới thiệu
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-primary transition-colors">
                  Điều khoản dịch vụ
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-primary transition-colors">
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link href="/guide" className="hover:text-primary transition-colors">
                  Quy định sử dụng
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Social Media & Copyright */}
        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex space-x-4 mb-4 md:mb-0">
              <Link
                href="#"
                className="hover:text-primary transition-colors p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Facebook className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="hover:text-primary transition-colors p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Twitter className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="hover:text-primary transition-colors p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Instagram className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="hover:text-primary transition-colors p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Youtube className="h-5 w-5" />
              </Link>
            </div>
            <p className="text-sm opacity-90">© 2024 HealthSche. Tất cả quyền được bảo lưu.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
