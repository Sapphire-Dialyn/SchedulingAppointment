'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import NextTopLoader from 'nextjs-toploader';
import { useRouter } from 'next/navigation';

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { sidebarCollapsed } = useSelector((state: RootState) => state.admin);
  const user = useSelector((state: RootState) => state.user);
  const router = useRouter();
  const [isInitialized, setIsInitialized] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  useEffect(() => {
    // Khởi tạo kiểm tra
    if (typeof window !== 'undefined') {
      const role = localStorage.getItem('userRole') || user.role;
      if (role === 'ADMIN') {
        setIsAuthorized(true);
      } else {
        router.replace('/');
      }
      setIsInitialized(true);
    }
  }, [user.role, router]);

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Đang kiểm tra phân quyền...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null; // đã redirect
  }
  return (
    <>
      <NextTopLoader
        color="#29d"
        initialPosition={0.08}
        crawlSpeed={200}
        height={4}
        crawl={true}
        showSpinner={false}
        easing="ease"
        speed={200}
        shadow="0 0 10px #29d, 0 0 5px #29d"
      />
      <div className="min-h-screen bg-background">
        <div className="flex">
          {/* Sidebar */}
          <AdminSidebar />
          
          {/* Main Content */}
          <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-64'}`}>
            {/* Header */}
            <AdminHeader />
            
            {/* Page Content */}
            <main className="p-6">
              <div className="max-w-7xl mx-auto">
                {children}
              </div>
            </main>
          </div>
        </div>
      </div> 
   </>
  );
} 