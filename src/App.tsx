// ============================================================
// App — Core Application Router and Entry Component
// ============================================================

import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import AppShell from './components/Layout/AppShell';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Focus from './pages/Focus';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

import { useSettingsStore } from './store/settingsStore';
import { startReminderService, stopReminderService } from './services/reminderService';
import { requestNotificationPermission } from './services/notificationService';

export default function App() {
  const theme = useSettingsStore((s) => s.settings.theme);

  // Sync theme with HTML document class
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Request notifications permission and start reminder polling
  useEffect(() => {
    requestNotificationPermission().then((granted) => {
      if (granted) {
        console.log('StudyFlow reminder notifications permission granted');
      }
    });

    startReminderService();

    return () => {
      stopReminderService();
    };
  }, []);

  return (
    <>
      <AppShell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/focus" element={<Focus />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </AppShell>

      {/* App Toaster Alerts */}
      <Toaster
        position="top-center"
        toastOptions={{
          className: 'glass-strong text-slate-800 dark:text-slate-200 border border-slate-200/50 dark:border-slate-700/50',
          duration: 3000,
          style: {
            borderRadius: '16px',
            fontSize: '14px',
            fontWeight: 500,
          },
        }}
      />
    </>
  );
}
