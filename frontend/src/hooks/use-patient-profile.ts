import useSWR from 'swr';
import { useState } from 'react';
import { PatientProfile } from '@/types/patient-profile';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const fetcher = (url: string) => fetch(url).then(res => {
  if (!res.ok) throw new Error('Lỗi khi tải dữ liệu');
  return res.json();
});

export function usePatientProfile(userId?: number) {
  const role = typeof window !== 'undefined' ? localStorage.getItem('role') : null;

  const endpoint = userId
    ? role === 'USER'
      ? `${API_URL}/api/patient-profile/${userId}`
      : `${API_URL}/api/patient-profile/by-user/${userId}`
    : null;

  const { data, error, isLoading, mutate } = useSWR<PatientProfile>(
    endpoint,
    fetcher
  );

  const [isSaving, setIsSaving] = useState(false);

  const updateProfile = async (profileData: Partial<PatientProfile>) => {
    if (!userId) return;

    const updateUrl = `${API_URL}/api/patient-profile/${userId}`;
    setIsSaving(true);

    try {
      const response = await fetch(updateUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      if (!response.ok) throw new Error('Cập nhật hồ sơ thất bại');
      const updatedProfile = await response.json();
      mutate(updatedProfile);
      return updatedProfile;
    } catch (err) {
      // Error handled in UI layer
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    profile: data,
    isLoading,
    isError: error,
    isSaving,
    updateProfile,
  };
}
