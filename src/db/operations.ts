// ============================================================
// Database CRUD Operations
// ============================================================

import dayjs from 'dayjs';
import type { Task, StudySession, DailyStreak, ExportData, AppSettings } from '../types';
import { db } from './database';

// ── Task Operations ──────────────────────────────────────────

export async function addTask(
  task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'order'>
): Promise<number> {
  const count = await db.tasks.count();
  const now = dayjs().toISOString();
  return db.tasks.add({
    ...task,
    order: count,
    createdAt: now,
    updatedAt: now,
  } as Task);
}

export async function updateTask(
  id: number,
  updates: Partial<Task>
): Promise<void> {
  await db.tasks.update(id, {
    ...updates,
    updatedAt: dayjs().toISOString(),
  });
}

export async function deleteTask(id: number): Promise<void> {
  await db.tasks.delete(id);
}

export async function getAllTasks(): Promise<Task[]> {
  return db.tasks.orderBy('order').toArray();
}

export async function getTasksByDate(date: string): Promise<Task[]> {
  const targetDate = dayjs(date).format('YYYY-MM-DD');
  const allTasks = await db.tasks.toArray();
  return allTasks.filter((task) => {
    if (!task.dueDate) return false;
    return dayjs(task.dueDate).format('YYYY-MM-DD') === targetDate;
  });
}

export async function getTasksBySubject(subject: string): Promise<Task[]> {
  return db.tasks.where('subject').equals(subject).toArray();
}

export async function toggleTaskComplete(id: number): Promise<void> {
  const task = await db.tasks.get(id);
  if (!task) return;

  const nowISO = dayjs().toISOString();
  const todayStr = dayjs().format('YYYY-MM-DD');
  const completed = !task.completed;

  await db.tasks.update(id, {
    completed,
    updatedAt: nowISO,
  });

  // Update daily streak counts
  const todayTasks = await getTasksByDate(todayStr);
  const completedCount = todayTasks.filter((t) =>
    t.id === id ? completed : t.completed
  ).length;

  await updateDailyStreak(todayStr, completedCount, 0);
}

export async function reorderTasks(taskIds: number[]): Promise<void> {
  await db.transaction('rw', db.tasks, async () => {
    for (let i = 0; i < taskIds.length; i++) {
      await db.tasks.update(taskIds[i], { order: i });
    }
  });
}

// ── Study Session Operations ─────────────────────────────────

export async function addStudySession(
  session: Omit<StudySession, 'id'>
): Promise<number> {
  return db.studySessions.add(session as StudySession);
}

export async function getSessionsByDateRange(
  start: string,
  end: string
): Promise<StudySession[]> {
  const startISO = dayjs(start).startOf('day').toISOString();
  const endISO = dayjs(end).endOf('day').toISOString();

  return db.studySessions
    .where('startTime')
    .between(startISO, endISO, true, true)
    .toArray();
}

export async function getTodaySessions(): Promise<StudySession[]> {
  const todayStr = dayjs().format('YYYY-MM-DD');
  return getSessionsByDateRange(todayStr, todayStr);
}

// ── Streak Operations ────────────────────────────────────────

export async function updateDailyStreak(
  date: string,
  tasksCompleted: number,
  minutesStudied: number
): Promise<void> {
  const dateStr = dayjs(date).format('YYYY-MM-DD');
  const existing = await db.dailyStreaks.where('date').equals(dateStr).first();

  if (existing) {
    await db.dailyStreaks.update(existing.id!, {
      tasksCompleted,
      minutesStudied: existing.minutesStudied + minutesStudied,
    });
  } else {
    await db.dailyStreaks.add({
      date: dateStr,
      tasksCompleted,
      minutesStudied,
    } as DailyStreak);
  }
}

export async function getCurrentStreak(): Promise<number> {
  const streaks = await db.dailyStreaks.orderBy('date').reverse().toArray();
  if (streaks.length === 0) return 0;

  let streak = 0;
  let checkDate = dayjs().startOf('day');

  // If today has no entry yet, start checking from yesterday
  const todayStr = checkDate.format('YYYY-MM-DD');
  const todayEntry = streaks.find((s) => s.date === todayStr);
  if (!todayEntry || todayEntry.tasksCompleted === 0) {
    checkDate = checkDate.subtract(1, 'day');
  }

  for (let i = 0; i < 366; i++) {
    const dateStr = checkDate.subtract(i, 'day').format('YYYY-MM-DD');
    const entry = streaks.find((s) => s.date === dateStr);

    if (entry && entry.tasksCompleted > 0) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export async function getLongestStreak(): Promise<number> {
  const streaks = await db.dailyStreaks.orderBy('date').toArray();
  if (streaks.length === 0) return 0;

  let longest = 0;
  let current = 0;
  let prevDate: dayjs.Dayjs | null = null;

  for (const entry of streaks) {
    if (entry.tasksCompleted === 0) {
      current = 0;
      prevDate = null;
      continue;
    }

    const entryDate = dayjs(entry.date);

    if (prevDate && entryDate.diff(prevDate, 'day') === 1) {
      current++;
    } else {
      current = 1;
    }

    longest = Math.max(longest, current);
    prevDate = entryDate;
  }

  return longest;
}

// ── Data Export / Import ─────────────────────────────────────

export async function exportAllData(): Promise<ExportData> {
  const tasks = await db.tasks.toArray();
  const sessions = await db.studySessions.toArray();
  const streaks = await db.dailyStreaks.toArray();

  let settings: AppSettings;
  try {
    const raw = localStorage.getItem('study-settings');
    settings = raw ? (JSON.parse(raw) as { state: { settings: AppSettings } }).state.settings : getDefaultSettings();
  } catch {
    settings = getDefaultSettings();
  }

  return {
    version: 1,
    exportedAt: dayjs().toISOString(),
    tasks,
    sessions,
    streaks,
    settings,
  };
}

export async function importAllData(data: ExportData): Promise<void> {
  await db.transaction('rw', db.tasks, db.studySessions, db.dailyStreaks, async () => {
    await db.tasks.clear();
    await db.studySessions.clear();
    await db.dailyStreaks.clear();

    if (data.tasks.length > 0) await db.tasks.bulkAdd(data.tasks);
    if (data.sessions.length > 0) await db.studySessions.bulkAdd(data.sessions);
    if (data.streaks.length > 0) await db.dailyStreaks.bulkAdd(data.streaks);
  });

  if (data.settings) {
    localStorage.setItem(
      'study-settings',
      JSON.stringify({ state: { settings: data.settings }, version: 0 })
    );
  }
}

// ── Subject Helpers ──────────────────────────────────────────

export async function getAllSubjects(): Promise<string[]> {
  const tasks = await db.tasks.toArray();
  const subjects = new Set(tasks.map((t) => t.subject));
  return Array.from(subjects).sort();
}

// ── Internal Helpers ─────────────────────────────────────────

function getDefaultSettings(): AppSettings {
  return {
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
      'Mathematics', 'Physics', 'Chemistry', 'Biology',
      'English', 'History', 'Computer Science',
    ],
  };
}

// ── Custom Sounds Operations ──────────────────────────────────

export async function saveCustomSound(
  name: string,
  dataUrl: string,
  fileName: string
): Promise<void> {
  await db.customSounds.put({ name, dataUrl, fileName });
}

export async function getCustomSound(name: string) {
  return db.customSounds.get(name);
}

export async function deleteCustomSound(name: string): Promise<void> {
  await db.customSounds.delete(name);
}
