// ============================================================
// PomodoroTimer — Circular Timer with Progress Ring
// ============================================================

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useTimerStore } from '../../store/timerStore';
import { useSettingsStore } from '../../store/settingsStore';
import { playTimerEndSound } from '../../services/soundService';
import type { TimerMode } from '../../types';

const modeLabels: Record<TimerMode, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

const modeColors: Record<TimerMode, { stroke: string; text: string; bg: string }> = {
  focus: { stroke: '#6366f1', text: 'text-indigo-500', bg: 'from-indigo-500 to-purple-600' },
  shortBreak: { stroke: '#10b981', text: 'text-emerald-500', bg: 'from-emerald-500 to-teal-600' },
  longBreak: { stroke: '#3b82f6', text: 'text-blue-500', bg: 'from-blue-500 to-cyan-600' },
};

export default function PomodoroTimer() {
  const {
    mode,
    timeRemaining,
    totalTime,
    isRunning,
    sessionsCompleted,
    currentTaskTitle,
    setMode,
    start,
    pause,
    reset,
    tick,
    completeSession,
  } = useTimerStore();

  const pomodoro = useSettingsStore((s) => s.settings.pomodoro);
  const soundEnabled = useSettingsStore((s) => s.settings.notifications.soundEnabled);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Timer tick
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => tick(), 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, tick]);

  // Timer completion
  useEffect(() => {
    if (timeRemaining === 0 && isRunning) {
      if (soundEnabled) playTimerEndSound();
      completeSession();
    }
  }, [timeRemaining, isRunning, soundEnabled, completeSession]);

  // Update durations when settings change
  useEffect(() => {
    const durations: Record<TimerMode, number> = {
      focus: pomodoro.focusMinutes * 60,
      shortBreak: pomodoro.shortBreakMinutes * 60,
      longBreak: pomodoro.longBreakMinutes * 60,
    };
    useTimerStore.setState({
      totalTime: durations[mode],
      timeRemaining: durations[mode],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pomodoro.focusMinutes, pomodoro.shortBreakMinutes, pomodoro.longBreakMinutes]);

  const progress = totalTime > 0 ? (totalTime - timeRemaining) / totalTime : 0;
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;

  // SVG circle constants
  const size = 260;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const colors = modeColors[mode];

  return (
    <div className="flex flex-col items-center">
      {/* Mode Tabs */}
      <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-8">
        {(Object.keys(modeLabels) as TimerMode[]).map((m) => (
          <button
            key={m}
            id={`timer-mode-${m}`}
            onClick={() => setMode(m)}
            className={`relative px-4 py-2 rounded-lg text-xs font-medium transition-colors duration-200 ${
              mode === m
                ? 'text-white'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {mode === m && (
              <motion.div
                layoutId="timer-mode-bg"
                className={`absolute inset-0 rounded-lg bg-gradient-to-r ${colors.bg}`}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              />
            )}
            <span className="relative z-10">{modeLabels[m]}</span>
          </button>
        ))}
      </div>

      {/* Current Task */}
      {currentTaskTitle && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm text-slate-500 dark:text-slate-400 mb-4 text-center"
        >
          Studying: <span className="font-medium text-slate-700 dark:text-slate-300">{currentTaskTitle}</span>
        </motion.p>
      )}

      {/* Timer Ring */}
      <div className="relative mb-8">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-200 dark:text-slate-700"
          />
          {/* Progress circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={colors.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            style={{ filter: `drop-shadow(0 0 6px ${colors.stroke}40)` }}
          />
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-5xl font-bold tracking-tight ${colors.text} dark:text-white tabular-nums`}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-wider font-medium">
            {modeLabels[mode]}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <motion.button
          id="timer-reset-btn"
          whileTap={{ scale: 0.9 }}
          onClick={reset}
          className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          aria-label="Reset timer"
        >
          <RotateCcw className="w-5 h-5" />
        </motion.button>

        <motion.button
          id="timer-play-pause-btn"
          whileTap={{ scale: 0.9 }}
          onClick={isRunning ? pause : start}
          className={`p-5 rounded-full bg-gradient-to-r ${colors.bg} text-white shadow-lg shadow-indigo-500/25 hover:shadow-xl transition-shadow`}
          aria-label={isRunning ? 'Pause' : 'Start'}
        >
          {isRunning ? (
            <Pause className="w-7 h-7" fill="white" />
          ) : (
            <Play className="w-7 h-7 ml-0.5" fill="white" />
          )}
        </motion.button>

        <div className="w-11" /> {/* Spacer for visual centering */}
      </div>

      {/* Session Dots */}
      <div className="flex items-center gap-2 mt-6">
        {Array.from({ length: 4 }, (_, i) => (
          <motion.div
            key={i}
            animate={{
              scale: i < sessionsCompleted % 4 ? 1.2 : 1,
            }}
            className={`w-2.5 h-2.5 rounded-full transition-colors duration-300 ${
              i < sessionsCompleted % 4
                ? 'bg-indigo-500'
                : 'bg-slate-200 dark:bg-slate-700'
            }`}
          />
        ))}
        <span className="ml-2 text-xs text-slate-400 dark:text-slate-500">
          {sessionsCompleted} sessions
        </span>
      </div>
    </div>
  );
}
