"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Edit, Save, X } from "lucide-react"
import { PatientProfile } from "@/types/patient-profile"

interface MedicalProfileInfoProps {
  profile: {
    allergies?: string
    chronicDiseases?: string
    obstetricHistory?: string
    surgicalHistory?: string
    familyHistory?: string
    socialHistory?: string
    medicationHistory?: string
    insurance?: string
  }
  isEditing: boolean
  onEdit: () => void
  onSave: () => void
  onCancel: () => void
  onUpdate: (updated: Partial<MedicalProfileInfoProps["profile"]>) => void
}

export function MedicalProfileInfo({
  profile,
  isEditing,
  onEdit,
  onSave,
  onCancel,
  onUpdate,
}: MedicalProfileInfoProps) {
  const medicalFields = [
    { id: "allergies", label: "Dị ứng", type: "textarea" },
    { id: "chronicDiseases", label: "Bệnh mãn tính", type: "textarea" },
    { id: "medicationHistory", label: "Tiền sử dùng thuốc", type: "textarea" },
  ]

  const historyFields = [
    { id: "obstetricHistory", label: "Tiền sử sản khoa", type: "textarea" },
    { id: "surgicalHistory", label: "Tiền sử phẫu thuật", type: "textarea" },
    { id: "familyHistory", label: "Tiền sử gia đình", type: "textarea" },
    { id: "socialHistory", label: "Tiền sử xã hội", type: "textarea" },
  ]

  const otherFields = [{ id: "insurance", label: "Bảo hiểm y tế", type: "input" }]

  const renderField = ({ id, label, type }: { id: string; label: string; type: string }) => (
    <div key={id} className="space-y-1">
      <Label htmlFor={id} className="text-xs font-medium text-gray-700">
        {label}
      </Label>
      {type === "textarea" ? (
        <Textarea
          id={id}
          value={(profile as any)[id] || ""}
          onChange={(e) => onUpdate({ [id]: e.target.value })}
          disabled={!isEditing}
          placeholder={`Nhập ${label.toLowerCase()}...`}
          className={`min-h-[40px] resize-none text-xs ${!isEditing ? "bg-gray-50 border-gray-200" : ""}`}
          rows={1}
        />
      ) : (
        <Input
          id={id}
          value={(profile as any)[id] || ""}
          onChange={(e) => onUpdate({ [id]: e.target.value })}
          disabled={!isEditing}
          placeholder={`Nhập ${label.toLowerCase()}...`}
          className={`h-8 text-xs ${!isEditing ? "bg-gray-50 border-gray-200" : ""}`}
        />
      )}
    </div>
  )

  const handleSave = async () => {
    try {
      await onSave()
    } catch (error: unknown) {
      console.error('Error saving medical profile:', error)
    }
  }

  const handleUpdate = (field: keyof typeof profile, value: string) => {
    onUpdate({ [field]: value })
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold text-gray-900">Thông tin y tế</CardTitle>
          {isEditing ? (
            <div className="flex gap-2">
              <Button onClick={handleSave} size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Save className="h-4 w-4 mr-2" />
                Lưu
              </Button>
              <Button variant="outline" onClick={onCancel} size="sm">
                <X className="h-4 w-4 mr-2" />
                Hủy
              </Button>
            </div>
          ) : (
            <Button variant="outline" onClick={onEdit} size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Chỉnh sửa
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Medical Information Section */}
        <div>
          <h3 className="text-base font-medium text-gray-900 mb-3 pb-2 border-b border-gray-200">Thông tin bệnh lý</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">{medicalFields.map(renderField)}</div>
        </div>

        {/* History Section */}
        <div>
          <h3 className="text-base font-medium text-gray-900 mb-3 pb-2 border-b border-gray-200">Tiền sử bệnh án</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">{historyFields.map(renderField)}</div>
        </div>

        {/* Other Information Section */}
        <div>
          <h3 className="text-base font-medium text-gray-900 mb-3 pb-2 border-b border-gray-200">Thông tin khác</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{otherFields.map(renderField)}</div>
        </div>

        {/* Empty State */}
        {!isEditing && Object.values(profile).every((value) => !value) && (
          <div className="text-center py-8">
            <div className="text-gray-400 mb-2">
              <Edit className="h-12 w-12 mx-auto mb-3 opacity-50" />
            </div>
            <p className="text-gray-500 mb-4">Chưa có thông tin y tế nào được cập nhật</p>
            <Button variant="outline" onClick={onEdit}>
              <Edit className="h-4 w-4 mr-2" />
              Thêm thông tin y tế
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
export default MedicalProfileInfo