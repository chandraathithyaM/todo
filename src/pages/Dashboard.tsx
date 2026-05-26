// ============================================================
// Dashboard — App Home/Dashboard Page
// ============================================================

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  Clock,
  CheckCircle2,
  Plus,
  ArrowRight,
  AlertTriangle,
  Play,
  Calendar,
} from 'lucide-react';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';

import { useTaskStore } from '../store/taskStore';
import { useAnalyticsStore } from '../store/analyticsStore';
import { useTimerStore } from '../store/timerStore';
import MotivationalQuote from '../components/UI/MotivationalQuote';
import ThemeToggle from '../components/UI/ThemeToggle';
import TaskForm from '../components/Task/TaskForm';
import { playCompletionSound } from '../services/soundService';
import { triggerConfetti } from '../components/UI/ConfettiEffect';
import type { TaskFormData } from '../types';

export default function Dashboard() {
  const {
    tasks,
    loadTasks,
    toggleComplete,
    addTask,
  } = useTaskStore();

  const {
    analytics,
    loadAnalytics,
  } = useAnalyticsStore();

  const { setMode, setCurrentTask } = useTimerStore();

  const [greeting, setGreeting] = useState('');
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);

  useEffect(() => {
    loadTasks();
    loadAnalytics();

    const hr = dayjs().hour();
    if (hr < 5) setGreeting('Good night');
    else if (hr < 12) setGreeting('Good morning');
    else if (hr < 17) setGreeting('Good afternoon');
    else if (hr < 22) setGreeting('Good evening');
    else setGreeting('Good night');
  }, [loadTasks, loadAnalytics]);

  const handleToggleComplete = async (id: number) => {
    const task = tasks.find((t) => t.id === id);
    const wasCompleted = task?.completed;

    try {
      await toggleComplete(id);
      
      if (!wasCompleted) {
        // Just completed the task
        playCompletionSound();
        triggerConfetti();
        toast.success('Task completed! Great job! 🎉');
      } else {
        toast.success('Task marked as active.');
      }
      
      // Reload stats/analytics
      loadAnalytics();
    } catch {
      toast.error('Failed to update task.');
    }
  };

  const handleAddTask = async (data: TaskFormData) => {
    try {
      await addTask(data);
      setIsTaskFormOpen(false);
      toast.success('Task added successfully!');
      loadAnalytics();
    } catch {
      toast.error('Failed to add task.');
    }
  };

  // Get compact list of today's tasks
  const todayTasks = tasks.filter((t) => {
    if (!t.dueDate) return false;
    return dayjs(t.dueDate).isSame(dayjs(), 'day');
  });

  const incompleteTodayTasks = todayTasks.filter((t) => !t.completed).slice(0, 5);
  const completedTodayTasks = todayTasks.filter((t) => t.completed).slice(0, 5);

  // Overdue incomplete tasks
  const overdueTasks = tasks.filter(
    (t) => !t.completed && t.dueDate && dayjs(t.dueDate).isBefore(dayjs(), 'minute')
  );

  return (
    <div className="page-container flex flex-col gap-6 pb-24">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {dayjs().format('dddd, MMMM D')}
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {greeting}, Scholar!
          </h1>
        </div>
        <ThemeToggle />
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-3 gap-3">
        {/* Streak */}
        <motion.div
          whileHover={{ y: -2 }}
          className="glass rounded-2xl p-3 flex flex-col items-center justify-center text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-8 h-8 bg-red-500/10 rounded-bl-full flex items-center justify-center pointer-events-none" />
          <Flame className="w-5 h-5 text-red-500 mb-1 animate-pulse" />
          <span className="text-xl font-black text-slate-900 dark:text-white">
            {analytics.currentStreak}
          </span>
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
            Day Streak
          </span>
        </motion.div>

        {/* Study Hours */}
        <motion.div
          whileHover={{ y: -2 }}
          className="glass rounded-2xl p-3 flex flex-col items-center justify-center text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-8 h-8 bg-indigo-500/10 rounded-bl-full flex items-center justify-center pointer-events-none" />
          <Clock className="w-5 h-5 text-indigo-500 dark:text-indigo-400 mb-1" />
          <span className="text-xl font-black text-slate-900 dark:text-white">
            {(analytics.todayMinutes / 60).toFixed(1)}h
          </span>
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
            Focus Today
          </span>
        </motion.div>

        {/* Completed Tasks */}
        <motion.div
          whileHover={{ y: -2 }}
          className="glass rounded-2xl p-3 flex flex-col items-center justify-center text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-8 h-8 bg-green-500/10 rounded-bl-full flex items-center justify-center pointer-events-none" />
          <CheckCircle2 className="w-5 h-5 text-green-500 mb-1" />
          <span className="text-xl font-black text-slate-900 dark:text-white">
            {analytics.todayTasks}
          </span>
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
            Done Today
          </span>
        </motion.div>
      </div>

      {/* Motivational Quote */}
      <MotivationalQuote />

      {/* Overdue Alert Section */}
      {overdueTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-2xl p-4 flex gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-red-800 dark:text-red-400">
              You have {overdueTasks.length} overdue task{overdueTasks.length > 1 ? 's' : ''}!
            </h3>
            <p className="text-xs text-red-600 dark:text-red-500/80 mt-0.5">
              Let's complete them or reschedule to stay on track.
            </p>
            <Link
              to="/tasks"
              className="inline-flex items-center gap-1 text-xs font-bold text-red-700 dark:text-red-400 mt-2 hover:underline"
            >
              Resolve now <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </motion.div>
      )}

      {/* Today's Tasks Summary */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Today's Focus Tasks
          </h2>
          <Link
            to="/tasks"
            className="flex items-center gap-1 text-xs font-bold text-indigo-500 dark:text-indigo-400 hover:underline"
          >
            See all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="flex flex-col gap-2">
          {todayTasks.length === 0 ? (
            <div className="glass rounded-2xl p-6 text-center text-slate-400 dark:text-slate-500 text-sm">
              <Calendar className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
              No study tasks scheduled for today.
              <button
                onClick={() => setIsTaskFormOpen(true)}
                className="block mx-auto mt-2 text-xs font-bold text-indigo-500 dark:text-indigo-400 hover:underline"
              >
                Add one now
              </button>
            </div>
          ) : (
            <>
              {/* Incomplete */}
              <AnimatePresence>
                {incompleteTodayTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="glass rounded-xl p-3.5 flex items-center justify-between border-l-4 border-l-indigo-500"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() => handleToggleComplete(task.id!)}
                        className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-600 hover:border-indigo-500 flex items-center justify-center shrink-0 transition-colors"
                        aria-label="Complete task"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {task.title}
                        </p>
                        <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                          {task.subject} • {task.estimatedMinutes} min
                        </span>
                      </div>
                    </div>

                    <Link
                      to="/focus"
                      onClick={() => {
                        setMode('focus');
                        setCurrentTask(task.id!);
                      }}
                      className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 transition-colors shrink-0"
                      aria-label="Start study session for this task"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Completed today */}
              <AnimatePresence>
                {completedTodayTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    className="glass rounded-xl p-3.5 flex items-center justify-between border-l-4 border-l-green-500 opacity-60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() => handleToggleComplete(task.id!)}
                        className="w-5 h-5 rounded-full bg-green-500 border border-green-500 flex items-center justify-center shrink-0 text-white"
                        aria-label="Mark task active"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={3} />
                      </button>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold line-through text-slate-400 dark:text-slate-500 truncate">
                          {task.title}
                        </p>
                        <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                          {task.subject} • Completed
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>

      {/* Floating Action Button */}
      <motion.button
        id="fab-add-task"
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsTaskFormOpen(true)}
        className="fixed bottom-20 right-4 z-30 p-4 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40"
        aria-label="Create new task"
      >
        <Plus className="w-6 h-6" />
      </motion.button>

      {/* Task Form Modal */}
      <AnimatePresence>
        {isTaskFormOpen && (
          <TaskForm
            onClose={() => setIsTaskFormOpen(false)}
            onSave={handleAddTask}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
