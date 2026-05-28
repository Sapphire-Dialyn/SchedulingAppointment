"use client"

import { useState } from 'react';
import { PatientProfile } from '@/services/patientService';
import { useGetCurrentProfileQuery, useUpdateCurrentProfileMutation } from '@/services/patientService';
import { toast } from 'sonner';

export function usePatientProfileManager() {
  const [isEditing, setIsEditing] = useState(false);
  const [isOtherEthnicity, setIsOtherEthnicity] = useState(false);
  const { data: profile, isLoading, error } = useGetCurrentProfileQuery();
  const [updateProfile] = useUpdateCurrentProfileMutation();

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async (data: Partial<PatientProfile>) => {
    try {
      await updateProfile(data).unwrap();
      setIsEditing(false);
      toast.success("Thông tin của bạn đã được cập nhật");
    } catch (error) {
      toast.error("Không thể cập nhật thông tin. Vui lòng thử lại.");
    }
  };

  const handleEthnicityChange = (value: string) => {
    setIsOtherEthnicity(value === "Khác");
  };

  return {
    profile,
    isLoading,
    error,
    isEditing,
    isOtherEthnicity,
    handleEdit,
    handleSave,
    handleEthnicityChange,
  };
}
