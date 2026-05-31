// ============================================================
// Dexie.js Database — IndexedDB Setup
// ============================================================

import Dexie, { type Table } from 'dexie';
import type { Task, StudySession, DailyStreak } from '../types';

export interface CustomSound {
  name: string;      // 'notification' | 'completion' | 'timerEnd'
  dataUrl: string;   // Base64 Audio URL
  fileName: string;  // Original uploaded file name
}

export class StudyDB extends Dexie {
  tasks!: Table<Task, number>;
  studySessions!: Table<StudySession, number>;
  dailyStreaks!: Table<DailyStreak, number>;
  customSounds!: Table<CustomSound, string>;

  constructor() {
    super('StudyTodoDB');

    // Upgrade database schema to version 2 to include customSounds table
    this.version(2).stores({
      tasks: '++id, title, subject, priority, completed, dueDate, repeatType, createdAt, order',
      studySessions: '++id, taskId, startTime, endTime, duration',
      dailyStreaks: '++id, &date, tasksCompleted, minutesStudied',
      customSounds: 'name',
    });
  }
}

export const db = new StudyDB();
