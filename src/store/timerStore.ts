// ============================================================
// Timer Store — Pomodoro Timer (Zustand)
// ============================================================

import { create } from 'zustand';
import dayjs from 'dayjs';
import type { TimerMode, StudySession } from '../types';
import { useSettingsStore } from './settingsStore';
import { useTaskStore } from './taskStore';
import * as ops from '../db/operations';

interface TimerStore {
  mode: TimerMode;
  timeLeft: number;
  timeRemaining: number; // Alias for PomodoroTimer
  totalTime: number;
  isRunning: boolean;
  sessionsCompleted: number;
  currentTaskId: number | null;
  currentTaskTitle: string | null; // Derived or selected task title
  
  // Actions
  startTimer: () => void;
  start: () => void; // Alias
  pauseTimer: () => void;
  pause: () => void; // Alias
  resetTimer: () => void;
  reset: () => void; // Alias
  setMode: (mode: TimerMode) => void;
  tick: () => void;
  setCurrentTask: (taskId: number | null) => void;
  completeSession: () => Promise<void>;
  getFormattedTime: () => string;
  getProgress: () => number;
}

function getModeSeconds(mode: TimerMode): number {
  const { settings } = useSettingsStore.getState();
  switch (mode) {
    case 'focus':
      return settings.pomodoro.focusMinutes * 60;
    case 'shortBreak':
      return settings.pomodoro.shortBreakMinutes * 60;
    case 'longBreak':
      return settings.pomodoro.longBreakMinutes * 60;
  }
}

export const useTimerStore = create<TimerStore>((set, get) => {
  const initialTime = getModeSeconds('focus');

  return {
    mode: 'focus',
    timeLeft: initialTime,
    timeRemaining: initialTime,
    totalTime: initialTime,
    isRunning: false,
    sessionsCompleted: 0,
    currentTaskId: null,
    currentTaskTitle: null,

    startTimer: () => {
      set({ isRunning: true });
    },
    start: () => get().startTimer(),

    pauseTimer: () => {
      set({ isRunning: false });
    },
    pause: () => get().pauseTimer(),

    resetTimer: () => {
      const { mode } = get();
      const total = getModeSeconds(mode);
      set({ 
        timeLeft: total, 
        timeRemaining: total, 
        totalTime: total, 
        isRunning: false 
      });
    },
    reset: () => get().resetTimer(),

    setMode: (mode: TimerMode) => {
      const total = getModeSeconds(mode);
      set({ 
        mode, 
        timeLeft: total, 
        timeRemaining: total, 
        totalTime: total, 
        isRunning: false 
      });
    },

    tick: () => {
      const { timeLeft, isRunning } = get();
      if (!isRunning) return;

      if (timeLeft <= 1) {
        // Trigger completion logic when running down
        set({ timeLeft: 0, timeRemaining: 0 });
      } else {
        const nextTime = timeLeft - 1;
        set({ timeLeft: nextTime, timeRemaining: nextTime });
      }
    },

    setCurrentTask: (taskId: number | null) => {
      if (taskId === null) {
        set({ currentTaskId: null, currentTaskTitle: null });
        return;
      }
      
      const { tasks } = useTaskStore.getState();
      const task = tasks.find((t) => t.id === taskId);
      set({ 
        currentTaskId: taskId, 
        currentTaskTitle: task ? task.title : null 
      });
    },

    completeSession: async () => {
      const { mode, currentTaskId, sessionsCompleted } = get();
      const { settings } = useSettingsStore.getState();
      
      set({ isRunning: false });

      if (mode === 'focus') {
        const focusMinutes = settings.pomodoro.focusMinutes;
        
        // Save focus session to local database
        const session: Omit<StudySession, 'id'> = {
          taskId: currentTaskId || 0,
          startTime: dayjs().subtract(focusMinutes, 'minute').toISOString(),
          endTime: dayjs().toISOString(),
          duration: focusMinutes,
        };

        try {
          await ops.addStudySession(session);
          
          // Increment completed streaks and update daily streak
          await ops.updateDailyStreak(
            dayjs().format('YYYY-MM-DD'),
            0, // completed tasks incremented in toggleTaskComplete
            focusMinutes
          );
        } catch (err) {
          console.error('Failed to log study session:', err);
        }

        const newSessionsCompleted = sessionsCompleted + 1;
        const isLongBreak =
          newSessionsCompleted % settings.pomodoro.sessionsBeforeLongBreak === 0;
        const nextMode: TimerMode = isLongBreak ? 'longBreak' : 'shortBreak';
        const nextTotal = getModeSeconds(nextMode);

        set({
          mode: nextMode,
          timeLeft: nextTotal,
          timeRemaining: nextTotal,
          totalTime: nextTotal,
          sessionsCompleted: newSessionsCompleted,
          isRunning: settings.pomodoro.autoStartBreak,
        });
      } else {
        // shortBreak/longBreak → focus
        const nextTotal = getModeSeconds('focus');
        set({
          mode: 'focus',
          timeLeft: nextTotal,
          timeRemaining: nextTotal,
          totalTime: nextTotal,
          isRunning: settings.pomodoro.autoStartFocus,
        });
      }
    },

    getFormattedTime: (): string => {
      const { timeLeft } = get();
      const minutes = Math.floor(timeLeft / 60);
      const seconds = timeLeft % 60;
      return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    },

    getProgress: (): number => {
      const { timeLeft, totalTime } = get();
      if (totalTime === 0) return 0;
      return 1 - timeLeft / totalTime;
    },
  };
});
