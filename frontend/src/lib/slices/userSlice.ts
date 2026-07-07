import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserState {
  sub: number | null;
  email: string | null;
  avatar?: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  role: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  sub: null,
  email: null,
  avatar: null,
  accessToken: null,
  refreshToken: null,
  role: null,
  loading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    loginRequest(state) {
      state.loading = true;
      state.error = null;
    },
    loginSuccess(state, action: PayloadAction<{
      sub: number;
      email: string;
      accessToken: string;
      refreshToken: string;
      role: string;
      avatar?: string;
    }>) {
      state.loading = false;
      state.sub = action.payload.sub;
      state.email = action.payload.email;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.role = action.payload.role;
      state.avatar = action.payload.avatar ?? null;
      state.error = null;

      // Sync with localStorage
      try {
        localStorage.setItem('accessToken', action.payload.accessToken);
        localStorage.setItem('refreshToken', action.payload.refreshToken);
        localStorage.setItem('userEmail', action.payload.email);
        localStorage.setItem('userRole', action.payload.role);
        localStorage.setItem('userId', action.payload.sub.toString());
        if (action.payload.avatar) localStorage.setItem('userAvatar', action.payload.avatar);
      } catch (error) {
        console.error('Failed to save to localStorage:', error);
      }
    },
    loginFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
      state.sub = null;
      state.email = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.role = null;

      // Clear localStorage on login failure
      try {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userRole');
      } catch (error) {
        console.error('Failed to clear localStorage:', error);
      }
    },
    logout(state) {
      state.sub = null;
      state.email = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.role = null;
      state.loading = false;
      state.error = null;

      // Clear localStorage on logout
      try {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userId');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userRole');
      } catch (error) {
        console.error('Failed to clear localStorage:', error);
      }
    },
    updateUserInfo(state, action: PayloadAction<{
      email?: string;
      role?: string;
      avatar?: string;
    }>) {
      if (action.payload.email) {
        state.email = action.payload.email;
        try {
          localStorage.setItem('userEmail', action.payload.email);
        } catch (error) {
          console.error('Failed to update email in localStorage:', error);
        }
      }
      if (action.payload.role) {
        state.role = action.payload.role;
        try {
          localStorage.setItem('userRole', action.payload.role);
        } catch (error) {
          console.error('Failed to update role in localStorage:', error);
        }
      }
      if (action.payload.avatar) {
        state.avatar = action.payload.avatar
        try {
          localStorage.setItem('userAvatar', action.payload.avatar)
        } catch (error) {
          console.error('Failed to update avatar in localStorage:', error)
        }
      }
    },
    refreshTokenSuccess(state, action: PayloadAction<{
      accessToken: string;
      refreshToken?: string;
    }>) {
      state.accessToken = action.payload.accessToken;
      if (action.payload.refreshToken) {
        state.refreshToken = action.payload.refreshToken;
      }

      // Update localStorage with new tokens
      try {
        localStorage.setItem('accessToken', action.payload.accessToken);
        if (action.payload.refreshToken) {
          localStorage.setItem('refreshToken', action.payload.refreshToken);
        }
      } catch (error) {
        console.error('Failed to update tokens in localStorage:', error);
      }
    },
    clearError(state) {
      state.error = null;
    },
  },
});

export const {
  loginRequest,
  loginSuccess,
  loginFailure,
  logout,
  updateUserInfo,
  refreshTokenSuccess,
  clearError
} = userSlice.actions;

export default userSlice.reducer;