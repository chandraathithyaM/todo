// ============================================================
// Notification Service — Web Notification API wrapper
// ============================================================

import type { Task, ReminderOffset } from '../types';

// Map of taskId → array of scheduled timeout handles
const scheduledReminders = new Map<number, ReturnType<typeof setTimeout>[]>();

export function isNotificationSupported(): boolean {
  return 'Notification' in window;
}

export function isNotificationGranted(): boolean {
  if (!isNotificationSupported()) return false;
  return Notification.permission === 'granted';
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;

  const result = await Notification.requestPermission();
  return result === 'granted';
}

export async function showNotification(
  title: string,
  body: string,
  tag?: string,
  data?: Record<string, unknown>
): Promise<void> {
  if (!isNotificationGranted()) return;

  const options: any = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/favicon.svg',
    tag: tag || undefined,
    data,
    vibrate: [200, 100, 200],
  };

  // Try showing via Service Worker first (highly reliable on mobile & PWAs)
  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, options);
      return;
    } catch (e) {
      console.warn('Failed to show notification via Service Worker, falling back:', e);
    }
  }

  // Fallback to standard window Notification
  try {
    const notification = new Notification(title, options);
    setTimeout(() => notification.close(), 10_000);
  } catch (e) {
    console.error('Failed to show standard notification:', e);
  }
}

export function scheduleTaskReminders(
  task: Task,
  offsets: ReminderOffset[]
): void {
  if (!task.id || !task.reminderTime) return;

  // Cancel any previously scheduled reminders for this task
  cancelTaskReminders(task.id);

  const enabledOffsets = offsets.filter((o) => o.enabled);
  if (enabledOffsets.length === 0) return;

  const reminderDate = new Date(task.reminderTime).getTime();
  const now = Date.now();
  const timeouts: ReturnType<typeof setTimeout>[] = [];

  for (const offset of enabledOffsets) {
    const triggerTime = reminderDate - offset.minutes * 60 * 1000;
    const delay = triggerTime - now;

    if (delay > 0) {
      const handle = setTimeout(() => {
        showNotification(
          `📚 ${task.title}`,
          `Due ${offset.label}! Subject: ${task.subject}`,
          `task-${task.id}-${offset.minutes}`
        );
      }, delay);
      timeouts.push(handle);
    }
  }

  if (timeouts.length > 0) {
    scheduledReminders.set(task.id, timeouts);
  }
}

export function cancelTaskReminders(taskId: number): void {
  const handles = scheduledReminders.get(taskId);
  if (handles) {
    handles.forEach((h) => clearTimeout(h));
    scheduledReminders.delete(taskId);
  }
}

export function snoozeReminder(taskId: number, minutes: number): void {
  const delay = minutes * 60 * 1000;
  const handle = setTimeout(() => {
    showNotification(
      '⏰ Snoozed Reminder',
      `Your snoozed reminder for task #${taskId} is due now!`,
      `snooze-${taskId}`
    );
  }, delay);

  const existing = scheduledReminders.get(taskId) || [];
  scheduledReminders.set(taskId, [...existing, handle]);
}
