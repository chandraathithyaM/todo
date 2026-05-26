// ============================================================
// Settings Store (Zustand + localStorage persist)
// ============================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AppSettings,
  ThemeMode,
  PomodoroSettings,
  NotificationSettings,
} from '../types';

interface SettingsStore {
  settings: AppSettings;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  updatePomodoroSettings: (settings: Partial<PomodoroSettings>) => void;
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
  addSubject: (subject: string) => void;
  removeSubject: (subject: string) => void;
}

const defaultSettings: AppSettings = {
  theme: 'dark',
  pomodoro: {
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    sessionsBeforeLongBreak: 4,
    autoStartBreak: false,
    autoStartFocus: false,
  },
  notifications: {
    enabled: true,
    soundEnabled: true,
    vibrationEnabled: true,
    reminderOffsets: [
      { label: '10 min before', minutes: 10, enabled: true },
      { label: '30 min before', minutes: 30, enabled: true },
      { label: '1 hour before', minutes: 60, enabled: false },
    ],
  },
  subjects: [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'English',
    'History',
    'Computer Science',
  ],
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,

      setTheme: (theme: ThemeMode) => {
        set({ settings: { ...get().settings, theme } });
      },

      toggleTheme: () => {
        const current = get().settings.theme;
        const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
        set({ settings: { ...get().settings, theme: next } });
      },

      updatePomodoroSettings: (updates: Partial<PomodoroSettings>) => {
        const { settings } = get();
        set({
          settings: {
            ...settings,
            pomodoro: { ...settings.pomodoro, ...updates },
          },
        });
      },

      updateNotificationSettings: (updates: Partial<NotificationSettings>) => {
        const { settings } = get();
        set({
          settings: {
            ...settings,
            notifications: { ...settings.notifications, ...updates },
          },
        });
      },

      addSubject: (subject: string) => {
        const { settings } = get();
        if (settings.subjects.includes(subject)) return;
        set({
          settings: {
            ...settings,
            subjects: [...settings.subjects, subject],
          },
        });
      },

      removeSubject: (subject: string) => {
        const { settings } = get();
        set({
          settings: {
            ...settings,
            subjects: settings.subjects.filter((s) => s !== subject),
          },
        });
      },
    }),
    {
      name: 'study-settings',
    }
  )
);
