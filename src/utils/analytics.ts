// ============================================================
// Analytics Utility — Computations and Stats Helpers
// ============================================================

import { db } from '../db/database';
import dayjs from 'dayjs';
import type { Task, StudySession, WeeklyData, SubjectData, AnalyticsData } from '../types';

export async function recordStudySession(taskId: number, durationMinutes: number) {
  const now = dayjs();
  await db.studySessions.add({
    taskId,
    startTime: now.subtract(durationMinutes, 'minute').toISOString(),
    endTime: now.toISOString(),
    duration: durationMinutes,
  });

  // Update daily streak
  const todayStr = now.format('YYYY-MM-DD');
  const existing = await db.dailyStreaks.where('date').equals(todayStr).first();
  if (existing) {
    await db.dailyStreaks.update(existing.id!, {
      minutesStudied: existing.minutesStudied + durationMinutes,
    });
  } else {
    await db.dailyStreaks.add({
      date: todayStr,
      tasksCompleted: 0,
      minutesStudied: durationMinutes,
    });
  }
}

export async function recordTaskCompletion() {
  const todayStr = dayjs().format('YYYY-MM-DD');
  const existing = await db.dailyStreaks.where('date').equals(todayStr).first();
  if (existing) {
    await db.dailyStreaks.update(existing.id!, {
      tasksCompleted: existing.tasksCompleted + 1,
    });
  } else {
    await db.dailyStreaks.add({
      date: todayStr,
      tasksCompleted: 1,
      minutesStudied: 0,
    });
  }
}

const subjectColors = [
  '#6366f1', '#ec4899', '#f59e0b', '#22c55e', '#3b82f6', 
  '#8b5cf6', '#ef4444', '#14b8a6', '#f97316', '#06b6d4'
];

export function computeWeeklyData(sessions: StudySession[], tasks: Task[]): WeeklyData[] {
  const data: WeeklyData[] = [];
  const today = dayjs();

  for (let i = 6; i >= 0; i--) {
    const dayMoment = today.subtract(i, 'day');
    const dayStr = dayMoment.format('YYYY-MM-DD');
    const dayLabel = dayMoment.format('ddd'); // e.g. Mon, Tue

    // Filter sessions on this day
    const daySessions = sessions.filter(
      (s) => dayjs(s.startTime).format('YYYY-MM-DD') === dayStr
    );
    const hours = daySessions.reduce((sum, s) => sum + s.duration, 0) / 60;

    // Filter completed tasks on this day (using updatedAt as a proxy for completion time)
    const dayTasks = tasks.filter(
      (t) => t.completed && dayjs(t.updatedAt).format('YYYY-MM-DD') === dayStr
    );

    data.push({
      day: dayLabel,
      hours: Math.round(hours * 10) / 10,
      tasks: dayTasks.length,
    });
  }

  return data;
}

export function computeSubjectData(sessions: StudySession[], tasks: Task[]): SubjectData[] {
  const subjectMap: Record<string, { minutes: number; tasks: number }> = {};

  // Initialize from tasks
  tasks.forEach((t) => {
    const sub = t.subject || 'General';
    if (!subjectMap[sub]) {
      subjectMap[sub] = { minutes: 0, tasks: 0 };
    }
    if (t.completed) {
      subjectMap[sub].tasks += 1;
    }
  });

  // Accumulate focus minutes
  sessions.forEach((s) => {
    const matchedTask = tasks.find((t) => t.id === s.taskId);
    const sub = matchedTask?.subject || 'General';
    if (!subjectMap[sub]) {
      subjectMap[sub] = { minutes: 0, tasks: 0 };
    }
    subjectMap[sub].minutes += s.duration;
  });

  // Map to SubjectData array
  return Object.keys(subjectMap)
    .map((sub, index) => ({
      subject: sub,
      hours: Math.round((subjectMap[sub].minutes / 60) * 10) / 10,
      tasks: subjectMap[sub].tasks,
      color: subjectColors[index % subjectColors.length],
    }))
    .filter((d) => d.hours > 0 || d.tasks > 0);
}

export function computeAnalytics(
  tasks: Task[],
  sessions: StudySession[],
  streak: number,
  longestStreak: number
): AnalyticsData {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Total study hours
  const totalMinutes = sessions.reduce((sum, s) => sum + s.duration, 0);
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10;

  // Today study minutes
  const todayStr = dayjs().format('YYYY-MM-DD');
  const todaySessions = sessions.filter(
    (s) => dayjs(s.startTime).format('YYYY-MM-DD') === todayStr
  );
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.duration, 0);

  // Today tasks completed
  const todayTasks = tasks.filter(
    (t) => t.completed && dayjs(t.updatedAt).format('YYYY-MM-DD') === todayStr
  ).length;

  // Filter sessions for the past 7 days specifically for the weekly chart
  const weeklySessions = sessions.filter((s) =>
    dayjs(s.startTime).isAfter(dayjs().subtract(7, 'day'))
  );

  const weeklyData = computeWeeklyData(weeklySessions, tasks);
  const subjectData = computeSubjectData(sessions, tasks);

  return {
    currentStreak: streak,
    longestStreak,
    totalHours,
    totalTasks,
    completedTasks,
    completionRate,
    weeklyData,
    subjectData,
    todayMinutes,
    todayTasks,
  };
}
