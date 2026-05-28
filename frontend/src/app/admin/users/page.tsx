"use client"

import { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import type { RootState } from "@/lib/store"
import { useGetUsersQuery, useUpdateUserMutation, useDeleteUserMutation } from "@/services/adminService"
import {
  openEditModal,
  closeEditModal,
  openDeleteModal,
  closeDeleteModal,
  setSearchTerm,
  setCurrentPage,
} from "@/lib/slices/adminSlice"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Search,
  Edit2,
  Trash2,
  Mail,
  Phone,
  Users,
  Shield,
  UserCheck,
  UserX,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { toast } from "sonner"

// Extend the User type from userService with additional admin properties
interface AdminUser {
  userId?: number
  fullName: string
  email: string
  phone?: string
  address?: string | null
  dateOfBirth?: string | Date
  nationalId?: string | null
  ethnicity?: string | null
  gender?: string | null
  avatar?: string | null
  role?: string
  status?: boolean
  isActive?: boolean
  createdAt?: string
  updatedAt?: string
}

interface UpdateUserForm {
  fullName: string
  email: string
  phone: string
  role: string
  isActive: boolean
}

const StatsCards = ({ usersData, users }: { usersData?: { meta: { total: number } }; users: AdminUser[] }) => {
  const stats = [
    {
      title: "Tổng người dùng",
      value: usersData?.meta.total || 0,
      icon: Users,
      color: "blue",
      bgGradient: "from-blue-500/10 to-blue-600/10",
      iconColor: "text-blue-600",
      valueColor: "text-blue-700",
    },
    {
      title: "Quản trị viên",
      value: users.filter((u) => u.role === "ADMIN").length,
      icon: Shield,
      color: "purple",
      bgGradient: "from-purple-500/10 to-purple-600/10",
      iconColor: "text-purple-600",
      valueColor: "text-purple-700",
    },
    {
      title: "Hoạt động",
      value: users.filter((u) => u.isActive).length,
      icon: UserCheck,
      color: "green",
      bgGradient: "from-green-500/10 to-green-600/10",
      iconColor: "text-green-600",
      valueColor: "text-green-700",
    },
    {
      title: "Bị khóa",
      value: users.filter((u) => !u.isActive).length,
      icon: UserX,
      color: "red",
      bgGradient: "from-red-500/10 to-red-600/10",
      iconColor: "text-red-600",
      valueColor: "text-red-700",
    },
  ]

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        return (
          <Card
            key={index}
            className={`relative overflow-hidden border-0 shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-br ${stat.bgGradient} hover:scale-[1.02]`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-gray-700">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg bg-white/50 ${stat.iconColor}`}>
                <Icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent className="pb-4">
              <div className={`text-2xl sm:text-3xl font-bold ${stat.valueColor}`}>{stat.value}</div>
              <div className="flex items-center mt-2">
                <div className={`h-1 w-full rounded-full bg-gradient-to-r ${stat.bgGradient} opacity-30`} />
              </div>
            </CardContent>
            {/* Decorative element */}
            <div
              className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${stat.bgGradient} opacity-20 rounded-full -translate-y-10 translate-x-10`}
            />
          </Card>
        )
      })}
    </div>
  )
}

export default function UsersPage() {
  const dispatch = useDispatch()
  const { currentPage, itemsPerPage, searchTerm, isEditModalOpen, isDeleteModalOpen, editingItem, deletingItemId } =
    useSelector((state: RootState) => state.admin)

  const [formData, setFormData] = useState<UpdateUserForm>({
    fullName: "",
    email: "",
    phone: "",
    role: "",
    isActive: true,
  })

  const {
    data: usersData,
    isLoading,
    refetch,
  } = useGetUsersQuery({
    page: currentPage,
    limit: itemsPerPage,
  })

  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation()
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation()

  const users = usersData?.data || []

  const handleEditClick = (user: AdminUser) => {
    setFormData({
      fullName: user.fullName || "",
      email: user.email || "",
      phone: user.phone || "",
      role: user.role || "",
      isActive: user.isActive ?? true,
    })
    dispatch(openEditModal(user))
  }

  const handleUpdateSubmit = async () => {
    if (!editingItem) return

    try {
      // Transform formData to match backend API
      const updateData = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        role: formData.role as "ADMIN" | "USER" | "DOCTOR",
        gender: "Male" as const, // Required field in backend
        isActive: formData.isActive,
      }

      // Ensure userId is number (backend expects ParseIntPipe)
      const userId = typeof editingItem.userId === "string" ? Number.parseInt(editingItem.userId) : editingItem.userId

      await updateUser({
        id: userId,
        data: updateData,
      }).unwrap()

      toast.success("Người dùng đã được cập nhật thành công!")
      dispatch(closeEditModal())
      refetch()
    } catch {
      toast.error("Có lỗi xảy ra khi cập nhật người dùng!")
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deletingItemId) return

    try {
      await deleteUser(deletingItemId).unwrap()
      toast.success("Người dùng đã được xóa thành công!")
      dispatch(closeDeleteModal())
      refetch()
    } catch {
      toast.error("Có lỗi xảy ra khi xóa người dùng!")
    }
  }

  const getRoleBadge = (role: string) => {
    const roleColors: { [key: string]: string } = {
      ADMIN: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
      DOCTOR: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      USER: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    }

    return (
      <Badge variant="secondary" className={roleColors[role] || ""}>
        {role === "ADMIN" ? "Quản trị viên" : role === "DOCTOR" ? "Bác sĩ" : role === "USER" ? "Bệnh nhân" : role}
      </Badge>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gradient">Quản lý Người dùng</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Quản lý thông tin và quyền hạn của người dùng trong hệ thống
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsCards usersData={usersData} users={users} />

      {/* Search and Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm người dùng..."
                value={searchTerm}
                onChange={(e) => dispatch(setSearchTerm(e.target.value))}
                className="pl-10 w-full"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {/* Mobile Cards View */}
          <div className="block lg:hidden">
            <div className="space-y-4 p-6">
              {users.map((user: AdminUser) => (
                <Card key={user.userId || `user-${user.email}-${user.fullName}`} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3 flex-1">
                      <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{user.fullName}</div>
                        <div className="text-sm text-muted-foreground flex items-center">
                          <Mail className="h-3 w-3 mr-1 flex-shrink-0" />
                          <span className="truncate">{user.email}</span>
                        </div>
                        {user.phone && (
                          <div className="text-sm text-muted-foreground flex items-center">
                            <Phone className="h-3 w-3 mr-1 flex-shrink-0" />
                            <span className="truncate">{user.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditClick(user)}>
                          <Edit2 className="h-4 w-4 mr-2" />
                          Chỉnh sửa
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => {
                            if (user.userId) dispatch(openDeleteModal(user.userId))
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Xóa
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getRoleBadge(user.role || "")}
                      <Badge variant={user.isActive ? "default" : "destructive"}>
                        {user.isActive ? "Hoạt động" : "Bị khóa"}
                      </Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {user.createdAt && new Date(user.createdAt).toLocaleDateString("vi-VN")}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Desktop Table View */}
          <div className="hidden lg:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Người dùng</TableHead>
                  <TableHead>Vai trò</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Ngày tạo</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user: AdminUser) => (
                  <TableRow key={user.userId || `user-${user.email}-${user.fullName}`}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <Users className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium truncate">{user.fullName}</div>
                          <div className="text-sm text-muted-foreground flex items-center">
                            <Mail className="h-3 w-3 mr-1 flex-shrink-0" />
                            <span className="truncate">{user.email}</span>
                          </div>
                          {user.phone && (
                            <div className="text-sm text-muted-foreground flex items-center">
                              <Phone className="h-3 w-3 mr-1 flex-shrink-0" />
                              <span className="truncate">{user.phone}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{getRoleBadge(user.role || "")}</TableCell>
                    <TableCell>
                      <Badge variant={user.isActive ? "default" : "destructive"}>
                        {user.isActive ? "Hoạt động" : "Bị khóa"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {user.createdAt && new Date(user.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditClick(user)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (user.userId) dispatch(openDeleteModal(user.userId))
                          }}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {users.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Không có người dùng nào</p>
            </div>
          )}

          {/* Pagination Controls */}
          {usersData?.meta && usersData.meta.totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t">
              <div className="text-sm text-muted-foreground">
                Hiển thị {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, usersData.meta.total)} trong số {usersData.meta.total} người dùng
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => dispatch(setCurrentPage(currentPage - 1))}
                  disabled={currentPage === 1 || isLoading}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Trang trước
                </Button>
                <span className="text-sm font-medium px-3">
                  Trang {currentPage} / {usersData.meta.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => dispatch(setCurrentPage(currentPage + 1))}
                  disabled={currentPage === usersData.meta.totalPages || isLoading}
                >
                  Trang sau
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit User Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={(open) => !open && dispatch(closeEditModal())}>
        <DialogContent className="max-w-md mx-4 sm:mx-auto">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa người dùng</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-fullName">Họ và tên</Label>
              <Input
                id="edit-fullName"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="Nhập họ và tên"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Nhập email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-phone">Số điện thoại</Label>
              <Input
                id="edit-phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Nhập số điện thoại"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-role">Vai trò</Label>
              <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn vai trò" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">Bệnh nhân</SelectItem>
                  <SelectItem value="DOCTOR">Bác sĩ</SelectItem>
                  <SelectItem value="ADMIN">Quản trị viên</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-isActive">Trạng thái</Label>
              <Select
                value={formData.isActive ? "true" : "false"}
                onValueChange={(value) => setFormData({ ...formData, isActive: value === "true" })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Hoạt động</SelectItem>
                  <SelectItem value="false">Bị khóa</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => dispatch(closeEditModal())} className="w-full sm:w-auto">
              Hủy
            </Button>
            <Button onClick={handleUpdateSubmit} disabled={isUpdating} className="w-full sm:w-auto">
              {isUpdating ? "Đang cập nhật..." : "Cập nhật"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={(open) => !open && dispatch(closeDeleteModal())}>
        <DialogContent className="mx-4 sm:mx-auto">
          <DialogHeader>
            <DialogTitle>Xác nhận xóa</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            Bạn có chắc chắn muốn xóa người dùng này? Hành động này không thể hoàn tác.
          </p>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => dispatch(closeDeleteModal())} className="w-full sm:w-auto">
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="w-full sm:w-auto"
            >
              {isDeleting ? "Đang xóa..." : "Xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
