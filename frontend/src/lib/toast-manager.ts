"use client"

import { toast } from 'sonner';

// Track active toasts to prevent duplicates
const activeToasts = new Set<string>();

// Toast cooldown duration (ms)
const TOAST_COOLDOWN = 2000;

export const toastManager = {
  success: (message: string, options?: { duration?: number }) => {
    const key = `success-${message}`;
    
    if (activeToasts.has(key)) {
      return; // Prevent duplicate
    }
    
    activeToasts.add(key);
    toast.success(message, {
      duration: options?.duration || 3000,
    });
    
    // Remove from active toasts after cooldown
    setTimeout(() => {
      activeToasts.delete(key);
    }, TOAST_COOLDOWN);
  },

  error: (message: string, options?: { duration?: number }) => {
    const key = `error-${message}`;
    
    if (activeToasts.has(key)) {
      return; // Prevent duplicate
    }
    
    activeToasts.add(key);
    toast.error(message, {
      duration: options?.duration || 4000,
    });
    
    // Remove from active toasts after cooldown
    setTimeout(() => {
      activeToasts.delete(key);
    }, TOAST_COOLDOWN);
  },

  warning: (message: string, options?: { duration?: number }) => {
    const key = `warning-${message}`;
    
    if (activeToasts.has(key)) {
      return; // Prevent duplicate
    }
    
    activeToasts.add(key);
    toast.warning(message, {
      duration: options?.duration || 3000,
    });
    
    // Remove from active toasts after cooldown
    setTimeout(() => {
      activeToasts.delete(key);
    }, TOAST_COOLDOWN);
  },

  info: (message: string, options?: { duration?: number }) => {
    const key = `info-${message}`;
    
    if (activeToasts.has(key)) {
      return; // Prevent duplicate
    }
    
    activeToasts.add(key);
    toast.info(message, {
      duration: options?.duration || 3000,
    });
    
    // Remove from active toasts after cooldown
    setTimeout(() => {
      activeToasts.delete(key);
    }, TOAST_COOLDOWN);
  },

  // Clear all active toasts (useful for cleanup)
  clear: () => {
    activeToasts.clear();
    toast.dismiss();
  }
}; 