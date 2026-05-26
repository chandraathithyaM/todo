// ============================================================
// Study To-Do List PWA — Type Definitions
// ============================================================

export type Priority = 'high' | 'medium' | 'low';
export type RepeatType = 'none' | 'daily' | 'weekly' | 'custom';
export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';
export type SortBy = 'dueDate' | 'priority' | 'title' | 'createdAt';
export type FilterStatus = 'all' | 'active' | 'completed' | 'overdue';
export type ThemeMode = 'light' | 'dark';

export interface Task {
  id?: number;
  title: string;
  description: string;
  subject: string;
  priority: Priority;
  completed: boolean;
  dueDate: string | null;
  reminderTime: string | null;
  repeatType: RepeatType;
  repeatDays: number[];
  estimatedMinutes: number;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface StudySession {
  id?: number;
  taskId: number;
  startTime: string;
  endTime: string;
  duration: number; // in minutes
}

export interface DailyStreak {
  id?: number;
  date: string; // YYYY-MM-DD
  tasksCompleted: number;
  minutesStudied: number;
}

export interface ReminderOffset {
  label: string;
  minutes: number;
  enabled: boolean;
}

export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  autoStartBreak: boolean;
  autoStartFocus: boolean;
}

export interface NotificationSettings {
  enabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  reminderOffsets: ReminderOffset[];
}

export interface AppSettings {
  theme: ThemeMode;
  pomodoro: PomodoroSettings;
  notifications: NotificationSettings;
  subjects: string[];
}

export interface WeeklyData {
  day: string;
  hours: number;
  tasks: number;
}

export interface SubjectData {
  subject: string;
  hours: number;
  tasks: number;
  color: string;
}

export interface AnalyticsData {
  currentStreak: number;
  longestStreak: number;
  totalHours: number;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  weeklyData: WeeklyData[];
  subjectData: SubjectData[];
  todayMinutes: number;
  todayTasks: number;
}

export interface TaskFormData {
  title: string;
  description: string;
  subject: string;
  priority: Priority;
  dueDate: string;
  dueTime: string;
  reminderTime: string;
  repeatType: RepeatType;
  repeatDays: number[];
  estimatedMinutes: number;
}

export interface ExportData {
  version: number;
  exportedAt: string;
  tasks: Task[];
  sessions: StudySession[];
  streaks: DailyStreak[];
  settings: AppSettings;
}
