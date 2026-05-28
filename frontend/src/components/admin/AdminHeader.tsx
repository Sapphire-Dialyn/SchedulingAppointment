'use client';

import React from 'react';
import { useDispatch } from 'react-redux';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Search, User, LogOut, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { logout } from '@/lib/slices/userSlice';
import { useLogoutMutation } from '@/services/userService';
import { toast } from 'sonner';
import { useSocketNotification } from '@/contexts/SocketContext';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { formatNotificationContent } from '@/lib/utils';

const getBreadcrumb = (pathname: string) => {
  const segments = pathname.split('/').filter(Boolean);
  
  const breadcrumbMap: { [key: string]: string } = {
    admin: 'Trang chủ',
    users: 'Người dùng',
    doctors: 'Bác sĩ',
    hospitals: 'Bệnh viện',
    specialties: 'Chuyên khoa',
    appointments: 'Lịch hẹn',
    settings: 'Cài đặt',
  };

  return segments.map(segment => breadcrumbMap[segment] || segment);
};

export default function AdminHeader() {
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const breadcrumb = getBreadcrumb(pathname);
  
  // Add logout mutation hook
  const [logoutMutation] = useLogoutMutation();
  
  // Socket notification hook for admin
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useSocketNotification();

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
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

  return (
    <header className="bg-card border-b border-border">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Breadcrumb - đổi thứ tự nav và h1 */}
        <div className="flex items-center space-x-2">
          {/* 1. Hiển thị đường dẫn cha trước */}
          {breadcrumb.length > 1 && (
            <nav className="flex items-center space-x-2 text-lg font-medium text-muted-foreground">
              {breadcrumb.slice(0, -1).map((item, index) => (
                <React.Fragment key={index}>
                  <span>{item}</span>
                  <span>/</span>
                </React.Fragment>
              ))}
            </nav>
          )}

          {/* 2. Hiển thị tiêu đề trang hiện tại sau */}
          <h1 className="text-2xl font-bold text-foreground">
            {breadcrumb[breadcrumb.length - 1] || 'Dashboard'}
          </h1>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Tìm kiếm..."
              className="w-64 pl-10 pr-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-accent transition-colors"
            title="Chuyển đổi chế độ"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>

          {/* Notifications */}
          <DropdownMenu onOpenChange={(open) => open && markAllAsRead()}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {/* Show badge when unreadCount > 0 */}
                {(typeof unreadCount === 'number' && unreadCount > 0) && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs font-bold min-w-[20px] rounded-full z-10"
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-96 z-50 max-h-96 overflow-y-auto">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Thông báo Admin</span>
                {unreadCount > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    {unreadCount} mới
                  </Badge>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />

              {notifications.length > 0 ? (
                <>
                  {notifications.slice(0, 5).map((notification) => (
                    <DropdownMenuItem
                      key={notification.notificationId}
                      className={`flex flex-col items-start p-3 cursor-pointer hover:bg-muted/50 ${!notification.isRead ? 'bg-blue-50 dark:bg-blue-950/20 border-l-2 border-l-blue-500' : ''
                        }`}
                      onClick={() => {
                        if (!notification.isRead) {
                          markAsRead(notification.notificationId);
                        }
                      }}
                    >
                      <div className="flex items-start justify-between w-full">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className={`font-medium text-sm truncate ${!notification.isRead ? 'text-foreground' : 'text-muted-foreground'
                              }`}>
                              {notification.title}
                            </p>
                            {!notification.isRead && (
                              <div className="h-2 w-2 bg-blue-500 rounded-full flex-shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2 whitespace-normal">
                            {formatNotificationContent(notification)}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline" className="text-xs">
                              {notification.type}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(notification.createdAt).toLocaleString('vi-VN', {
                                day: '2-digit',
                                month: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </DropdownMenuItem>
                  ))}
                  
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-center text-muted-foreground">
                    <span className="w-full text-xs">Xem tất cả thông báo</span>
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem className="text-center text-muted-foreground py-8">
                  <div className="w-full text-center">
                    <Bell className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                    <p className="text-sm">Không có thông báo mới</p>
                  </div>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <div className="relative group">
            <button className="flex items-center space-x-2 p-2 rounded-lg hover:bg-accent transition-colors">
              <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="hidden md:block text-sm font-medium">
                Admin
              </span>
            </button>

            {/* Dropdown Menu */}
            <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="p-2">
                <button className="w-full flex items-center space-x-2 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors">
                  <User className="h-4 w-4" />
                  <span>Hồ sơ</span>
                </button>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-red-600"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
} 