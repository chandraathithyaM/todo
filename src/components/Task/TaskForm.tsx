// ============================================================
// TaskForm — Add/Edit Task Modal (Beginner Friendly Accordion)
// ============================================================

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Calendar, Clock, Repeat, Bell, ChevronDown } from 'lucide-react';
import type { Task, TaskFormData, Priority, RepeatType } from '../../types';
import { useSettingsStore } from '../../store/settingsStore';
import { getDatePart, getTimePart } from '../../utils/dateHelpers';

interface TaskFormProps {
  task?: Task;
  onClose: () => void;
  onSave: (data: TaskFormData) => void;
}

const priorityOptions: { value: Priority; label: string; color: string; activeBg: string }[] = [
  { value: 'high', label: 'High', color: 'text-red-500', activeBg: 'bg-red-500 text-white' },
  { value: 'medium', label: 'Medium', color: 'text-amber-500', activeBg: 'bg-amber-500 text-white' },
  { value: 'low', label: 'Low', color: 'text-green-500', activeBg: 'bg-green-500 text-white' },
];

const repeatOptions: { value: RepeatType; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'custom', label: 'Custom' },
];

export default function TaskForm({ task, onClose, onSave }: TaskFormProps) {
  const subjects = useSettingsStore((s) => s.settings.subjects);

  const [formData, setFormData] = useState<TaskFormData>({
    title: task?.title ?? '',
    description: task?.description ?? '',
    subject: task?.subject ?? '',
    priority: task?.priority ?? 'medium',
    dueDate: task?.dueDate ? getDatePart(task.dueDate) : '',
    dueTime: task?.dueDate ? getTimePart(task.dueDate) : '',
    reminderTime: task?.reminderTime ?? '',
    repeatType: task?.repeatType ?? 'none',
    repeatDays: task?.repeatDays ?? [],
    estimatedMinutes: task?.estimatedMinutes ?? 25,
  });

  const [customSubject, setCustomSubject] = useState('');
  
  // Accordion for beginner friendliness: show advanced options only if editing a task that already has them populated
  const [showAdvanced, setShowAdvanced] = useState(() => {
    return !!task?.description || 
           !!task?.reminderTime || 
           (task?.repeatType !== undefined && task.repeatType !== 'none') || 
           (task?.estimatedMinutes !== undefined && task.estimatedMinutes !== 25) ||
           (task?.dueDate !== undefined && !!getTimePart(task.dueDate));
  });

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    onSave(formData);
  };

  const updateField = <K extends keyof TaskFormData>(key: K, value: TaskFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="w-full sm:max-w-2xl md:max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-700/50"
      >
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between px-6 pt-6 pb-4 sm:px-10 sm:pt-8 bg-white dark:bg-slate-800 z-10 border-b border-slate-100 dark:border-slate-700/50">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {task ? 'Edit Study Task' : 'New Study Task'}
          </h2>
          <button
            id="task-form-close"
            onClick={onClose}
            className="p-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-slate-400 dark:text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6 sm:px-10 sm:pb-10 space-y-6 sm:space-y-8">
          {/* ── 1. ESSENTIAL BEGINNER FIELDS ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
            
            {/* Title */}
            <div className="sm:col-span-2 space-y-2">
              <label htmlFor="task-title" className="block text-xs sm:text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Task Title *
              </label>
              <input
                id="task-title"
                type="text"
                value={formData.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="What do you need to study? (e.g. Solve Algebra Sheet)"
                className="w-full px-5 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 text-base shadow-sm focus:ring-2 focus:ring-indigo-500/20"
                autoFocus
                required
              />
            </div>

            {/* Subject selection */}
            <div className="space-y-2">
              <label htmlFor="task-subject" className="block text-xs sm:text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Subject / Category
              </label>
              <div className="flex gap-2">
                <select
                  id="task-subject"
                  value={formData.subject}
                  onChange={(e) => updateField('subject', e.target.value)}
                  className="flex-1 px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white text-base shadow-sm"
                >
                  <option value="">Select subject</option>
                  {subjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  id="task-custom-subject"
                  type="text"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  placeholder="Custom..."
                  className="w-28 px-3 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white text-base shadow-sm"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (customSubject.trim()) {
                        updateField('subject', customSubject.trim());
                        setCustomSubject('');
                      }
                    }
                  }}
                />
              </div>
            </div>

            {/* Due Date */}
            <div className="space-y-2">
              <label htmlFor="task-due-date" className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                value={formData.dueDate}
                onChange={(e) => updateField('dueDate', e.target.value)}
                className="w-full px-5 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white text-base shadow-sm"
              />
            </div>

            {/* Priority */}
            <div className="sm:col-span-2 space-y-2.5">
              <label className="block text-xs sm:text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Priority Level
              </label>
              <div className="flex gap-3">
                {priorityOptions.map((opt) => (
                  <button
                    key={opt.value}
                    id={`task-priority-${opt.value}`}
                    type="button"
                    onClick={() => updateField('priority', opt.value)}
                    className={`flex-1 py-3.5 rounded-xl text-base font-semibold transition-all duration-200 shadow-sm ${
                      formData.priority === opt.value
                        ? opt.activeBg
                        : `bg-slate-100 dark:bg-slate-700/50 ${opt.color} hover:bg-slate-200 dark:hover:bg-slate-600/50`
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* ── 2. EXPANDABLE ADVANCED OPTIONS ── */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-700/50">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center justify-between w-full py-3.5 px-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 text-xs sm:text-sm font-bold text-indigo-500 dark:text-indigo-400 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 transition-all focus:outline-none"
            >
              <span>{showAdvanced ? 'Hide Additional Details' : 'Show Additional Details (Description, Repeat, Time, Reminders...)'}</span>
              <ChevronDown className={`w-4.5 h-4.5 transition-transform duration-200 ${showAdvanced ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence initial={false}>
              {showAdvanced && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 pt-6">
                    
                    {/* Notes / Description */}
                    <div className="sm:col-span-2 space-y-2">
                      <label htmlFor="task-description" className="block text-xs sm:text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Notes / Description
                      </label>
                      <textarea
                        id="task-description"
                        value={formData.description}
                        onChange={(e) => updateField('description', e.target.value)}
                        placeholder="Add homework pages, exam details, or specific study references..."
                        rows={4}
                        className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 text-base resize-none shadow-sm"
                      />
                    </div>

                    {/* Due Time */}
                    <div className="space-y-2">
                      <label htmlFor="task-due-time" className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5 text-indigo-500" />
                        Due Time
                      </label>
                      <input
                        id="task-due-time"
                        type="time"
                        value={formData.dueTime}
                        onChange={(e) => updateField('dueTime', e.target.value)}
                        className="w-full px-5 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white text-base shadow-sm"
                      />
                    </div>

                    {/* Estimated Duration */}
                    <div className="space-y-2">
                      <label htmlFor="task-duration" className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5 text-indigo-500" />
                        Estimated Duration (minutes)
                      </label>
                      <input
                        id="task-duration"
                        type="number"
                        min={1}
                        max={480}
                        value={formData.estimatedMinutes}
                        onChange={(e) => updateField('estimatedMinutes', parseInt(e.target.value) || 0)}
                        className="w-full px-5 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white text-base shadow-sm"
                      />
                    </div>

                    {/* Repeat Schedule */}
                    <div className="space-y-2">
                      <label htmlFor="task-repeat" className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        <Repeat className="w-3.5 h-3.5 text-indigo-500" />
                        Repeat Schedule
                      </label>
                      <select
                        id="task-repeat"
                        value={formData.repeatType}
                        onChange={(e) => updateField('repeatType', e.target.value as RepeatType)}
                        className="w-full px-5 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white text-base shadow-sm"
                      >
                        {repeatOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Set Reminder toggle */}
                    <div className="flex items-center justify-between p-4 sm:p-5 rounded-xl border border-dashed border-slate-200 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/10 sm:col-span-2 shadow-sm">
                      <label htmlFor="task-reminder" className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider cursor-pointer">
                        <Bell className="w-4 h-4 text-indigo-500" />
                        Enable Reminders
                      </label>
                      <button
                        id="task-reminder"
                        type="button"
                        onClick={() =>
                          updateField(
                            'reminderTime',
                            formData.reminderTime ? '' : formData.dueDate || new Date().toISOString()
                          )
                        }
                        className={`relative w-12 h-7 rounded-full transition-colors duration-200 ${
                          formData.reminderTime
                            ? 'bg-indigo-500'
                            : 'bg-slate-300 dark:bg-slate-600'
                        }`}
                      >
                        <motion.div
                          animate={{ x: formData.reminderTime ? 24 : 3 }}
                          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                          className="absolute top-1 w-5 h-5 rounded-full bg-white shadow"
                        />
                      </button>
                    </div>

                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-700/50">
            <button
              id="task-form-cancel"
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 sm:py-4 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-base hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors shadow-sm"
            >
              Cancel
            </button>
            <button
              id="task-form-save"
              type="submit"
              className="flex-1 flex items-center justify-center gap-2 py-3.5 sm:py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-base hover:from-indigo-600 hover:to-purple-700 transition-all shadow-md shadow-indigo-500/25"
            >
              <Save className="w-5 h-5" />
              {task ? 'Update Task' : 'Add Task'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
