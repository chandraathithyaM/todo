// ============================================================
// Analytics Store (Zustand)
// ============================================================

import { create } from 'zustand';
import dayjs from 'dayjs';
import type { AnalyticsData } from '../types';
import * as ops from '../db/operations';
import { computeAnalytics } from '../utils/analytics';

interface AnalyticsStore {
  analytics: AnalyticsData;
  isLoading: boolean;
  loadAnalytics: () => Promise<void>;
}

const emptyAnalytics: AnalyticsData = {
  currentStreak: 0,
  longestStreak: 0,
  totalHours: 0,
  totalTasks: 0,
  completedTasks: 0,
  completionRate: 0,
  weeklyData: [],
  subjectData: [],
  todayMinutes: 0,
  todayTasks: 0,
};

export const useAnalyticsStore = create<AnalyticsStore>((set) => ({
  analytics: emptyAnalytics,
  isLoading: false,

  loadAnalytics: async () => {
    set({ isLoading: true });
    try {
      const tasks = await ops.getAllTasks();

      // Fetch sessions for the past 7 days
      const startDate = dayjs().subtract(6, 'day').format('YYYY-MM-DD');
      const endDate = dayjs().format('YYYY-MM-DD');
      const sessions = await ops.getSessionsByDateRange(startDate, endDate);

      const streak = await ops.getCurrentStreak();
      const longestStreak = await ops.getLongestStreak();

      const analytics = computeAnalytics(tasks, sessions, streak, longestStreak);
      set({ analytics });
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      set({ isLoading: false });
    }
  },
}));
