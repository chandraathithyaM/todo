// ============================================================
// Settings — Theme, Timer, Notifications & Data Management Page
// ============================================================

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Palette,
  Timer,
  Bell,
  BookOpen,
  Database,
  Info,
  Download,
  Upload,
  Plus,
  Trash2,
  Music,
  Volume2,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';

import { useSettingsStore } from '../store/settingsStore';
import { useTaskStore } from '../store/taskStore';
import { useAnalyticsStore } from '../store/analyticsStore';
import { useTimerStore } from '../store/timerStore';
import ThemeToggle from '../components/UI/ThemeToggle';
import { 
  exportAllData, 
  importAllData, 
  saveCustomSound, 
  deleteCustomSound, 
  getCustomSound 
} from '../db/operations';
import { 
  playNotificationSound, 
  playCompletionSound, 
  playTimerEndSound 
} from '../services/soundService';
import type { ExportData } from '../types';

export default function Settings() {
  const {
    settings,
    updatePomodoroSettings,
    updateNotificationSettings,
    addSubject,
    removeSubject,
  } = useSettingsStore();

  const { loadTasks } = useTaskStore();
  const { loadAnalytics } = useAnalyticsStore();
  const { resetTimer } = useTimerStore();

  const [newSubject, setNewSubject] = useState('');
  
  // Custom sounds state
  const [soundFiles, setSoundFiles] = useState<{
    notification: string;
    completion: string;
    timerEnd: string;
  }>({
    notification: '',
    completion: '',
    timerEnd: '',
  });

  // Load custom sounds from IndexedDB on mount
  useEffect(() => {
    async function loadCustomSounds() {
      try {
        const notif = await getCustomSound('notification');
        const comp = await getCustomSound('completion');
        const timer = await getCustomSound('timerEnd');
        setSoundFiles({
          notification: notif?.fileName ?? '',
          completion: comp?.fileName ?? '',
          timerEnd: timer?.fileName ?? '',
        });
      } catch (err) {
        console.error('Failed to load custom sounds:', err);
      }
    }
    loadCustomSounds();
  }, []);

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) return;
    addSubject(newSubject.trim());
    setNewSubject('');
    toast.success('Subject added!');
  };

  const handleRemoveSubject = (subject: string) => {
    if (settings.subjects.length <= 1) {
      toast.error('You must keep at least one subject.');
      return;
    }
    removeSubject(subject);
    toast.success('Subject removed.');
  };

  const handleExport = async () => {
    try {
      const data = await exportAllData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `studyflow_backup_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Data backup downloaded successfully! 💾');
    } catch {
      toast.error('Failed to export data.');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const confirmImport = window.confirm(
      'WARNING: Importing this file will overwrite all your current tasks, streak records, and settings. Are you absolutely sure you want to proceed?'
    );

    if (!confirmImport) {
      e.target.value = ''; // Reset file input
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string) as ExportData;
        
        if (data.version !== 1 || !data.tasks || !data.sessions) {
          throw new Error('Invalid backup file format.');
        }

        await importAllData(data);
        
        // Reload all Zustand stores from DB
        await loadTasks();
        await loadAnalytics();
        resetTimer();
        
        toast.success('All data restored successfully! 🔄');
      } catch (err) {
        console.error('Import error:', err);
        toast.error('Failed to restore data. Please make sure the JSON file is a valid StudyFlow backup.');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  // Custom sounds handler
  const handleSoundUpload = async (
    name: 'notification' | 'completion' | 'timerEnd',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('audio/') && !file.name.endsWith('.mp3')) {
      toast.error('Please select an audio file (MP3, WAV, etc.)');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const dataUrl = event.target?.result as string;
        await saveCustomSound(name, dataUrl, file.name);
        setSoundFiles((prev) => ({ ...prev, [name]: file.name }));
        toast.success(`Custom ${name === 'notification' ? 'reminder' : name === 'completion' ? 'completion' : 'timer end'} sound saved!`);
        
        // Play the sound to test
        handleTestSound(name);
      } catch {
        toast.error('Failed to save audio file.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetSound = async (name: 'notification' | 'completion' | 'timerEnd') => {
    try {
      await deleteCustomSound(name);
      setSoundFiles((prev) => ({ ...prev, [name]: '' }));
      toast.success('Reset to default sound.');
    } catch {
      toast.error('Failed to reset sound.');
    }
  };

  const handleTestSound = async (name: 'notification' | 'completion' | 'timerEnd') => {
    if (name === 'notification') {
      playNotificationSound();
    } else if (name === 'completion') {
      playCompletionSound();
    } else {
      playTimerEndSound();
    }
  };

  return (
    <div className="page-container flex flex-col gap-6 pb-24">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          Personalize your study experience and manage data
        </p>
      </div>

      {/* 1. Appearance Section */}
      <section className="glass rounded-2xl p-4 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
          <Palette className="w-4.5 h-4.5 text-indigo-500" />
          Appearance
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Dark Mode
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Switch between light and dark themes
            </p>
          </div>
          <ThemeToggle />
        </div>
      </section>

      {/* 2. Pomodoro Settings Section */}
      <section className="glass rounded-2xl p-4 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
          <Timer className="w-4.5 h-4.5 text-indigo-500" />
          Focus Timer
        </h2>

        {/* Durations Inputs */}
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">
              Focus (min)
            </label>
            <input
              type="number"
              min={1}
              max={180}
              value={settings.pomodoro.focusMinutes}
              onChange={(e) =>
                updatePomodoroSettings({
                  focusMinutes: parseInt(e.target.value) || 25,
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">
              Short Break
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={settings.pomodoro.shortBreakMinutes}
              onChange={(e) =>
                updatePomodoroSettings({
                  shortBreakMinutes: parseInt(e.target.value) || 5,
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">
              Long Break
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={settings.pomodoro.longBreakMinutes}
              onChange={(e) =>
                updatePomodoroSettings({
                  longBreakMinutes: parseInt(e.target.value) || 15,
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        {/* Target Rounds */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Rounds before Long Break
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Number of focus periods before a long break
            </p>
          </div>
          <input
            type="number"
            min={1}
            max={12}
            value={settings.pomodoro.sessionsBeforeLongBreak}
            onChange={(e) =>
              updatePomodoroSettings({
                sessionsBeforeLongBreak: parseInt(e.target.value) || 4,
              })
            }
            className="w-16 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-white text-center focus:outline-none"
          />
        </div>

        {/* Auto Starts */}
        <div className="flex items-center justify-between py-1">
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Auto Start Breaks
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Automatically transition to break
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updatePomodoroSettings({
                autoStartBreak: !settings.pomodoro.autoStartBreak,
              })
            }
            className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 ${
              settings.pomodoro.autoStartBreak
                ? 'bg-indigo-500'
                : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <motion.div
              animate={{ x: settings.pomodoro.autoStartBreak ? 18 : 2 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className="absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white shadow"
            />
          </button>
        </div>

        <div className="flex items-center justify-between py-1">
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Auto Start Focus
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Automatically start next focus session
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updatePomodoroSettings({
                autoStartFocus: !settings.pomodoro.autoStartFocus,
              })
            }
            className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 ${
              settings.pomodoro.autoStartFocus
                ? 'bg-indigo-500'
                : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <motion.div
              animate={{ x: settings.pomodoro.autoStartFocus ? 18 : 2 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className="absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white shadow"
            />
          </button>
        </div>
      </section>

      {/* 3. Notifications Section */}
      <section className="glass rounded-2xl p-4 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
          <Bell className="w-4.5 h-4.5 text-indigo-500" />
          Notifications
        </h2>

        {/* Global Notifications Switch */}
        <div className="flex items-center justify-between py-1">
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Study Reminders
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Receive alert notifications for task reminders
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateNotificationSettings({
                enabled: !settings.notifications.enabled,
              })
            }
            className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 ${
              settings.notifications.enabled
                ? 'bg-indigo-500'
                : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <motion.div
              animate={{ x: settings.notifications.enabled ? 18 : 2 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className="absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white shadow"
            />
          </button>
        </div>

        {/* Sound Enable */}
        <div className="flex items-center justify-between py-1">
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Sound Effects
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Play program audio chime on reminders and timer ends
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateNotificationSettings({
                soundEnabled: !settings.notifications.soundEnabled,
              })
            }
            className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 ${
              settings.notifications.soundEnabled
                ? 'bg-indigo-500'
                : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <motion.div
              animate={{ x: settings.notifications.soundEnabled ? 18 : 2 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className="absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white shadow"
            />
          </button>
        </div>

        {/* Vibration Enable */}
        <div className="flex items-center justify-between py-1">
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Vibration Alert
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Vibrate mobile devices for notifications
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateNotificationSettings({
                vibrationEnabled: !settings.notifications.vibrationEnabled,
              })
            }
            className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 ${
              settings.notifications.vibrationEnabled
                ? 'bg-indigo-500'
                : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <motion.div
              animate={{ x: settings.notifications.vibrationEnabled ? 18 : 2 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className="absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white shadow"
            />
          </button>
        </div>
      </section>

      {/* 3.5 Alert Sounds (Custom Local MP3s) */}
      <section className="glass rounded-2xl p-4 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
          <Music className="w-4.5 h-4.5 text-indigo-500" />
          Alert Sounds Customization
        </h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
          Set custom alarm and notification sounds from your local MP3 files. They will be saved securely on your device.
        </p>

        <div className="space-y-4">
          {/* Sound item: Notification */}
          <div className="flex flex-col gap-2 p-3 rounded-xl bg-slate-50/40 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800/40">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Reminder Alarm Sound
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[200px]">
                  {soundFiles.notification ? `🎵 ${soundFiles.notification}` : 'Default (Web Audio synthesized chime)'}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {soundFiles.notification && (
                  <button
                    type="button"
                    onClick={() => handleResetSound('notification')}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors"
                    title="Reset to default sound"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleTestSound('notification')}
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 dark:text-indigo-400 text-[10px] font-bold hover:bg-indigo-100 transition-colors flex items-center gap-1"
                >
                  <Volume2 className="w-3 h-3" />
                  Test
                </button>
                <label className="px-2.5 py-1 rounded-lg bg-indigo-500 text-white text-[10px] font-bold hover:bg-indigo-600 transition-colors cursor-pointer">
                  Upload MP3
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={(e) => handleSoundUpload('notification', e)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Sound item: Timer End */}
          <div className="flex flex-col gap-2 p-3 rounded-xl bg-slate-50/40 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800/40">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Pomodoro Timer End Sound
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[200px]">
                  {soundFiles.timerEnd ? `🎵 ${soundFiles.timerEnd}` : 'Default (Web Audio synthesized bell)'}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {soundFiles.timerEnd && (
                  <button
                    type="button"
                    onClick={() => handleResetSound('timerEnd')}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors"
                    title="Reset to default sound"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleTestSound('timerEnd')}
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 dark:text-indigo-400 text-[10px] font-bold hover:bg-indigo-100 transition-colors flex items-center gap-1"
                >
                  <Volume2 className="w-3 h-3" />
                  Test
                </button>
                <label className="px-2.5 py-1 rounded-lg bg-indigo-500 text-white text-[10px] font-bold hover:bg-indigo-600 transition-colors cursor-pointer">
                  Upload MP3
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={(e) => handleSoundUpload('timerEnd', e)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Sound item: Completion */}
          <div className="flex flex-col gap-2 p-3 rounded-xl bg-slate-50/40 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800/40">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Task Completion Sound
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[200px]">
                  {soundFiles.completion ? `🎵 ${soundFiles.completion}` : 'Default (Web Audio synthesized arpeggio)'}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {soundFiles.completion && (
                  <button
                    type="button"
                    onClick={() => handleResetSound('completion')}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors"
                    title="Reset to default sound"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleTestSound('completion')}
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 dark:text-indigo-400 text-[10px] font-bold hover:bg-indigo-100 transition-colors flex items-center gap-1"
                >
                  <Volume2 className="w-3 h-3" />
                  Test
                </button>
                <label className="px-2.5 py-1 rounded-lg bg-indigo-500 text-white text-[10px] font-bold hover:bg-indigo-600 transition-colors cursor-pointer">
                  Upload MP3
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={(e) => handleSoundUpload('completion', e)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Subject Management Section */}
      <section className="glass rounded-2xl p-4 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
          <BookOpen className="w-4.5 h-4.5 text-indigo-500" />
          Subjects List
        </h2>

        {/* Subjects List */}
        <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
          {settings.subjects.map((sub) => (
            <div
              key={sub}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <span>{sub}</span>
              <button
                type="button"
                onClick={() => handleRemoveSubject(sub)}
                className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"
                aria-label={`Remove subject ${sub}`}
              >
                <Trash2 className="w-3 h-3 text-red-500" />
              </button>
            </div>
          ))}
        </div>

        {/* Add Subject Form */}
        <form onSubmit={handleAddSubject} className="flex gap-2">
          <input
            id="subject-input"
            type="text"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            placeholder="Add custom subject..."
            className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-white focus:outline-none"
          />
          <button
            id="subject-add-btn"
            type="submit"
            className="p-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20"
          >
            <Plus className="w-5 h-5" />
          </button>
        </form>
      </section>

      {/* 5. Data Management Section */}
      <section className="glass rounded-2xl p-4 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
          <Database className="w-4.5 h-4.5 text-indigo-500" />
          Database Backup
        </h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
          Export your local database backups as a file to move to another device, or import backup files to restore study histories.
        </p>
        <div className="flex gap-3">
          <button
            id="btn-settings-export"
            onClick={handleExport}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-indigo-500/30 text-indigo-500 dark:text-indigo-400 font-medium text-xs hover:bg-indigo-50 dark:hover:bg-indigo-950/20 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Backup Data
          </button>
          
          <label
            htmlFor="db-import-file"
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-medium text-xs shadow-md shadow-indigo-500/20 transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Restore Data
            <input
              id="db-import-file"
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
      </section>

      {/* 6. About Section */}
      <section className="glass rounded-2xl p-4 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
          <Info className="w-4.5 h-4.5 text-indigo-500" />
          About StudyFlow
        </h2>
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 dark:text-slate-500 font-semibold">
            App Version
          </span>
          <span className="text-slate-700 dark:text-slate-300 font-bold">
            v1.0.0
          </span>
        </div>
        <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
          StudyFlow is a premium, offline-capable study organizer and Pomodoro focus companion Progressive Web App. Built with high-fidelity React, TypeScript, Tailwind v4, and IndexedDB.
        </p>
      </section>
    </div>
  );
}
