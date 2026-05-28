"use client"

import { useState } from "react"
import { useGetServicesQuery } from "@/services/serviceService"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Separator } from "../ui/separator"
import { Check, Loader2 } from "lucide-react"
import { BookingData } from "@/services/appointmentService"

export interface ServiceSelectionProps {
  data: BookingData;
  onNext: (data: Partial<BookingData>) => void;
  onBack: () => void;
  canGoBack: boolean;
}

export function ServiceSelection({ data, onNext, onBack, canGoBack }: ServiceSelectionProps) {
  
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(
    data.serviceId || null
  );

  const { data: serviceData, isLoading, isError } = useGetServicesQuery({
    page: 1,
    limit: 3,
  })

  const services = serviceData?.services || []

  const handleNext = () => {
    if (selectedServiceId) {
      const selectedServiceDetails = services.find(s => s.serviceId === selectedServiceId);
      onNext({ 
        selectedServiceId: selectedServiceId,
        serviceDetails: selectedServiceDetails 
      })
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-10 min-h-[400px]">
        <Loader2 className="mr-2 h-8 w-8 animate-spin text-primary" />
        <p>Đang tải danh sách dịch vụ...</p>
      </div>
    )
  }

  if (isError) {
    return (
        <div className="flex items-center justify-center p-10 min-h-[400px]">
            <p className="text-red-500">Đã xảy ra lỗi khi tải dữ liệu dịch vụ. Vui lòng thử lại.</p>
        </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Chọn dịch vụ khám</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((service) => (
            <Card
              key={service.serviceId}
              className={`cursor-pointer transition-all hover:shadow-lg relative ${
                selectedServiceId === service.serviceId ? "ring-2 ring-primary bg-primary/5" : "hover:bg-muted/50"
              }`}
              onClick={() => setSelectedServiceId(service.serviceId)}
            >
              {/* Dùng `highlighted` từ API thay cho `popular` */}
              {service.highlighted && (
                <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-orange-500">Phổ biến</Badge>
              )}
              <CardContent className="p-6 flex flex-col h-full">
                <div className="text-center mb-4">
                  <h3 className="text-xl font-semibold mb-2">{service.name}</h3>
                  <div className="text-3xl font-bold text-primary mb-1">{service.price.toLocaleString("vi-VN")}đ</div>
                  <p className="text-sm text-muted-foreground">{service.duration}</p>
                </div>

                <Separator className="my-4" />

                {/* Dùng `description` từ API (là một mảng) thay cho `features` */}
                <ul className="space-y-2 flex-grow">
                  {service.description?.map((feature, index) => (
                    <li key={index} className="flex items-start text-sm">
                      <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-between pt-6 border-t mt-6">
          <Button variant="outline" onClick={onBack} disabled={!canGoBack}>
            Quay lại
          </Button>
          <Button onClick={handleNext} disabled={!selectedServiceId} size="lg">
            Tiếp tục
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}