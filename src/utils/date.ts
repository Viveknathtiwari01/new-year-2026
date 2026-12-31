import { TARGET_NEW_YEAR } from '../data/experienceConfig';

export interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  hasArrived: boolean;
}

export function getNewYearTargetDate(): Date {
  return new Date(
    TARGET_NEW_YEAR.year,
    TARGET_NEW_YEAR.month,
    TARGET_NEW_YEAR.day,
    TARGET_NEW_YEAR.hour,
    TARGET_NEW_YEAR.minute,
    TARGET_NEW_YEAR.second,
    0,
  );
}

export function computeCountdown(now: Date = new Date()): CountdownState {
  const target = getNewYearTargetDate();
  const diff = target.getTime() - now.getTime();

  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      hasArrived: true,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    totalMs: diff,
    hasArrived: false,
  };
}

export function padTwo(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0');
}

