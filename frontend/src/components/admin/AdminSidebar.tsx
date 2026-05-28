'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter, usePathname } from 'next/navigation';
import { RootState } from '@/lib/store';
import { setSelectedEntity, toggleSidebar } from '@/lib/slices/adminSlice';
import { logout } from '@/lib/slices/userSlice';
import { useLogoutMutation } from '@/services/userService';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Hospital,
  Stethoscope,
  Calendar,
  UserCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  Building2,
  Shield,
  LogOut,
  CreditCard,
} from 'lucide-react';
import Link from 'next/link';

const menuItems = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    href: '/admin',
  },
  {
    key: 'users',
    label: 'Người dùng',
    icon: Users,
    href: '/admin/users',
  },
  {
    key: 'doctors',
    label: 'Bác sĩ',
    icon: Stethoscope,
    href: '/admin/doctors',
  },
  {
    key: 'hospitals',
    label: 'Bệnh viện',
    icon: Hospital,
    href: '/admin/hospitals',
  },
  {
    key: 'specialties',
    label: 'Chuyên khoa',
    icon: Building2,
    href: '/admin/specialties',
  },  {
    key: 'appointments',
    label: 'Lịch hẹn',
    icon: Calendar,
    href: '/admin/appointments',
  },
  {
    key: 'payments',
    label: 'Thanh toán',
    icon: CreditCard,
    href: '/admin/payments',
  },
  {
    key: 'patient-profiles',
    label: 'Hồ sơ bệnh nhân',
    icon: UserCheck,
    href: '/admin/patient-profiles',
  },
  {
    key: 'settings',
    label: 'Cài đặt',
    icon: Settings,
    href: '/admin/settings',
  },
];

export default function AdminSidebar() {
  const { sidebarCollapsed } = useSelector((state: RootState) => state.admin);
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  
  // Add logout mutation hook
  const [logoutMutation] = useLogoutMutation();

  const handleMenuClick = (item: typeof menuItems[0]) => {
    dispatch(setSelectedEntity(item.key));
    router.push(item.href);
  };

  const toggleSidebarHandler = () => {
    dispatch(toggleSidebar());
  };

  // Admin logout handler
  const handleLogout = async () => {
    try {
      // Gọi API logout trước
      const accessToken = localStorage.getItem('accessToken')
      const refreshToken = localStorage.getItem('refreshToken')
      
      if (accessToken && refreshToken) {
        try {
          await logoutMutation({
            accessToken,
            refreshToken
          }).unwrap()
          
          // toast.success("Đăng xuất khỏi server thành công!")
        } catch (apiError) {
          console.warn('API logout failed, but continuing with local logout:', apiError)
          // Vẫn tiếp tục logout local dù API fail
        }
      }

      // Xóa Redux state
      dispatch(logout())
      
      // Xóa localStorage
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('userEmail')
      localStorage.removeItem('userRole')
      localStorage.removeItem('userId')

      toast.success("Admin đã đăng xuất thành công!")
      router.push('/auth/login') // Redirect về login page
    } catch (error) {
      console.error('Error during admin logout:', error)
      toast.error("Có lỗi xảy ra khi đăng xuất")
    }
  };

  const isActive = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin';
    }
    return pathname.startsWith(href);
  };

  return (
    <div
      className={cn(
        'fixed left-0 top-0 h-full bg-card border-r border-border transition-all duration-300 z-50',
        sidebarCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        {!sidebarCollapsed && (
          <div className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-primary" />
            <Link href="/" className="text-xl font-bold text-gradient">
              Admin Panel
            </Link>
          </div>
        )}
        <button
          onClick={toggleSidebarHandler}
          className="p-2 rounded-lg hover:bg-accent transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="mt-4 px-2">
        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <button
                key={item.key}
                onClick={() => handleMenuClick(item)}
                className={cn(
                  'w-full flex items-center px-3 py-2 rounded-lg text-left transition-all duration-200',
                  'hover:bg-accent hover:text-accent-foreground',
                  active && 'bg-primary text-primary-foreground shadow-sm',
                  sidebarCollapsed && 'justify-center'
                )}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon
                  className={cn(
                    'h-5 w-5',
                    !sidebarCollapsed && 'mr-3'
                  )}
                />
                {!sidebarCollapsed && (
                  <span className="text-sm font-medium">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      {!sidebarCollapsed && (
        <div className="absolute bottom-4 left-4 right-4 space-y-2">
          {/* User Info */}
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-sm font-semibold text-primary-foreground">
                  A
                </span>
              </div>
              <div className="text-sm">
                <div className="font-medium">Admin User</div>
                <div className="text-muted-foreground">Quản trị viên</div>
              </div>
            </div>
          </div>
          
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-600 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span className="text-sm font-medium">Đăng xuất</span>
          </button>
        </div>
      )}
      
      {/* Collapsed Logout Button */}
      {sidebarCollapsed && (
        <div className="absolute bottom-4 left-2 right-2">
          <button
            onClick={handleLogout}
            className="w-full p-2 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-600 transition-colors flex justify-center"
            title="Đăng xuất"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
} 