"use client"

import type React from "react"
import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useDispatch } from "react-redux"
import { Button } from "../../../components/ui/button"
import { Input } from "../../../components/ui/input"
import { Label } from "../../../components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card"
import { Separator } from "../../../components/ui/separator"
import { Checkbox } from "../../../components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select"
import { Eye, EyeOff, Mail, Lock, User, Phone, Calendar, MapPin, CreditCard, Users } from "lucide-react"
import { toast } from "sonner"
import { useRegisterMutation } from "../../../services/userService"
import { loginFailure, loginRequest, loginSuccess } from "@/lib/slices/userSlice"
import { initiateGoogleLogin, decodeJWT } from "@/lib/googleAuth"

// Types from backend
enum GenderEnum {
  Male = "Male",
  Female = "Female",
  Other = "Other"
}

enum RoleEnum {
  ADMIN = "ADMIN",
  DOCTOR = "DOCTOR", 
  USER = "USER"
}

interface RegisterFormData {
  fullName: string
  email: string
  phone: string
  dateOfBirth: string
  address: string
  nationalId: string
  ethnicity: string
  password: string
  confirmPassword: string
  gender: GenderEnum
  role: RoleEnum
  agreeTerms: boolean
}

// Component để handle search params với Suspense
function GoogleErrorHandler() {
  const searchParams = useSearchParams()
  
  useEffect(() => {
    const error = searchParams.get('error');
    if (error) {
      toast.error(decodeURIComponent(error));
      // Clean up URL without reloading the page
      window.history.replaceState(null, '', '/auth/register');
    }
  }, [searchParams]);

  return null;
}

