// ============================================================
// Analytics — Study Analytics and Calendar Insights Page
// ============================================================

import { useEffect } from 'react';
import { useAnalyticsStore } from '../store/analyticsStore';
import { useTaskStore } from '../store/taskStore';
import StatsCards from '../components/Analytics/StatsCards';
import WeeklyChart from '../components/Analytics/WeeklyChart';
import SubjectBreakdown from '../components/Analytics/SubjectBreakdown';
import CalendarView from '../components/Calendar/CalendarView';

export default function Analytics() {
  const { analytics, loadAnalytics, isLoading } = useAnalyticsStore();
  const { loadTasks } = useTaskStore();

  useEffect(() => {
    loadAnalytics();
    loadTasks();
  }, [loadAnalytics, loadTasks]);

  return (
    <div className="page-container flex flex-col gap-6 pb-24">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Study Insights
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          Detailed metrics and study tracking history
        </p>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 dark:text-slate-500">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mb-4" />
          <span className="text-sm">Calculating your progress...</span>
        </div>
      ) : (
        <>
          {/* Key Metrics Grid */}
          <StatsCards data={analytics} />

          {/* Weekly Bar Chart */}
          <WeeklyChart data={analytics.weeklyData} />

          {/* Subject Distribution */}
          <SubjectBreakdown data={analytics.subjectData} />

          {/* Monthly Calendar and Day Task List */}
          <div className="flex flex-col gap-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white px-1">
              Study Calendar
            </h3>
            <CalendarView />
          </div>
        </>
      )}
    </div>
  );
}
