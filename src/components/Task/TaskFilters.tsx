// ============================================================
// TaskFilters — Search, Filter & Sort Controls
// ============================================================

import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { useState } from 'react';
import { useTaskStore } from '../../store/taskStore';
import { useSettingsStore } from '../../store/settingsStore';
import type { FilterStatus, SortBy } from '../../types';

const filterOptions: { value: FilterStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Done' },
  { value: 'overdue', label: 'Overdue' },
];

const sortOptions: { value: SortBy; label: string }[] = [
  { value: 'createdAt', label: 'Newest' },
  { value: 'dueDate', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'A-Z' },
];

export default function TaskFilters() {
  const { searchQuery, filterStatus, filterSubject, sortBy, setSearchQuery, setFilterStatus, setFilterSubject, setSortBy } =
    useTaskStore();
  const subjects = useSettingsStore((s) => s.settings.subjects);
  const [showSort, setShowSort] = useState(false);
  const [showSubjects, setShowSubjects] = useState(false);

  return (
    <div className="space-y-3 mb-4">
      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          id="task-search-input"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search tasks..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400"
        />
      </div>

      {/* Filter chips row */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {filterOptions.map((opt) => (
          <motion.button
            key={opt.value}
            id={`filter-${opt.value}`}
            whileTap={{ scale: 0.95 }}
            onClick={() => setFilterStatus(opt.value)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
              filterStatus === opt.value
                ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/25'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {opt.label}
          </motion.button>
        ))}

        {/* Subject filter button */}
        <motion.button
          id="filter-subject-btn"
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowSubjects(!showSubjects)}
          className={`shrink-0 flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
            filterSubject
              ? 'bg-purple-500 text-white shadow-md shadow-purple-500/25'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
          }`}
        >
          <SlidersHorizontal className="w-3 h-3" />
          {filterSubject || 'Subject'}
        </motion.button>

        {/* Sort button */}
        <motion.button
          id="sort-btn"
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowSort(!showSort)}
          className="shrink-0 flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 transition-all"
        >
          <ArrowUpDown className="w-3 h-3" />
          Sort
        </motion.button>
      </div>

      {/* Subject dropdown */}
      {showSubjects && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="flex flex-wrap gap-2"
        >
          <button
            id="subject-filter-all"
            onClick={() => {
              setFilterSubject('');
              setShowSubjects(false);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              !filterSubject
                ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
            }`}
          >
            All Subjects
          </button>
          {subjects.map((s) => (
            <button
              key={s}
              id={`subject-filter-${s}`}
              onClick={() => {
                setFilterSubject(s);
                setShowSubjects(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                filterSubject === s
                  ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              {s}
            </button>
          ))}
        </motion.div>
      )}

      {/* Sort dropdown */}
      {showSort && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="flex flex-wrap gap-2"
        >
          {sortOptions.map((opt) => (
            <button
              key={opt.value}
              id={`sort-${opt.value}`}
              onClick={() => {
                setSortBy(opt.value);
                setShowSort(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                sortBy === opt.value
                  ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
}
