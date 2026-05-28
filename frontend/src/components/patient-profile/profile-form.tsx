"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useUpdateUserMutation } from "@/services/userService"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, User, Phone, Mail, Calendar, MapPin, CreditCard, Users } from "lucide-react"

interface ProfileFormProps {
  initialValues: {
    id: number;
    userId: number;
    user: {
      userId: number;
      fullName: string;
      phone: string;
      avatar: string;
      email: string;
      gender: string;
      address: string;
      dateOfBirth: string;
      nationalId: string;
      ethnicity: string;
    };
    fullName: string;
    phone: string;
    email: string;
    gender: string;
    address: string;
    dateOfBirth: string;
    occupation: string;
    idNumber: string;
    ethnicity: string;
    createdAt: string;
    updatedAt: string;
  }
  isSubmitting: boolean
  onSave?: (user: any) => void | Promise<void>
}

export function ProfileForm({ initialValues, isSubmitting, onSave }: ProfileFormProps) {
  const [user, setUser] = useState(initialValues.user)
  const [idNumber, setIdNumber] = useState(initialValues.user?.nationalId || "")
  const [updateUser] = useUpdateUserMutation()

  useEffect(() => {
    setUser(initialValues.user)
    setIdNumber(initialValues.user.nationalId || "")
  }, [initialValues.user.userId])

  const handleChange = (field: keyof typeof user, value: string) => {
    setUser((prev: typeof user) => ({
      ...prev,
      [field]: value,
    }))
    if (field === "nationalId") setIdNumber(value)
  }

  const handleIdNumberChange = (value: string) => {
    setIdNumber(value)
    setUser((prev: typeof user) => ({ ...prev, nationalId: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (onSave) {
      onSave({ ...user, nationalId: idNumber })
    }
  }

  if (!user) return null

  const FormField = ({
    label,
    icon: Icon,
    children,
    className = "",
  }: {
    label: string
    icon?: React.ComponentType<{ className?: string }>
    children: React.ReactNode
    className?: string
  }) => (
    <div className={`space-y-1.5 ${className}`}>
      <Label className="text-xs font-medium text-gray-700 flex items-center gap-1.5">
        {Icon && <Icon className="h-3.5 w-3.5" />}
        {label}
      </Label>
      {children}
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <User className="h-5 w-5" />
            Hồ sơ cá nhân
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField label="Họ tên" icon={User}>
              <Input
                value={user.fullName || ""}
                onChange={(e) => handleChange("fullName", e.target.value)}
                placeholder="Nhập họ tên"
                className="h-9 text-sm"
              />
            </FormField>

            <FormField label="Ngày sinh" icon={Calendar}>
              <Input
                type="date"
                value={user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split("T")[0] : ""}
                onChange={(e) => handleChange("dateOfBirth", e.target.value)}
                className="h-9 text-sm"
              />
            </FormField>

            <FormField label="Giới tính">
              <Select value={user.gender || ""} onValueChange={(val) => handleChange("gender", val)}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="Chọn giới tính" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Nam</SelectItem>
                  <SelectItem value="Female">Nữ</SelectItem>
                  <SelectItem value="Other">Khác</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Số điện thoại" icon={Phone}>
              <Input
                value={user.phone || ""}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="Nhập số điện thoại"
                className="h-9 text-sm"
              />
            </FormField>

            <FormField label="Email" icon={Mail}>
              <Input
                type="email"
                value={user.email || ""}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="Nhập email"
                className="h-9 text-sm"
              />
            </FormField>

            <FormField label="CCCD" icon={CreditCard}>
              <Input
                value={idNumber || ""}
                onChange={(e) => handleIdNumberChange(e.target.value)}
                placeholder="Nhập số CCCD"
                className="h-9 text-sm"
              />
            </FormField>

            <FormField label="Dân tộc" icon={Users}>
              <Input
                value={user.ethnicity || ""}
                onChange={(e) => handleChange("ethnicity", e.target.value)}
                placeholder="Nhập dân tộc"
                className="h-9 text-sm"
              />
            </FormField>

            <FormField label="Địa chỉ" icon={MapPin} className="md:col-span-2">
              <Textarea
                value={user.address || ""}
                onChange={(e) => handleChange("address", e.target.value)}
                placeholder="Nhập địa chỉ"
                className="min-h-[36px] resize-none text-sm"
                rows={1}
              />
            </FormField>
          </div>

          <div className="flex justify-end mt-6 pt-4 border-t border-gray-200">
            <Button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 min-w-[120px]">
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang lưu...
                </>
              ) : (
                "Lưu thông tin"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}
