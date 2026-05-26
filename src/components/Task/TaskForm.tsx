// ============================================================
// TaskForm — Add/Edit Task Modal
// ============================================================

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Save, Calendar, Clock, Repeat, Bell } from 'lucide-react';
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
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between px-5 pt-5 pb-3 bg-white dark:bg-slate-800 z-10">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {task ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            id="task-form-close"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 pb-5 space-y-5">
          {/* Title */}
          <div>
            <label htmlFor="task-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Title *
            </label>
            <input
              id="task-title"
              type="text"
              value={formData.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="What do you need to study?"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 text-sm"
              autoFocus
              required
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="task-description" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Description
            </label>
            <textarea
              id="task-description"
              value={formData.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Add notes or details..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 text-sm resize-none"
            />
          </div>

          {/* Subject */}
          <div>
            <label htmlFor="task-subject" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Subject
            </label>
            <div className="flex gap-2">
              <select
                id="task-subject"
                value={formData.subject}
                onChange={(e) => updateField('subject', e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white text-sm"
              >
                <option value="">Select subject</option>
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <div className="flex gap-1">
                <input
                  id="task-custom-subject"
                  type="text"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  placeholder="Custom..."
                  className="w-28 px-3 py-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white text-sm"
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
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Priority
            </label>
            <div className="flex gap-2">
              {priorityOptions.map((opt) => (
                <button
                  key={opt.value}
                  id={`task-priority-${opt.value}`}
                  type="button"
                  onClick={() => updateField('priority', opt.value)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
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

          {/* Due Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-due-date" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                value={formData.dueDate}
                onChange={(e) => updateField('dueDate', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white text-sm"
              />
            </div>
            <div>
              <label htmlFor="task-due-time" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                <Clock className="w-3.5 h-3.5" />
                Due Time
              </label>
              <input
                id="task-due-time"
                type="time"
                value={formData.dueTime}
                onChange={(e) => updateField('dueTime', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white text-sm"
              />
            </div>
          </div>

          {/* Estimated Duration */}
          <div>
            <label htmlFor="task-duration" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Clock className="w-3.5 h-3.5" />
              Estimated Duration (minutes)
            </label>
            <input
              id="task-duration"
              type="number"
              min={1}
              max={480}
              value={formData.estimatedMinutes}
              onChange={(e) => updateField('estimatedMinutes', parseInt(e.target.value) || 0)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white text-sm"
            />
          </div>

          {/* Repeat */}
          <div>
            <label htmlFor="task-repeat" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Repeat className="w-3.5 h-3.5" />
              Repeat
            </label>
            <select
              id="task-repeat"
              value={formData.repeatType}
              onChange={(e) => updateField('repeatType', e.target.value as RepeatType)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white text-sm"
            >
              {repeatOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Reminder Toggle */}
          <div className="flex items-center justify-between py-2">
            <label htmlFor="task-reminder" className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              <Bell className="w-4 h-4" />
              Set Reminder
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
              className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                formData.reminderTime
                  ? 'bg-indigo-500'
                  : 'bg-slate-300 dark:bg-slate-600'
              }`}
            >
              <motion.div
                animate={{ x: formData.reminderTime ? 20 : 2 }}
                transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                className="absolute top-1 w-4 h-4 rounded-full bg-white shadow"
              />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              id="task-form-cancel"
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium text-sm hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
            >
              Cancel
            </button>
            <button
              id="task-form-save"
              type="submit"
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium text-sm hover:from-indigo-600 hover:to-purple-700 transition-all shadow-lg shadow-indigo-500/25"
            >
              <Save className="w-4 h-4" />
              {task ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
