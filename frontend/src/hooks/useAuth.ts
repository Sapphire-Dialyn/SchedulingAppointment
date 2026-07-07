import { useEffect, useState } from 'react';
import { useAppSelector } from '@/hooks/useRedux';

type StoredAuth = {
  accessToken: string | null;
  sub: number | null;
  email: string | null;
  role: string | null;
};

const readStoredAuth = (): StoredAuth => {
  if (typeof window === 'undefined') {
    return { accessToken: null, sub: null, email: null, role: null };
  }

  const userId = localStorage.getItem('userId');

  return {
    accessToken: localStorage.getItem('accessToken'),
    sub: userId ? Number(userId) : null,
    email: localStorage.getItem('userEmail'),
    role: localStorage.getItem('userRole'),
  };
};

export const useAuth = () => {
  const reduxAuth = useAppSelector((state) => state.user);
  const [storedAuth, setStoredAuth] = useState<StoredAuth>(() => readStoredAuth());
  const [hasCheckedStorage, setHasCheckedStorage] = useState(() => typeof window !== 'undefined');

  useEffect(() => {
    const syncStoredAuth = () => {
      setStoredAuth(readStoredAuth());
      setHasCheckedStorage(true);
    };

    syncStoredAuth();
    window.addEventListener('storage', syncStoredAuth);
    window.addEventListener('focus', syncStoredAuth);

    return () => {
      window.removeEventListener('storage', syncStoredAuth);
      window.removeEventListener('focus', syncStoredAuth);
    };
  }, []);

  const auth = reduxAuth.accessToken ? reduxAuth : storedAuth;
  const isAuthenticated = !!auth.accessToken;

  return {
    isAuthenticated,
    isLoading: !hasCheckedStorage,
    user: isAuthenticated
      ? {
          sub: auth.sub,
          email: auth.email,
          role: auth.role,
        }
      : null,
  };
};
