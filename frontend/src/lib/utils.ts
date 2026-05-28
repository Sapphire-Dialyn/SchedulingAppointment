import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Calculate time left from current time to scheduled time for notifications
 * @param scheduledTime - The scheduled appointment time (ISO string)
 * @returns Formatted time left text in Vietnamese
 */
export function getTimeLeftText(scheduledTime: string): string {
  const now = new Date();
  const scheduled = new Date(scheduledTime);
  const msLeft = scheduled.getTime() - now.getTime();
  
  // If time has passed
  if (msLeft <= 0) {
    return 'đã qua';
  }
  
  const minutesLeft = Math.floor(msLeft / (60 * 1000));
  const hoursLeft = Math.floor(minutesLeft / 60);
  const daysLeft = Math.floor(hoursLeft / 24);

  if (daysLeft > 0) return `còn ${daysLeft} ngày`;
  if (hoursLeft > 0) return `còn ${hoursLeft} giờ`;
  if (minutesLeft > 0) return `còn ${minutesLeft} phút`;
  
  return 'sắp tới';
}

/**
 * Format notification content with dynamic time left calculation
 * @param notification - The notification object
 * @returns Formatted content with dynamic time left
 */
export function formatNotificationContent(notification: { content: string; scheduledTime?: string }): string {
  if (!notification.scheduledTime) {
    return notification.content;
  }
  
  const timeLeft = getTimeLeftText(notification.scheduledTime);
  return `${notification.content} (${timeLeft})`;
}
