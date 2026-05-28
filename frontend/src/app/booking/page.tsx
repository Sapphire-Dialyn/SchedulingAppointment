"use client"

import { useState, Suspense } from "react"
import { useSearchParams } from 'next/navigation'
import Link from "next/link"

// Layout Components
import { Header } from "../../components/layout/header"
import { Footer } from "../../components/layout/footer"

// Booking Step Components
import { SpecialtySelection } from "../../components/booking/specialty-selection"
import { DateTimeSelection } from "../../components/booking/datetime-selection"
import { ServiceSelection } from "../../components/booking/service-selection"
import { BookingConfirmation } from "../../components/booking/booking-confirmation"
import { PaymentStep } from "../../components/booking/payment-step"

// UI Components
import { Progress } from "../../components/ui/progress"
import { Card, CardContent } from "../../components/ui/card"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../components/ui/breadcrumb"

import { cn } from "../../lib/utils"
import { BookingData } from "../../services/appointmentService"

function BookingContent() {
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);

  const [bookingData, setBookingData] = useState<BookingData>(() => {
    const doctorIdParam = searchParams.get('doctorId');
    const hospitalIdParam = searchParams.get('hospitalId');
    
    const doctorId = doctorIdParam ? parseInt(doctorIdParam, 10) : undefined;
    const hospitalId = hospitalIdParam ? parseInt(hospitalIdParam, 10) : undefined;

    if (doctorId) {
        return { service: 'doctor', doctorId: doctorId };
    }
    
    if (hospitalId) {
        return { service: 'hospital', hospitalId: hospitalId };
    }

    return { service: 'specialty' };
  });

  const steps: { id: number; title: string; component: React.ComponentType<{
    data: BookingData;
    onNext: (data: Partial<BookingData>) => void;
    onBack: () => void;
    canGoBack: boolean;
  }> }[] = [
    { id: 1, title: "Chọn chuyên khoa", component: SpecialtySelection },
    { id: 2, title: "Chọn ngày giờ", component: DateTimeSelection },
    { id: 3, title: "Chọn dịch vụ", component: ServiceSelection },
    { id: 4, title: "Xác nhận thông tin", component: BookingConfirmation },
    { id: 5, title: "Thanh toán", component: PaymentStep },
  ];

  const progress = (currentStep / steps.length) * 100

const handleNext = (data: Partial<BookingData>) => {
  // Dòng log này vẫn rất hữu ích để kiểm tra
      // Data received from previous step

  // SỬA LỖI: Sử dụng functional update để đảm bảo state luôn mới nhất
  setBookingData(prevBookingData => {
    const updatedData = { ...prevBookingData, ...data };
    // New bookingData state prepared
    return updatedData;
  });

  // Cập nhật bước tiếp theo
  if (currentStep < steps.length) {
    setCurrentStep(currentStep + 1);
  } else {
    // Logic này chỉ chạy ở bước cuối cùng, ta có thể log bookingData ở đây
    // nhưng để chắc chắn, hãy dùng một useEffect để log khi booking hoàn tất.
    // Booking flow finished
  }
};

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const CurrentStepComponent = steps[currentStep - 1].component;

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
              <BreadcrumbPage>Đặt lịch khám</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Progress Header */}
        <Card className="mb-8 shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Đặt lịch khám</h1>
                <span className="text-sm text-muted-foreground font-medium">
                  Bước {currentStep} / {steps.length}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="relative">
                <Progress value={progress} className="h-2 bg-gray-200 dark:bg-gray-700" />
                <div className="absolute inset-0 flex items-center justify-between px-1">
                  {steps.map((step) => (
                    <div
                      key={step.id}
                      className={cn(
                        "w-4 h-4 rounded-full border-2 transition-all duration-300",
                        step.id <= currentStep
                          ? "bg-primary border-primary shadow-lg shadow-primary/30"
                          : "bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600",
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Step indicators */}
            <div className="flex justify-between">
              {steps.map((step) => (
                <div
                  key={step.id}
                  className={cn(
                    "flex flex-col items-center transition-all duration-300 flex-1",
                    step.id <= currentStep ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 shadow-lg mb-2",
                      step.id < currentStep
                        ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-primary/30 scale-110"
                        : step.id === currentStep
                          ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-primary/30 scale-110 animate-pulse"
                          : step.id === currentStep + 1
                            ? "bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 text-gray-600 dark:text-gray-300 border-2 border-primary/30"
                            : "bg-muted text-muted-foreground hover:bg-muted/80",
                    )}
                  >
                    {step.id < currentStep ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      step.id
                    )}
                  </div>
                  <span
                    className={cn(
                      "text-xs text-center hidden sm:block font-medium transition-colors duration-300",
                      step.id <= currentStep ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {step.title}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <CurrentStepComponent
          data={bookingData}
          onNext={handleNext}
          onBack={handleBack}
          canGoBack={currentStep > 1}
        />
      </div>

      <Footer />
    </div>
  )
}

export default function BookingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold">Đang tải thông tin đặt lịch...</h2>
        </div>
      </div>
    }>
      <BookingContent />
    </Suspense>
  )
}