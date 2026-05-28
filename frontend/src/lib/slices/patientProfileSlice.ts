import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PatientProfile } from '@/services/patientService';

interface PatientProfileState {
  currentProfile: PatientProfile | null;
  editMode: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: PatientProfileState = {
  currentProfile: null,
  editMode: false,
  loading: false,
  error: null,
};

const patientProfileSlice = createSlice({
  name: 'patientProfile',
  initialState,
  reducers: {
    setCurrentProfile: (state, action: PayloadAction<PatientProfile | null>) => {
      state.currentProfile = action.payload;
    },
    setEditMode: (state, action: PayloadAction<boolean>) => {
      state.editMode = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearProfile: (state) => {
      state.currentProfile = null;
      state.editMode = false;
      state.error = null;
    },
  },
});

export const {
  setCurrentProfile,
  setEditMode,
  setLoading,
  setError,
  clearProfile,
} = patientProfileSlice.actions;

export default patientProfileSlice.reducer;
