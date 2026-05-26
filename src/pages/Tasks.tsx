// ============================================================
// Tasks — Tasks List and Management Page
// ============================================================

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';

import { useTaskStore } from '../store/taskStore';
import { useAnalyticsStore } from '../store/analyticsStore';
import TaskFilters from '../components/Task/TaskFilters';
import TaskList from '../components/Task/TaskList';
import TaskForm from '../components/Task/TaskForm';
import { playCompletionSound } from '../services/soundService';
import { triggerConfetti } from '../components/UI/ConfettiEffect';
import type { Task, TaskFormData } from '../types';

export default function Tasks() {
  const {
    loadTasks,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    reorderTasks,
    getFilteredTasks,
    tasks,
  } = useTaskStore();

  const { loadAnalytics } = useAnalyticsStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const activeTasksCount = tasks.filter((t) => !t.completed).length;
  const filteredTasks = getFilteredTasks();

  const handleToggle = async (id: number) => {
    const task = tasks.find((t) => t.id === id);
    const wasCompleted = task?.completed;

    try {
      await toggleComplete(id);
      if (!wasCompleted) {
        playCompletionSound();
        triggerConfetti();
        toast.success('Task completed! Outstanding! 🎉');
      } else {
        toast.success('Task active.');
      }
      loadAnalytics();
    } catch {
      toast.error('Failed to update task.');
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteTask(id);
      toast.success('Task deleted successfully.');
      loadAnalytics();
    } catch {
      toast.error('Failed to delete task.');
    }
  };

  const handleReorder = async (activeId: number, overId: number) => {
    try {
      await reorderTasks(activeId, overId);
    } catch {
      toast.error('Failed to save task order.');
    }
  };

  const handleSave = async (data: TaskFormData) => {
    try {
      if (editingTask && editingTask.id !== undefined) {
        await updateTask(editingTask.id, data);
        toast.success('Task updated successfully.');
      } else {
        await addTask(data);
        toast.success('Task created successfully.');
      }
      setIsFormOpen(false);
      setEditingTask(undefined);
      loadAnalytics();
    } catch {
      toast.error('Failed to save task.');
    }
  };

  return (
    <div className="page-container flex flex-col gap-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Study Tasks
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            {activeTasksCount} active task{activeTasksCount !== 1 ? 's' : ''} remaining
          </p>
        </div>

        {/* Quick Add Button in Header */}
        <motion.button
          id="btn-add-task-header"
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setEditingTask(undefined);
            setIsFormOpen(true);
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold shadow-md shadow-indigo-500/25 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Task
        </motion.button>
      </div>

      {/* Filter and Search Bar */}
      <TaskFilters />

      {/* Tasks List */}
      <div className="flex-1">
        <TaskList
          tasks={filteredTasks}
          onToggle={handleToggle}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onReorder={handleReorder}
        />
      </div>

      {/* Floating Action Button */}
      <motion.button
        id="fab-tasks-add"
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          setEditingTask(undefined);
          setIsFormOpen(true);
        }}
        className="fixed bottom-20 right-4 z-30 p-4 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40"
        aria-label="Add new task"
      >
        <Plus className="w-6 h-6" />
      </motion.button>

      {/* Slide-up Task Form Overlay */}
      <AnimatePresence>
        {isFormOpen && (
          <TaskForm
            task={editingTask}
            onClose={() => {
              setIsFormOpen(false);
              setEditingTask(undefined);
            }}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
