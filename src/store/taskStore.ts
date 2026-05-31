// ============================================================
// Task Store (Zustand)
// ============================================================

import { create } from 'zustand';
import dayjs from 'dayjs';
import type {
  Task,
  TaskFormData,
  FilterStatus,
  SortBy,
} from '../types';
import * as ops from '../db/operations';
import { toISOString } from '../utils/dateHelpers';

interface TaskStore {
  tasks: Task[];
  searchQuery: string;
  filterSubject: string;
  filterStatus: FilterStatus;
  sortBy: SortBy;
  isLoading: boolean;
  // Actions
  loadTasks: () => Promise<void>;
  addTask: (data: TaskFormData) => Promise<void>;
  updateTask: (id: number, data: Partial<TaskFormData>) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
  toggleComplete: (id: number) => Promise<void>;
  reorderTasks: (activeId: number, overId: number) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setFilterSubject: (subject: string) => void;
  setFilterStatus: (status: FilterStatus) => void;
  setSortBy: (sortBy: SortBy) => void;
  // Derived
  getFilteredTasks: () => Task[];
  getTodaysTasks: () => Task[];
  getOverdueTasks: () => Task[];
}

function formDataToTaskInput(data: TaskFormData): Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'order'> {
  const dueDate = toISOString(data.dueDate, data.dueTime);
  
  let reminderTime: string | null = null;
  if (data.reminderTime) {
    if (dueDate) {
      reminderTime = dueDate;
    } else {
      const parsed = dayjs(data.reminderTime);
      reminderTime = parsed.isValid() ? parsed.toISOString() : dayjs().toISOString();
    }
  }

  return {
    title: data.title,
    description: data.description,
    subject: data.subject,
    priority: data.priority,
    completed: false,
    dueDate,
    reminderTime,
    repeatType: data.repeatType,
    repeatDays: data.repeatDays,
    estimatedMinutes: data.estimatedMinutes,
  };
}

function formDataToUpdates(data: Partial<TaskFormData>): Partial<Task> {
  const updates: Partial<Task> = {};

  if (data.title !== undefined) updates.title = data.title;
  if (data.description !== undefined) updates.description = data.description;
  if (data.subject !== undefined) updates.subject = data.subject;
  if (data.priority !== undefined) updates.priority = data.priority;
  if (data.repeatType !== undefined) updates.repeatType = data.repeatType;
  if (data.repeatDays !== undefined) updates.repeatDays = data.repeatDays;
  if (data.estimatedMinutes !== undefined) updates.estimatedMinutes = data.estimatedMinutes;

  let dueDateVal: string | null = null;
  if (data.dueDate !== undefined) {
    dueDateVal = toISOString(data.dueDate, data.dueTime);
    updates.dueDate = dueDateVal;
  }

  if (data.reminderTime !== undefined) {
    if (data.reminderTime) {
      if (dueDateVal) {
        updates.reminderTime = dueDateVal;
      } else if (data.dueDate) {
        updates.reminderTime = toISOString(data.dueDate, data.dueTime);
      } else {
        const parsed = dayjs(data.reminderTime);
        updates.reminderTime = parsed.isValid() ? parsed.toISOString() : dayjs().toISOString();
      }
    } else {
      updates.reminderTime = null;
    }
  }

  return updates;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  searchQuery: '',
  filterSubject: '',
  filterStatus: 'all',
  sortBy: 'dueDate',
  isLoading: false,

  loadTasks: async () => {
    set({ isLoading: true });
    try {
      const tasks = await ops.getAllTasks();
      set({ tasks });
    } finally {
      set({ isLoading: false });
    }
  },

  addTask: async (data: TaskFormData) => {
    const taskInput = formDataToTaskInput(data);
    await ops.addTask(taskInput);
    await get().loadTasks();
  },

  updateTask: async (id: number, data: Partial<TaskFormData>) => {
    const updates = formDataToUpdates(data);
    await ops.updateTask(id, updates);
    await get().loadTasks();
  },

  deleteTask: async (id: number) => {
    await ops.deleteTask(id);
    await get().loadTasks();
  },

  toggleComplete: async (id: number) => {
    await ops.toggleTaskComplete(id);
    await get().loadTasks();
  },

  reorderTasks: async (activeId: number, overId: number) => {
    const { tasks } = get();
    const oldIndex = tasks.findIndex((t) => t.id === activeId);
    const newIndex = tasks.findIndex((t) => t.id === overId);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = [...tasks];
    const [moved] = reordered.splice(oldIndex, 1);
    reordered.splice(newIndex, 0, moved);

    // Optimistic update
    set({ tasks: reordered });

    const ids = reordered.map((t) => t.id!);
    await ops.reorderTasks(ids);
  },

  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setFilterSubject: (subject: string) => set({ filterSubject: subject }),
  setFilterStatus: (status: FilterStatus) => set({ filterStatus: status }),
  setSortBy: (sortBy: SortBy) => set({ sortBy }),

  getFilteredTasks: (): Task[] => {
    const { tasks, searchQuery, filterSubject, filterStatus, sortBy } = get();
    let filtered = [...tasks];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q)
      );
    }

    // Subject filter
    if (filterSubject) {
      filtered = filtered.filter((t) => t.subject === filterSubject);
    }

    // Status filter
    const now = dayjs();
    switch (filterStatus) {
      case 'active':
        filtered = filtered.filter((t) => !t.completed);
        break;
      case 'completed':
        filtered = filtered.filter((t) => t.completed);
        break;
      case 'overdue':
        filtered = filtered.filter(
          (t) => !t.completed && t.dueDate && dayjs(t.dueDate).isBefore(now, 'minute')
        );
        break;
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'dueDate': {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return dayjs(a.dueDate).valueOf() - dayjs(b.dueDate).valueOf();
        }
        case 'priority': {
          const priorityOrder = { high: 0, medium: 1, low: 2 };
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        case 'title':
          return a.title.localeCompare(b.title);
        case 'createdAt':
          return dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf();
        default:
          return 0;
      }
    });

    return filtered;
  },

  getTodaysTasks: (): Task[] => {
    const { tasks } = get();
    const todayStr = dayjs().format('YYYY-MM-DD');
    return tasks.filter((t) => {
      if (!t.dueDate) return false;
      return dayjs(t.dueDate).format('YYYY-MM-DD') === todayStr;
    });
  },

  getOverdueTasks: (): Task[] => {
    const { tasks } = get();
    const now = dayjs();
    return tasks.filter(
      (t) => !t.completed && t.dueDate && dayjs(t.dueDate).isBefore(now, 'minute')
    );
  },
}));