function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formData, setFormData] = useState<RegisterFormData>({
    fullName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    address: "",
    nationalId: "",
    ethnicity: "",
    password: "",
    confirmPassword: "",
    gender: GenderEnum.Male,
    role: RoleEnum.USER,
    agreeTerms: false,
  })

  // Use registerMutation from userService
  const [register, { isLoading, reset }] = useRegisterMutation()
  const router = useRouter()
  const dispatch = useDispatch()

  // Helper function to parse RTK Query errors
  const parseRTKError = (error: unknown) => {
    if (error && typeof error === 'object' && 'data' in error && error.data && typeof error.data === 'object' && 'message' in error.data) {
      return String(error.data.message)
    } else if (error && typeof error === 'object' && 'message' in error) {
      return String(error.message)
    } else if (typeof error === 'string') {
      return error
    }
    return "Có lỗi xảy ra trong quá trình đăng ký!"
  }

  // Function to reset form to initial state
  const resetForm = () => {
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      dateOfBirth: "",
      address: "",
      nationalId: "",
      ethnicity: "",
      password: "",
      confirmPassword: "",
      gender: GenderEnum.Male,
      role: RoleEnum.USER,
      agreeTerms: false,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Client-side validation
    if (formData.password !== formData.confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp!")
      return
    }

    if (!formData.agreeTerms) {
      toast.error("Vui lòng đồng ý với điều khoản sử dụng!")
      return
    }

    if (formData.password.length < 8) {
      toast.error("Mật khẩu phải có ít nhất 8 ký tự!")
      return
    }

    try {
      // Show loading toast
      toast.info('Đang xử lý đăng ký...', { duration: 2000 })

      // Prepare payload according to CreateUserDto - send exactly like curl command
      const payload: {
        fullName: string;
        email: string;
        phone: string;
        password: string;
        gender: GenderEnum;
        role: RoleEnum;
        dateOfBirth?: string;
        address?: string;
        nationalId?: string;
        ethnicity?: string;
      } = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        gender: formData.gender,
        role: formData.role
      }

      // Add optional fields only if they have values (like in curl command)
      if (formData.dateOfBirth) {
        payload.dateOfBirth = formData.dateOfBirth; // Keep as string format "YYYY-MM-DD"
      }
      if (formData.address?.trim()) {
        payload.address = formData.address.trim();
      }
      if (formData.nationalId?.trim()) {
        payload.nationalId = formData.nationalId.trim();
      }
      if (formData.ethnicity?.trim()) {
        payload.ethnicity = formData.ethnicity.trim();
      }

      // Sending registration payload
      const result = await register(payload).unwrap()
      
      // Debug: Log the result to see what we're getting
      console.log('Registration result:', result)
      console.log('Result type:', typeof result)
      console.log('Result keys:', Object.keys(result))
      
      // Since we reached here without error, registration was successful
      // Just check if we have a message to display
      if (result && result.message) {
        toast.success(result.message)
      } else {
        toast.success("Đăng ký thành công! Vui lòng kiểm tra email để xác thực tài khoản.")
      }
      
      // Redirect to login page after a short delay
      setTimeout(() => {
        router.push('/auth/login')
      }, 1500)
      
    } catch (error) {
      // Handle different types of errors
      let errorMessage = parseRTKError(error)
      
      // Add specific guidance for common error messages
      if (errorMessage.includes('Email này đã được đăng ký và đang hoạt động')) {
        errorMessage = "❌ " + errorMessage + "\n\n💡 Hướng dẫn: Vui lòng sử dụng email khác hoặc đăng nhập nếu đây là tài khoản của bạn."
      } else if (errorMessage.includes('Email này đã từng được đăng ký nhưng chưa xác thực')) {
        errorMessage = "❌ " + errorMessage + "\n\n💡 Hướng dẫn: Vui lòng sử dụng email khác hoặc liên hệ hỗ trợ."
      } else if (errorMessage.includes('Số điện thoại này đã được sử dụng bởi tài khoản khác')) {
        errorMessage = "❌ " + errorMessage + "\n\n💡 Hướng dẫn: Vui lòng sử dụng số điện thoại khác."
      } else if (errorMessage.includes('Số điện thoại này đã từng được đăng ký nhưng chưa xác thực')) {
        errorMessage = "❌ " + errorMessage + "\n\n💡 Hướng dẫn: Vui lòng sử dụng số điện thoại khác hoặc liên hệ hỗ trợ."
      } else if (errorMessage.includes('Số điện thoại này đã được sử dụng')) {
        errorMessage = "❌ " + errorMessage + "\n\n💡 Hướng dẫn: Vui lòng sử dụng số điện thoại khác."
      } else if (errorMessage.includes('Tài khoản này đã tồn tại và đang hoạt động')) {
        errorMessage = "❌ " + errorMessage + "\n\n💡 Hướng dẫn: Vui lòng đăng nhập thay vì đăng ký."
      } else if (errorMessage.includes('Email này đã được đăng ký')) {
        errorMessage = "❌ " + errorMessage + "\n\n💡 Hướng dẫn: Vui lòng thử lại với email khác."
      } else if (errorMessage.includes('Có lỗi xảy ra khi tạo hồ sơ bệnh nhân')) {
        errorMessage = "❌ " + errorMessage + "\n\n💡 Hướng dẫn: Vui lòng thử lại sau vài phút."
      }
      
      // Simplify message for better display
      let displayMessage = errorMessage
      if (displayMessage.includes('❌')) {
        // Clean up formatting
        displayMessage = displayMessage.replace(/❌\s*/, '❌ ')
        displayMessage = displayMessage.replace(/💡\s*Hướng dẫn:/g, '• ')
        displayMessage = displayMessage.replace(/\n\n/g, ' ')
        displayMessage = displayMessage.replace(/\n/g, ' ')
      }
      
      // Display toast with clean message
      toast.error(displayMessage, {
        duration: 6000,
        position: 'top-center'
      })

      // Reset form for specific validation errors to allow retry
      if (errorMessage.includes('Email này đã được đăng ký') || 
          errorMessage.includes('Email này đã từng được đăng ký') ||
          errorMessage.includes('Số điện thoại này đã được sử dụng') ||
          errorMessage.includes('Số điện thoại này đã từng được đăng ký') ||
          errorMessage.includes('Tài khoản này đã tồn tại') ||
          errorMessage.includes('đã được sử dụng bởi tài khoản khác')) {
        
        // Determine which field to clear based on error message
        let clearEmail = false;
        let clearPhone = false;
        
        if (errorMessage.includes('Email')) {
          clearEmail = true;
        }
        if (errorMessage.includes('Số điện thoại') || errorMessage.includes('phone')) {
          clearPhone = true;
        }
        
        // Clear only the problematic fields, keep other data
        setFormData(prev => ({
          ...prev,
          email: clearEmail ? "" : prev.email,
          phone: clearPhone ? "" : prev.phone,
          password: "",
          confirmPassword: ""
        }))
        
        // Reset mutation state to allow retry
        reset()
        
        // Focus on the problematic field for better UX
        setTimeout(() => {
          if (clearEmail) {
            const emailInput = document.getElementById('email') as HTMLInputElement
            if (emailInput) {
              emailInput.focus()
            }
          } else if (clearPhone) {
            const phoneInput = document.getElementById('phone') as HTMLInputElement
            if (phoneInput) {
              phoneInput.focus()
            }
          }
        }, 100)
      } else {
        // Reset mutation state for other errors
        reset()
      }
    }
  }

  const handleGoogleRegister = () => {
    try {
      // Show loading toast
      toast.info("Đang chuyển hướng đến Google...");
      
      // Initiate Google OAuth flow
      initiateGoogleLogin();
    } catch (error) {
      console.error('Google register error:', error);
      toast.error("Có lỗi xảy ra khi đăng ký với Google");
    }
  }

  // Function to clear form and reset state
  const handleClearForm = () => {
    resetForm()
    reset()
    toast.info("Đã xóa form, vui lòng nhập lại thông tin")
  }

  return (
    <>
      <Suspense fallback={null}>
        <GoogleErrorHandler />
      </Suspense>
      
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="w-full max-w-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center space-x-2">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-white font-bold text-xl">H</span>
              </div>
              <span className="text-2xl font-bold">
                <span className="text-primary">Health</span>Sche
              </span>
            </Link>
          </div>

          <Card className="shadow-xl">
            <CardHeader className="space-y-1 text-center">
              <CardTitle className="text-2xl font-bold">Đăng ký tài khoản</CardTitle>
              <CardDescription>Tạo tài khoản để sử dụng dịch vụ đặt lịch khám</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Google Register */}
              <Button variant="outline" className="w-full" onClick={handleGoogleRegister}>
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Đăng ký với Google
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Hoặc đăng ký với</span>
                </div>
              </div>

              {/* Register Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Họ và tên *</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="fullName"
                        placeholder="Nhập họ và tên"
                        className="pl-10"
                        value={formData.fullName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        className="pl-10"
                        value={formData.email}
                        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Số điện thoại *</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phone"
                        placeholder="0123456789"
                        className="pl-10"
                        value={formData.phone}
                        onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Ngày sinh</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="dateOfBirth"
                        type="date"
                        className="pl-10"
                        value={formData.dateOfBirth}
                        onChange={(e) => setFormData((prev) => ({ ...prev, dateOfBirth: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Địa chỉ</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="address"
                      placeholder="Nhập địa chỉ"
                      className="pl-10"
                      value={formData.address}
                      onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nationalId">Số CCCD/CMND</Label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="nationalId"
                        placeholder="079346057694"
                        className="pl-10"
                        value={formData.nationalId}
                        onChange={(e) => setFormData((prev) => ({ ...prev, nationalId: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ethnicity">Dân tộc</Label>
                    <div className="relative">
                      <Users className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="ethnicity"
                        placeholder="Kinh"
                        className="pl-10"
                        value={formData.ethnicity}
                        onChange={(e) => setFormData((prev) => ({ ...prev, ethnicity: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender">Giới tính *</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value: GenderEnum) => setFormData((prev) => ({ ...prev, gender: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn giới tính" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={GenderEnum.Male}>Nam</SelectItem>
                      <SelectItem value={GenderEnum.Female}>Nữ</SelectItem>
                      <SelectItem value={GenderEnum.Other}>Khác</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="password">Mật khẩu *</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="pl-10 pr-10"
                        value={formData.password}
                        onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                        required
                        minLength={8}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Xác nhận mật khẩu *</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="pl-10 pr-10"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                        required
                        minLength={8}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="agreeTerms"
                    checked={formData.agreeTerms}
                    onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, agreeTerms: checked as boolean }))}
                  />
                  <Label htmlFor="agreeTerms" className="text-sm">
                    Tôi đồng ý với{" "}
                    <Link href="/terms" className="text-primary hover:underline">
                      điều khoản sử dụng
                    </Link>{" "}
                    và{" "}
                    <Link href="/privacy" className="text-primary hover:underline">
                      chính sách bảo mật
                    </Link>
                  </Label>
                </div>

                <div className="flex gap-3">
                  <Button type="submit" className="flex-1" disabled={isLoading}>
                    {isLoading ? "Đang đăng ký..." : "Đăng ký"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleClearForm}
                    disabled={isLoading}
                    className="px-4"
                  >
                    Xóa form
                  </Button>
                </div>
              </form>

              <div className="text-center text-sm">
                <span className="text-muted-foreground">Đã có tài khoản? </span>
                <Link href="/auth/login" className="text-primary hover:underline">
                  Đăng nhập ngay
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}

export default function RegisterPage() {
  return <RegisterForm />
}
