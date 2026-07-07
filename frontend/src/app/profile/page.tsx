"use client"

import { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import { toast } from "react-hot-toast"

import { ProfileForm } from "@/components/patient-profile/profile-form"
import { useAuth } from "@/hooks/useAuth"
import { useLazyGetUserByIdQuery, useUpdateUserMutation } from "@/services/userService"
import MedicalProfileInfo from "@/components/patient-profile/medical-profile-info"
import { useUpdatePatientProfileMutation, useGetPatientProfileByUserQuery } from "@/services/patientProfileService"
import { PatientProfile } from "@/types/patient-profile"

export default function ProfilePage() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth()
  const userId = user?.sub

  // State lưu thông tin user
  const [userInfo, setUserInfo] = useState<any>(null)

  // RTK Query lazy fetch user by id
  const [fetchUserById, { data, isLoading, isError }] = useLazyGetUserByIdQuery()
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation()
  const [updatePatientProfile, { isLoading: isUpdatingMedical }] = useUpdatePatientProfileMutation()

  // State cho MedicalProfileInfo
  const [medicalProfile, setMedicalProfile] = useState({
    insurance: "",
    allergies: "",
    chronicDiseases: "",
    obstetricHistory: "",
    surgicalHistory: "",
    familyHistory: "",
    socialHistory: "",
    medicationHistory: "",
  })
  const [isEditingMedical, setIsEditingMedical] = useState(false)

  // Khi userId có, fetch user info
  useEffect(() => {
    if (userId) {
      fetchUserById(userId)
    }
  }, [userId, fetchUserById])

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.replace("/auth/login")
    }
  }, [isAuthLoading, isAuthenticated, router])

  // Khi data thay đổi, cập nhật state userInfo
  useEffect(() => {
    if (data) {
      setUserInfo({
        ...data,
        dateOfBirth: typeof data.dateOfBirth === "string"
          ? data.dateOfBirth
          : data.dateOfBirth?.toISOString().split("T")[0] || "",
        gender: data.gender || "Male",
        address: data.address || "",
        nationalId: data.nationalId || "",
        ethnicity: data.ethnicity || "Kinh",
      })
    }
  }, [data])

  // Khi userInfo thay đổi, cập nhật medicalProfile
  useEffect(() => {
    if (userInfo) {
      // keep userInfo-based defaults but patient profile is authoritative
      setMedicalProfile(prev => ({
        insurance: userInfo.insurance ?? prev.insurance,
        allergies: userInfo.allergies ?? prev.allergies,
        chronicDiseases: userInfo.chronicDiseases ?? prev.chronicDiseases,
        obstetricHistory: userInfo.obstetricHistory ?? prev.obstetricHistory,
        surgicalHistory: userInfo.surgicalHistory ?? prev.surgicalHistory,
        familyHistory: userInfo.familyHistory ?? prev.familyHistory,
        socialHistory: userInfo.socialHistory ?? prev.socialHistory,
        medicationHistory: userInfo.medicationHistory ?? prev.medicationHistory,
      }))
    }
  }, [userInfo])

  // Fetch patient profile (authoritative source for medical info)
  const { data: patientProfileResponse, refetch: refetchPatientProfile } = useGetPatientProfileByUserQuery(
    { userId: String(userId) },
    { skip: !userId }
  )

  // When patient profile arrives, use it to populate medical fields
  useEffect(() => {
    if (patientProfileResponse && patientProfileResponse.data) {
      const p = patientProfileResponse.data
      setMedicalProfile({
        insurance: p.insurance ?? "",
        allergies: p.allergies ?? "",
        chronicDiseases: p.chronicDiseases ?? "",
        obstetricHistory: p.obstetricHistory ?? "",
        surgicalHistory: p.surgicalHistory ?? "",
        familyHistory: p.familyHistory ?? "",
        socialHistory: p.socialHistory ?? "",
        medicationHistory: p.medicationHistory ?? "",
      })
    }
  }, [patientProfileResponse])

  // Memo hóa initialValues để tránh tạo object mới mỗi lần render
  const initialValues = useMemo(() => {
    if (!userInfo) return undefined
    return {
      ...userInfo,
      dateOfBirth: userInfo.dateOfBirth || "",
      gender: userInfo.gender || "Male",
      address: userInfo.address || "",
      nationalId: userInfo.nationalId || "",
      ethnicity: userInfo.ethnicity || "Kinh",
      user: {
        userId: userInfo.userId,
        fullName: userInfo.fullName,
        phone: userInfo.phone,
        avatar: userInfo.avatar || "",
        email: userInfo.email,
        gender: userInfo.gender,
        address: userInfo.address,
        dateOfBirth: userInfo.dateOfBirth,
        nationalId: userInfo.nationalId,
        ethnicity: userInfo.ethnicity,
      },
      id: userInfo.userId,
      userId: userInfo.userId,
      fullName: userInfo.fullName,
      phone: userInfo.phone,
      email: userInfo.email,
      createdAt: userInfo.createdAt,
      updatedAt: userInfo.updatedAt,
      occupation: userInfo.occupation ?? "",
      // Các trường khác nếu cần
    }
  }, [userInfo])

  // Xử lý cập nhật user, nhận user mới nhất từ form
  const handleSave = async (updatedUser: any) => {
    if (!updatedUser || !userId) return
    try {
      await updateUser({
        userId: String(userId),
        data: {
          fullName: updatedUser.fullName,
          phone: updatedUser.phone,
          email: updatedUser.email,
          gender: updatedUser.gender,
          address: updatedUser.address,
          dateOfBirth: updatedUser.dateOfBirth,
          nationalId: updatedUser.nationalId,
          ethnicity: updatedUser.ethnicity,
        },
      }).unwrap()
      toast.success("Cập nhật thông tin cá nhân thành công!")
      fetchUserById(userId) // refetch lại thông tin mới
    } catch (err: any) {
      toast.error(err?.data?.message || "Đã xảy ra lỗi. Vui lòng thử lại.")
    }
  }

  // Handler cập nhật medical info (giả sử dùng chung updateUser, nếu có API riêng thì thay bằng updateProfile)
  const handleSaveMedical = async () => {
    if (!userInfo || !userId) return
    try {
      const payload = {
        ...medicalProfile,
        userId: userInfo.userId,
        id: userInfo.id,
      } as Partial<PatientProfile>

      console.log('Updating patient profile payload:', payload)
      await updatePatientProfile(payload).unwrap()
      toast.success("Cập nhật thông tin y tế thành công!")
      setIsEditingMedical(false)
      // Refresh both user and patient profile data
      fetchUserById(userId)
      try {
        await refetchPatientProfile()
      } catch (e) {
        // ignore refetch errors
      }
    } catch (err: any) {
      console.error('Failed to update patient profile:', err)
      // Show more descriptive error for debugging
      const msg = err?.data?.message || err?.message || JSON.stringify(err)
      toast.error(msg || "Đã xảy ra lỗi. Vui lòng thử lại.")
    }
  }

  // Error state
  if (isError) {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <p className="mb-4 text-lg font-semibold text-red-500">
          Không thể tải thông tin người dùng. Vui lòng thử lại sau.
        </p>
      </div>
    )
  }

  // Loading state
  if (isAuthLoading || isLoading || !initialValues) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="animate-spin w-10 h-10" />
      </div>
    )
  }

  // Main display
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      <div className="container mx-auto px-4 py-8 space-y-10">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <Link href="/">Trang chủ</Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbPage>Hồ sơ cá nhân</BreadcrumbPage>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Form thông tin cá nhân */}
        <ProfileForm
          key={userInfo.userId}
          initialValues={initialValues}
          isSubmitting={isUpdating}
          onSave={handleSave}
        />

        {/* Medical Information (placeholder, cần cập nhật sau) */}
        <MedicalProfileInfo
          profile={medicalProfile}
          isEditing={isEditingMedical}
          onEdit={() => setIsEditingMedical(true)}
          onCancel={() => {
            setIsEditingMedical(false)
            setMedicalProfile({
              insurance: userInfo.insurance ?? "",
              allergies: userInfo.allergies ?? "",
              chronicDiseases: userInfo.chronicDiseases ?? "",
              obstetricHistory: userInfo.obstetricHistory ?? "",
              surgicalHistory: userInfo.surgicalHistory ?? "",
              familyHistory: userInfo.familyHistory ?? "",
              socialHistory: userInfo.socialHistory ?? "",
              medicationHistory: userInfo.medicationHistory ?? "",
            })
          }}
          onSave={handleSaveMedical}
          onUpdate={updated => setMedicalProfile(prev => ({ ...prev, ...updated }))}
        />
      </div>
      <Footer />
    </div>
  )
}
