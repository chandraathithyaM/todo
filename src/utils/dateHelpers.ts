// ============================================================
// Date Helper Utilities (dayjs wrappers)
// ============================================================

import dayjs from 'dayjs';
import isToday from 'dayjs/plugin/isToday';
import isTomorrow from 'dayjs/plugin/isTomorrow';
import isYesterday from 'dayjs/plugin/isYesterday';
import relativeTime from 'dayjs/plugin/relativeTime';
import weekOfYear from 'dayjs/plugin/weekOfYear';
import isBetween from 'dayjs/plugin/isBetween';

dayjs.extend(isToday);
dayjs.extend(isTomorrow);
dayjs.extend(isYesterday);
dayjs.extend(relativeTime);
dayjs.extend(weekOfYear);
dayjs.extend(isBetween);

export function formatDate(date: string | null): string {
  if (!date) return '';
  const d = dayjs(date);
  if (d.isToday()) return 'Today';
  if (d.isTomorrow()) return 'Tomorrow';
  if (d.isYesterday()) return 'Yesterday';
  if (d.year() === dayjs().year()) return d.format('MMM D');
  return d.format('MMM D, YYYY');
}

export function formatTime(date: string | null): string {
  if (!date) return '';
  return dayjs(date).format('h:mm A');
}

export function formatDateTime(date: string | null): string {
  if (!date) return '';
  return `${formatDate(date)} at ${formatTime(date)}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export function isOverdue(date: string | null): boolean {
  if (!date) return false;
  return dayjs(date).isBefore(dayjs(), 'minute');
}

export function isTodayDate(date: string | null): boolean {
  if (!date) return false;
  return dayjs(date).isToday();
}

export function getWeekDates(): string[] {
  const startOfWeek = dayjs().startOf('week');
  return Array.from({ length: 7 }, (_, i) =>
    startOfWeek.add(i, 'day').format('YYYY-MM-DD')
  );
}

export function getWeekDayLabels(): string[] {
  const startOfWeek = dayjs().startOf('week');
  return Array.from({ length: 7 }, (_, i) =>
    startOfWeek.add(i, 'day').format('ddd')
  );
}

export function getMonthDates(year: number, month: number): (string | null)[] {
  const firstDay = dayjs().year(year).month(month).startOf('month');
  const daysInMonth = firstDay.daysInMonth();
  const startWeekday = firstDay.day();

  const dates: (string | null)[] = [];

  // Pad with nulls for days before the 1st
  for (let i = 0; i < startWeekday; i++) {
    dates.push(null);
  }

  // Actual dates
  for (let i = 0; i < daysInMonth; i++) {
    dates.push(firstDay.add(i, 'day').format('YYYY-MM-DD'));
  }

  return dates;
}

export function getRelativeTime(date: string): string {
  return dayjs(date).fromNow();
}

export function toISOString(date?: string, time?: string): string | null {
  if (!date) return null;
  const d = time ? dayjs(`${date}T${time}`) : dayjs(date);
  return d.isValid() ? d.toISOString() : null;
}

export function getDatePart(isoString: string | null): string {
  if (!isoString) return '';
  return dayjs(isoString).format('YYYY-MM-DD');
}

export function getTimePart(isoString: string | null): string {
  if (!isoString) return '';
  return dayjs(isoString).format('HH:mm');
}

export function getTodayString(): string {
  return dayjs().format('YYYY-MM-DD');
}

export function getGreeting(): string {
  const hour = dayjs().hour();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}
