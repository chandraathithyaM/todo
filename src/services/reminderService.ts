// ============================================================
// Reminder Service — Periodic reminder checker
// ============================================================

import dayjs from 'dayjs';
import { db } from '../db/database';
import {
  isNotificationGranted,
  showNotification,
} from './notificationService';
import { playNotificationSound } from './soundService';
import { useSettingsStore } from '../store/settingsStore';

// Track which reminders have already been sent: "taskId-offsetMinutes"
const sentReminders = new Set<string>();

let intervalHandle: ReturnType<typeof setInterval> | null = null;

async function checkReminders(): Promise<void> {
  if (!isNotificationGranted()) return;

  const { settings } = useSettingsStore.getState();
  if (!settings.notifications.enabled) return;

  const enabledOffsets = settings.notifications.reminderOffsets.filter(
    (o) => o.enabled
  );
  if (enabledOffsets.length === 0) return;

  try {
    // Get all incomplete tasks with reminderTime set
    const allTasks = await db.tasks
      .filter((t) => !t.completed && t.reminderTime !== null)
      .toArray();

    const now = dayjs();

    for (const task of allTasks) {
      if (!task.reminderTime || !task.id) continue;

      const reminderMoment = dayjs(task.reminderTime);

      for (const offset of enabledOffsets) {
        const key = `${task.id}-${offset.minutes}`;
        if (sentReminders.has(key)) continue;

        // The notification should fire at: reminderTime - offset
        const triggerTime = reminderMoment.subtract(offset.minutes, 'minute');

        if (now.isAfter(triggerTime) || now.isSame(triggerTime)) {
          // Don't notify for things already long past (more than 5 min ago)
          if (now.diff(triggerTime, 'minute') > 5) {
            sentReminders.add(key);
            continue;
          }

          await showNotification(
            `📚 ${task.title}`,
            `Due ${offset.label}! Subject: ${task.subject}`,
            `reminder-${key}`
          );

          if (settings.notifications.soundEnabled) {
            playNotificationSound();
          }

          sentReminders.add(key);
        }
      }
    }
  } catch (err) {
    console.error('Reminder service error:', err);
  }
}

/**
 * Start the reminder polling service (checks every 30 seconds).
 */
export function startReminderService(): void {
  if (intervalHandle) return; // Already running
  // Run once immediately
  checkReminders();
  intervalHandle = setInterval(checkReminders, 30_000);
}

/**
 * Stop the reminder polling service.
 */
export function stopReminderService(): void {
  if (intervalHandle) {
    clearInterval(intervalHandle);
    intervalHandle = null;
  }
}
