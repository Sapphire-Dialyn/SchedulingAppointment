import { useAppSelector } from '@/hooks/useRedux';

export const useAuth = () => {
  const { accessToken, sub, email, role } = useAppSelector((state) => state.user);

  // console.log("UserId: ", sub);

  return {
    isAuthenticated: !!accessToken,
    user: !!accessToken ? { sub, email, role } : null,
  };
};