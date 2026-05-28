import { Middleware } from '@reduxjs/toolkit';
import { loginSuccess, refreshTokenSuccess } from './slices/userSlice';

// Middleware to automatically sync user data with localStorage
export const localStorageMiddleware: Middleware = () => (next) => (action) => {
  const result = next(action);

  // Handle actions that should trigger localStorage updates
  if (loginSuccess.match(action)) {
    try {
      const { email, accessToken, refreshToken, role } = action.payload;
      localStorage.setItem('userEmail', email);
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('userRole', role);
    } catch (error) {
      console.error('Failed to sync login data to localStorage:', error);
    }
  }

  if (refreshTokenSuccess.match(action)) {
    try {
      const { accessToken, refreshToken } = action.payload;
      localStorage.setItem('accessToken', accessToken);
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
    } catch (error) {
      console.error('Failed to sync refresh token to localStorage:', error);
    }
  }

  return result;
};

// Utility function to load user state from localStorage
export const loadUserFromStorage = () => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');
    const email = localStorage.getItem('userEmail');
    const role = localStorage.getItem('userRole');

    if (accessToken && refreshToken && email) {
      return {
        email,
        accessToken,
        refreshToken,
        role: role || 'USER',
      };
    }
  } catch (error) {
    console.error('Failed to load user from localStorage:', error);
  }
  return null;
};

// Utility function to clear user data from localStorage
export const clearUserFromStorage = () => {
  try {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
  } catch (error) {
    console.error('Failed to clear user from localStorage:', error);
  }
};