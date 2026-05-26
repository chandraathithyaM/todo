// ============================================================
// CalendarView — Custom Monthly Calendar with Task Indicators
// ============================================================

import { useState, useMemo } from 'react';
import dayjs from 'dayjs';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Check } from 'lucide-react';
import { useTaskStore } from '../../store/taskStore';
import type { Task } from '../../types';

export default function CalendarView() {
  const { tasks, toggleComplete } = useTaskStore();
  const [currentMonth, setCurrentMonth] = useState(() => dayjs());
  const [selectedDate, setSelectedDate] = useState(() => dayjs());

  // Move to previous month
  const prevMonth = () => {
    setCurrentMonth(currentMonth.subtract(1, 'month'));
  };

  // Move to next month
  const nextMonth = () => {
    setCurrentMonth(currentMonth.add(1, 'month'));
  };

  // Select today
  const selectToday = () => {
    setCurrentMonth(dayjs());
    setSelectedDate(dayjs());
  };

  // Generate 42 calendar grid cells (6 rows * 7 columns)
  const calendarCells = useMemo(() => {
    const startOfMonth = currentMonth.startOf('month');
    // Start of week (Sunday is 0)
    const firstGridDay = startOfMonth.startOf('week');
    
    const cells = [];
    for (let i = 0; i < 42; i++) {
      cells.push(firstGridDay.add(i, 'day'));
    }
    return cells;
  }, [currentMonth]);

  // Map of date string (YYYY-MM-DD) -> tasks
  const tasksByDate = useMemo(() => {
    const map: Record<string, Task[]> = {};
    tasks.forEach((task) => {
      if (task.dueDate) {
        const dateStr = dayjs(task.dueDate).format('YYYY-MM-DD');
        if (!map[dateStr]) {
          map[dateStr] = [];
        }
        map[dateStr].push(task);
      }
    });
    return map;
  }, [tasks]);

  // Tasks for the currently selected date
  const selectedDateTasks = useMemo(() => {
    const dateStr = selectedDate.format('YYYY-MM-DD');
    return tasksByDate[dateStr] || [];
  }, [selectedDate, tasksByDate]);

  const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return (
    <div className="flex flex-col gap-4">
      {/* Calendar Card */}
      <div className="glass rounded-2xl p-4 shadow-md">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex flex-col">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {currentMonth.format('MMMM YYYY')}
            </h2>
            <button
              onClick={selectToday}
              className="text-xs text-indigo-500 dark:text-indigo-400 font-medium text-left hover:underline focus:outline-none"
            >
              Today
            </button>
          </div>
          
          <div className="flex items-center gap-1">
            <button
              id="cal-prev-month"
              onClick={prevMonth}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 text-slate-600 dark:text-slate-300 transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              id="cal-next-month"
              onClick={nextMonth}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 text-slate-600 dark:text-slate-300 transition-colors"
              aria-label="Next month"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Days of Week Headers */}
        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {weekdays.map((day) => (
            <span
              key={day}
              className="text-xs font-semibold text-slate-400 dark:text-slate-500 py-1"
            >
              {day}
            </span>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarCells.map((date) => {
            const isCurrentMonth = date.isSame(currentMonth, 'month');
            const isToday = date.isSame(dayjs(), 'day');
            const isSelected = date.isSame(selectedDate, 'day');
            
            const dateStr = date.format('YYYY-MM-DD');
            const dayTasks = tasksByDate[dateStr] || [];
            const hasCompleteOnly = dayTasks.length > 0 && dayTasks.every((t) => t.completed);

            // Find highest priority among day's tasks to color the indicator dot
            let dotColorClass = 'bg-slate-300 dark:bg-slate-600';
            if (dayTasks.length > 0) {
              if (dayTasks.some((t) => !t.completed && t.priority === 'high')) {
                dotColorClass = 'bg-red-500';
              } else if (dayTasks.some((t) => !t.completed && t.priority === 'medium')) {
                dotColorClass = 'bg-amber-500';
              } else if (dayTasks.some((t) => !t.completed && t.priority === 'low')) {
                dotColorClass = 'bg-green-500';
              } else if (hasCompleteOnly) {
                dotColorClass = 'bg-slate-400 dark:bg-slate-500';
              }
            }

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDate(date)}
                className={`relative aspect-square flex flex-col items-center justify-center rounded-xl text-xs font-medium transition-all focus:outline-none no-select
                  ${isCurrentMonth ? 'text-slate-800 dark:text-slate-200' : 'text-slate-300 dark:text-slate-600'}
                  ${isToday && !isSelected ? 'border border-indigo-400/60 dark:border-indigo-400/40' : ''}
                  ${isSelected ? 'bg-indigo-500 text-white dark:bg-indigo-500' : 'hover:bg-slate-100 dark:hover:bg-slate-800/40'}
                `}
              >
                <span>{date.date()}</span>

                {/* Task Indicators */}
                {dayTasks.length > 0 && (
                  <span
                    className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${
                      isSelected ? 'bg-white' : dotColorClass
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day's Tasks */}
      <div className="glass rounded-2xl p-4 shadow-md flex-1">
        <div className="flex items-center gap-2 mb-3">
          <CalendarIcon className="w-4 h-4 text-indigo-500" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {selectedDate.isSame(dayjs(), 'day')
              ? "Today's Tasks"
              : selectedDate.format('MMMM D, YYYY')}
          </h3>
          <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full font-medium">
            {selectedDateTasks.length} {selectedDateTasks.length === 1 ? 'task' : 'tasks'}
          </span>
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          <AnimatePresence mode="popLayout">
            {selectedDateTasks.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-center py-6 text-slate-400 dark:text-slate-500 text-xs"
              >
                No tasks scheduled for this day
              </motion.div>
            ) : (
              selectedDateTasks.map((task) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/20`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => toggleComplete(task.id!)}
                      className={`relative w-4.5 h-4.5 rounded-full border transition-all shrink-0 flex items-center justify-center
                        ${task.completed
                          ? 'bg-indigo-500 border-indigo-500 text-white'
                          : 'border-slate-300 dark:border-slate-600 hover:border-indigo-400'
                        }`}
                      aria-label="Toggle Complete"
                    >
                      {task.completed && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                    </button>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium truncate ${task.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'}`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`w-1.5 h-1.5 rounded-full 
                          ${task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-amber-500' : 'bg-green-500'}`}
                        />
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                          {task.subject}
                        </span>
                      </div>
                    </div>
                  </div>

                  {task.dueDate && (
                    <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 shrink-0">
                      {dayjs(task.dueDate).format('h:mm A')}
                    </span>
                  )}
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
