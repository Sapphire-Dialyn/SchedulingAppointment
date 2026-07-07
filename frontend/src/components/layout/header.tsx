"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSelector, useDispatch } from "react-redux"
import { Button } from "../ui/button"
import { ThemeToggle } from "../ui/theme-toggle"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { Badge } from "../ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { Menu, X, Bell, User, Settings, LogOut, Calendar, CreditCard, HelpCircle, Shield, MessageCircle } from "lucide-react"
import { cn, formatNotificationContent } from "../../lib/utils"
import { loginSuccess, logout } from "../../lib/slices/userSlice" // Điều chỉnh đường dẫn nếu cần
import { toast } from "sonner"
import { useCreateConversationMutation } from "@/services/chatService"
import { useLogoutMutation } from "@/services/userService"

// Import Socket context for real-time notifications
import { useSocketNotification } from "@/contexts/SocketContext"

// Định nghĩa RootState để useSelector có kiểu dữ liệu chính xác (kết hợp từ cả 2)
interface RootState {
  user: {
    email: string | null
    accessToken: string | null
    refreshToken: string | null
    role: string | null
    loading: boolean
    error: string | null
    userId: number | null;
  }
}

export function Header() {
  // State từ cả hai phiên bản
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const [createConversation] = useCreateConversationMutation()

  // Hooks for socket notifications
  const {
    isConnected,
    isInitialized: socketInitialized,
    unreadCount,
    notifications,
    markAsRead,
    markAllAsRead,
    logout: socketLogout,
    hasMore
  } = useSocketNotification();

  // Debug logs
  // Socket status checked

  // Hooks cơ bản
  const dispatch = useDispatch()
  const router = useRouter()
  const user = useSelector((state: RootState) => state.user)
  const isAuthenticated = !!user.accessToken
  const isAdmin = user.role === 'ADMIN'
  const isDoctor = user.role === 'DOCTOR' 
  // Add logout mutation hook
  const [logoutMutation] = useLogoutMutation()

  // Xử lý hiệu ứng khi cuộn trang (từ cả 2 phiên bản)
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Khởi tạo trạng thái người dùng từ localStorage khi component mount (kết hợp logic tốt nhất)
  useEffect(() => {
    if (typeof window !== 'undefined' && !isInitialized) {
      try {
        const accessToken = localStorage.getItem('accessToken')
        const refreshToken = localStorage.getItem('refreshToken')
        const email = localStorage.getItem('userEmail')
        const role = localStorage.getItem('userRole')
        const userId = localStorage.getItem('userId')
        const avatar = localStorage.getItem('userAvatar')

        // Chỉ khôi phục state nếu có token và Redux chưa có state user
        if (accessToken && refreshToken && email && userId && !user.accessToken) {
          dispatch(loginSuccess({
            email,
            accessToken,
            refreshToken,
            role: role || 'USER',
            sub: Number(userId), // `sub` thường là userId trong JWT
            avatar: avatar || undefined,
          }))
        }
      } catch (error) {
        console.error('Error initializing user state:', error)
        // Xóa dữ liệu có thể bị hỏng
        localStorage.clear()
      } finally {
        setIsInitialized(true) // Đánh dấu là đã khởi tạo xong
      }
    }
  }, [dispatch, user.accessToken, isInitialized])

  // Lắng nghe sự kiện thay đổi trên localStorage để đồng bộ giữa các tab (từ phiên bản 2)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      // Nếu token bị xóa ở tab khác, đăng xuất ở tab này
      if (e.key === 'accessToken' && e.newValue === null && user.accessToken) {
        dispatch(logout())
        router.push('/') // Chuyển hướng về trang chủ
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [dispatch, user.accessToken, router])

  // Socket connection is now auto-managed by SocketContext
  // No manual initialization needed

  // Xử lý khi mở dropdown thông báo
  const handleNotificationDropdownOpen = () => {
    if (unreadCount > 0) {
      markAllAsRead();
    }
  }

  // Xử lý đăng xuất (kết hợp từ cả 2, đảm bảo xóa hết)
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

      // Đăng xuất socket
      socketLogout();
      
      // Xóa Redux state
      dispatch(logout())
      
      // Xóa localStorage
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('userEmail')
      localStorage.removeItem('userRole')
      localStorage.removeItem('userId')

      toast.success("Đăng xuất thành công!")
      router.push('/')
    } catch (error) {
      console.error('Error during logout:', error)
      toast.error("Có lỗi xảy ra khi đăng xuất")
    }
  }

  // Dữ liệu điều hướng (gộp từ cả 2)
  const navigation = [
    { name: "Tư vấn", href: "/consultation" },
    { name: "Cơ sở y tế", href: "/facilities" },
    { name: "Bác sĩ", href: "/doctors" },
    { name: "Dịch vụ", href: "/services" },
    { name: "Hướng dẫn", href: "/guide" },
  ]

  const adminNavigation = [
    { name: "Dashboard", href: "/admin" },
    { name: "Quản lý user", href: "/admin/users" },
    { name: "Quản lý lịch", href: "/admin/appointments" },
  ]

  // Các hàm helper
  const getUserInitials = (email: string | null) => {
    if (!email) return "U"
    return email.charAt(0).toUpperCase()
  }
  const getDisplayName = (email: string | null) => {
    if (!email) return "User"
    return email.split('@')[0]
  }

  // Giao diện chờ (skeleton từ phiên bản 2) để tránh "flash" content
  if (!isInitialized) {
    return (
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 max-w-screen-2xl items-center justify-between px-4">
          <div className="flex items-center space-x-2">
            <div className="h-9 w-9 rounded-lg bg-gray-200 animate-pulse"></div>
            <div className="h-6 w-28 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-20 h-8 bg-gray-200 rounded animate-pulse hidden md:block"></div>
            <div className="w-20 h-8 bg-gray-200 rounded animate-pulse hidden md:block"></div>
          </div>
        </div>
      </header>
    )
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300 border-b",
        // Style từ phiên bản 1, hiện đại và clean hơn
        scrolled ? "bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60" : "bg-transparent",
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center group-hover:shadow-lg group-hover:shadow-blue-500/30 transition-all duration-300">
              <span className="text-white font-bold text-lg">H</span>
            </div>
            <span className="text-xl font-bold transition-colors duration-300">
              HealthSche
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            {navigation.map((item) => (
              <Link key={item.name} href={item.href} className="text-sm font-medium transition-colors text-foreground/60 hover:text-foreground/80">
                {item.name}
              </Link>
            ))}
            {isAdmin && adminNavigation.map((item) => (
              <Link key={item.name} href={item.href} className="text-sm font-medium transition-colors text-primary hover:text-primary/80 flex items-center gap-1">
                <Shield className="h-4 w-4" />
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Right side actions */}
          <div className="flex items-center space-x-2">
            <ThemeToggle />

            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <DropdownMenu onOpenChange={(open) => open && handleNotificationDropdownOpen()}>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative hidden md:flex">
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
                      <span>Thông báo</span>
                      {unreadCount > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          {unreadCount} mới
                        </Badge>
                      )}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    {notifications.filter((notification) => notification && notification.title && notification.content).length > 0 ? (
                      <>
                        {notifications
                          .filter((notification) => notification && notification.title && notification.content)
                          .slice(0, 5)
                          .map((notification, index) => (
                            <DropdownMenuItem
                              key={notification.notificationId || `desktop-notification-${index}-${Date.now()}`}
                              className={`flex flex-col items-start p-3 cursor-pointer hover:bg-muted/50 ${!notification.isRead ? 'bg-blue-50 dark:bg-blue-950/20 border-l-2 border-l-blue-500' : ''
                                }`}
                            onClick={async () => {
                              if (!notification.isRead) {
                                markAsRead(notification.notificationId);
                              }

                              if (notification.type === 'CHAT' && notification?.metadata.fromUserId) {
                                try {
                                  // Notification received
                                  const res = await createConversation({
                                    userA: notification.userId,
                                    userB: notification.metadata.fromUserId,
                                  }).unwrap();

                                  window.location.href = `/messages?conversationId=${res.conversationId}`;
                                } catch (err) {
                                  console.error("Lỗi tạo cuộc trò chuyện:", err);
                                  alert("Không thể bắt đầu trò chuyện. Vui lòng thử lại.");
                                }
                              }
                            }}

                          >
                            <div className="flex items-start justify-between w-full">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <p className={`font-medium text-sm truncate ${!notification.isRead ? 'text-foreground' : 'text-muted-foreground'
                                    }`}>
                                    {notification.title}
                                    {notification.notificationId < 0 && (
                                      <span className="ml-1 text-xs text-blue-500">(live)</span>
                                    )}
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

                        <div className="p-2 space-y-1">
                          {hasMore && (
                            <Link href="/notifications" className="block">
                              <DropdownMenuItem className="text-center justify-center cursor-pointer text-primary hover:!text-primary hover:!bg-primary/10">
                                <span className="text-sm font-medium">Xem tất cả thông báo</span>
                              </DropdownMenuItem>
                            </Link>
                          )}

                          {unreadCount > 0 && (
                            <DropdownMenuItem
                              className="text-center justify-center cursor-pointer text-muted-foreground hover:!text-foreground"
                              onClick={(e) => {
                                e.preventDefault();
                                markAllAsRead();
                              }}
                            >
                              <span className="text-sm">Đánh dấu tất cả đã đọc</span>
                            </DropdownMenuItem>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="p-6 text-center">
                        <Bell className="h-12 w-12 text-muted-foreground/30 mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">Không có thông báo nào</p>
                      </div>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Profile (Kết hợp cả 2 phiên bản) */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full hidden md:flex">
                      <Avatar className="h-8 w-8">
                        {/* Use avatar from Redux state or localStorage */}
                        { (user as any).avatar || localStorage.getItem('userAvatar') ? (
                          <AvatarImage src={(user as any).avatar || localStorage.getItem('userAvatar') || '/placeholder.svg'} alt={user.email || 'User'} />
                        ) : (
                          <AvatarImage src="/placeholder.svg" alt={user.email || 'User'} />
                        ) }
                        <AvatarFallback>{getUserInitials(user.email)}</AvatarFallback>
                      </Avatar>
                      {/* Chấm xanh báo hiệu kết nối real-time */}
                      {isConnected && (
                        <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white dark:ring-gray-950" />
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 z-50">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{getDisplayName(user.email)}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin"><Shield className="mr-2 h-4 w-4" />Trang quản trị</Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                      <Link href={isDoctor ? "/profileDoctor" : "/profile"}> <User className="mr-2 h-4 w-4" />Hồ sơ</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/appointments"><Calendar className="mr-2 h-4 w-4" />Lịch khám</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/appointments"><CreditCard className="mr-2 h-4 w-4" />Thanh toán</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/settings"><Settings className="mr-2 h-4 w-4" />Cài đặt</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/messages"><MessageCircle className="mr-2 h-4 w-4" />Trò chuyện</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/guide"><HelpCircle className="mr-2 h-4 w-4" />Trợ giúp</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-500 focus:bg-red-50 dark:focus:bg-red-900/50">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Đăng xuất</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              // Nút đăng nhập/đăng ký cho desktop
              <div className="hidden md:flex items-center space-x-2">
                <Link href="/auth/login"><Button variant="ghost">Đăng nhập</Button></Link>
                <Link href="/auth/register"><Button>Đăng ký</Button></Link>
              </div>
            )}

            {/* Nút đặt khám luôn hiển thị trên desktop (từ phiên bản 2) */}
            <Link href={isAuthenticated ? "/booking" : "/auth/login"} className="hidden md:flex">
              <Button>Đặt khám</Button>
            </Link>

            {/* Mobile menu button with notification indicator */}
            <div className="md:hidden flex items-center space-x-2">
              {/* Mobile notification indicator */}
              {isAuthenticated && (
                <div className="relative">
                  <Bell className="h-5 w-5 text-muted-foreground" />
                  {(typeof unreadCount === 'number' && unreadCount > 0) && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-2 -right-2 h-4 w-4 flex items-center justify-center p-0 text-xs font-bold min-w-[16px] rounded-full"
                    >
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </Badge>
                  )}
                </div>
              )}
              <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation (UI từ phiên bản 2, logic từ code hợp nhất) */}
        <div
          className={cn(
            "md:hidden overflow-hidden transition-all duration-300 ease-in-out",
            isMenuOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0",
          )}
        >
          <nav className="py-4 space-y-2 border-t mt-2">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="block text-base font-medium text-foreground/80 hover:text-primary transition-colors py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}

            {isAdmin && (
              <>
                <div className="pt-2">
                  <p className="px-0 text-sm font-semibold text-primary">Quản trị</p>
                </div>
                {adminNavigation.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="block text-base font-medium text-foreground/80 hover:text-primary transition-colors flex items-center gap-2 py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Shield className="h-4 w-4" />
                    {item.name}
                  </Link>
                ))}
              </>
            )}

            <div className="border-t pt-4 space-y-3">
              {!isAuthenticated ? (
                <>
                  <Link href="/auth/login" className="block" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Đăng nhập
                    </Button>
                  </Link>
                  <Link href="/auth/register" className="block" onClick={() => setIsMenuOpen(false)}>
                    <Button className="w-full">Đăng ký</Button>
                  </Link>
                </>
              ) : (
                <>
                  <div className="text-sm text-left py-2">
                    <p className="font-medium">{getDisplayName(user.email)}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>

                  {/* Mobile Notifications Section */}
                  {unreadCount > 0 && (
                    <div className="bg-muted/30 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Thông báo</span>
                        <Badge variant="secondary" className="text-xs">
                          {unreadCount} mới
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        {notifications
                          .filter((notification) => notification && notification.title && notification.content)
                          .slice(0, 2)
                          .map((notification, index) => (
                            <div 
                              key={notification.notificationId || `notification-${index}-${Date.now()}`} 
                              className="text-xs p-2 bg-background rounded border-l-2 border-l-blue-500"
                            >
                              <p className="font-medium line-clamp-1">{notification.title}</p>
                              <p className="text-muted-foreground line-clamp-1 mt-1">{notification.content}</p>
                            </div>
                          ))}
                        {hasMore && (
                          <Link href="/notifications" onClick={() => setIsMenuOpen(false)}>
                            <Button variant="outline" size="sm" className="w-full text-xs">
                              Xem tất cả
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  )}

                  <Link href="/profile" className="block" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="outline" className="w-full justify-start">
                      <User className="mr-2 h-4 w-4" />Hồ sơ
                    </Button>
                  </Link>
                  <Button variant="destructive" className="w-full justify-start" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" /> Đăng xuất
                  </Button>
                </>
              )}
              <Link href="/booking" className="block" onClick={() => setIsMenuOpen(false)}>
                <Button className="w-full">Đặt khám</Button>
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}
