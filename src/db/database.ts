// ============================================================
// Dexie.js Database — IndexedDB Setup
// ============================================================

import Dexie, { type Table } from 'dexie';
import type { Task, StudySession, DailyStreak } from '../types';

export class StudyDB extends Dexie {
  tasks!: Table<Task, number>;
  studySessions!: Table<StudySession, number>;
  dailyStreaks!: Table<DailyStreak, number>;

  constructor() {
    super('StudyTodoDB');

    this.version(1).stores({
      tasks: '++id, title, subject, priority, completed, dueDate, repeatType, createdAt, order',
      studySessions: '++id, taskId, startTime, endTime, duration',
      dailyStreaks: '++id, &date, tasksCompleted, minutesStudied',
    });
  }
}

export const db = new StudyDB();
