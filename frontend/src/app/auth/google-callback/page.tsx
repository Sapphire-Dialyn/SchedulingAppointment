"use client"

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';
import { loginSuccess, loginFailure } from '@/lib/slices/userSlice';
import { decodeJWT } from '@/lib/googleAuth';

function GoogleCallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get the tokens from URL parameters (backend redirects here with tokens)
        const accessToken = searchParams.get('token');
        const refreshToken = searchParams.get('refreshToken');
        const error = searchParams.get('error');

        if (error) {
          throw new Error(decodeURIComponent(error));
        }

        if (!accessToken) {
          throw new Error('No access token received from Google login');
        }

        // If we have a token, decode it and set up the user session
        const userInfo = decodeJWT(accessToken);
        
        if (!userInfo) {
          throw new Error('Invalid token received');
        }

        // Store tokens in localStorage
        localStorage.setItem('accessToken', accessToken);
        if (refreshToken) {
          localStorage.setItem('refreshToken', refreshToken);
        }
        localStorage.setItem('userEmail', userInfo.email);
        localStorage.setItem('userRole', userInfo.role || 'USER');
        localStorage.setItem('userId', userInfo.sub.toString());
        
        // Dispatch success action with user data
        dispatch(loginSuccess({
          sub: userInfo.sub,
          email: userInfo.email,
          accessToken: accessToken,
          refreshToken: refreshToken || '',
          role: userInfo.role || 'USER',
        }));

        toast.success("Đăng nhập Google thành công!");
        
        // Redirect to home page
        router.push('/');
        
      } catch (error) {
        console.error('Google login callback error:', error);
        const errorMessage = error && typeof error === 'object' && 'message' in error 
          ? String(error.message) 
          : 'Đăng nhập Google thất bại';
        
        dispatch(loginFailure(errorMessage));
        toast.error(errorMessage);
        
        // Redirect back to login page on error
        router.push('/auth/login');
      }
    };

    handleCallback();
  }, [searchParams, router, dispatch]);

  return null;
}

function LoadingUI() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold">Đang xử lý đăng nhập Google...</h2>
        <p className="text-muted-foreground mt-2">Vui lòng đợi trong giây lát</p>
      </div>
    </div>
  );
}

export default function GoogleCallbackPage() {
  return (
    <>
      <Suspense fallback={<LoadingUI />}>
        <GoogleCallbackHandler />
      </Suspense>
      <LoadingUI />
    </>
  );
} 