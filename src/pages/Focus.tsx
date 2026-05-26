// ============================================================
// Focus — Pomodoro Focus Session Page
// ============================================================

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Timer, Sparkles, Trophy, BookOpen } from 'lucide-react';
import dayjs from 'dayjs';

import { useTaskStore } from '../store/taskStore';
import { useTimerStore } from '../store/timerStore';
import { useAnalyticsStore } from '../store/analyticsStore';
import PomodoroTimer from '../components/Timer/PomodoroTimer';
import FocusMode from '../components/Timer/FocusMode';
import { getTodaySessions } from '../db/operations';
import type { StudySession } from '../types';

export default function Focus() {
  const { tasks, loadTasks } = useTaskStore();
  const { currentTaskId, setCurrentTask, isRunning } = useTimerStore();
  const { loadAnalytics } = useAnalyticsStore();

  const [isFocusModeActive, setIsFocusModeActive] = useState(false);
  const [todaySessions, setTodaySessions] = useState<StudySession[]>([]);

  // Load tasks on mount
  useEffect(() => {
    loadTasks();
    fetchTodaySessions();
  }, [loadTasks]);

  // Refetch today's sessions whenever the timer finishes running
  useEffect(() => {
    if (!isRunning) {
      fetchTodaySessions();
      loadAnalytics();
    }
  }, [isRunning, loadAnalytics]);

  const fetchTodaySessions = async () => {
    try {
      const sessions = await getTodaySessions();
      setTodaySessions(sessions.reverse()); // Show newest first
    } catch (err) {
      console.error('Failed to load today sessions:', err);
    }
  };

  const activeTasks = tasks.filter((t) => !t.completed);

  return (
    <div className="page-container flex flex-col gap-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Focus Zone
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Boost your study efficiency with Pomodoro
          </p>
        </div>

        {/* Focus Mode Overlay Toggle */}
        <motion.button
          id="btn-focus-mode"
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsFocusModeActive(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          Full Screen
        </motion.button>
      </div>

      {/* Task Selector Card */}
      <div className="glass rounded-2xl p-4 shadow-sm">
        <label
          htmlFor="focus-task-select"
          className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2"
        >
          What are you studying?
        </label>
        <select
          id="focus-task-select"
          value={currentTaskId || ''}
          onChange={(e) => {
            const val = e.target.value;
            setCurrentTask(val ? parseInt(val) : null);
          }}
          className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none"
        >
          <option value="">General / Independent Study</option>
          {activeTasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title} [{t.subject}]
            </option>
          ))}
        </select>
      </div>

      {/* Timer Section */}
      <div className="glass rounded-3xl p-6 shadow-md flex items-center justify-center">
        <PomodoroTimer />
      </div>

      {/* Today's Study Log */}
      <div className="glass rounded-2xl p-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-500 animate-bounce" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Today's Session History
            </h2>
          </div>
          <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full font-bold">
            {todaySessions.length} completed
          </span>
        </div>

        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {todaySessions.length === 0 ? (
            <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs">
              <BookOpen className="w-6 h-6 mx-auto mb-2 text-slate-300 dark:text-slate-700" />
              Complete your first focus timer to log study sessions here!
            </div>
          ) : (
            todaySessions.map((session) => {
              const matchedTask = tasks.find((t) => t.id === session.taskId);
              return (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50/40 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800/40"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 shrink-0">
                      <Timer className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {matchedTask ? matchedTask.title : 'General Study'}
                      </p>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                        {dayjs(session.startTime).format('h:mm A')} - {dayjs(session.endTime).format('h:mm A')}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-indigo-500 dark:text-indigo-400 shrink-0">
                    +{session.duration} min
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Focus Mode Fullscreen Overlay */}
      <FocusMode
        isActive={isFocusModeActive}
        onExit={() => setIsFocusModeActive(false)}
      />
    </div>
  );
}
