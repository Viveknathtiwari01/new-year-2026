export const INSPIRATIONAL_MESSAGES: readonly string[] = [
  'Great things begin with small steps.',
  'May your courage be greater than your doubts.',
  'Progress is more important than perfection.',
  'Make room for unexpected happiness.',
  'The future belongs to those who keep growing.',
  'Be proud of how far you have come.',
  'May this year surprise you in the best possible way.',
  'Create a life you look forward to waking up to.',
  'The smallest step forward is still progress.',
  'Let this year be filled with meaningful moments.',
  'Quiet consistency builds extraordinary outcomes.',
  'Choose curiosity whenever certainty fades.',
  'Protect your peace as fiercely as your ambitions.',
  'Every morning offers a clean page and clear light.',
  'Good energy multiplies wherever it is freely given.',
  'Trust the timing of the work you put in today.',
  'Real confidence is built one kept promise at a time.',
  'Let gratitude soften the rush of ordinary days.',
  'What feels difficult today may become your strength tomorrow.',
  'Keep company with people who make your world feel wider.',
  'Rest is part of the craft, never a sign of stopping.',
  'You are allowed to outgrow yesterday’s expectations.',
  'Kindness leaves a deeper mark than brilliance ever could.',
  'Listen closely to the ideas that refuse to leave you.',
  'Clarity arrives faster when you begin moving.',
  'Celebrate quiet victories no one else notices.',
  'Build things that matter, even when they take longer.',
  'Some seasons are meant for planting rather than harvesting.',
  'Stay patient with your own becoming.',
  'A year from now, you will thank yourself for starting today.',
  'Let your standards rise without losing your warmth.',
  'Wonder is a choice you can make in any room.',
  'Focus less on speed and more on direction.',
  'Carry forward only the lessons, never the weight.',
  'Your best chapters have not been written yet.',
  'Leave room in your calendar for life to surprise you.',
] as const;

export interface DayInspiration {
  dayNumber: number; // 1..365
  dateLabel: string;
  message: string;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/**
 * Deterministically maps a 1-indexed day of 2027 (non-leap year, 365 days)
 * to a formatted calendar date and a unique-feeling inspirational message.
 */
export function getDayInspiration(dayNumber: number): DayInspiration {
  const clamped = Math.max(1, Math.min(365, Math.round(dayNumber)));
  const date = new Date(2027, 0, clamped);
  const dateLabel = `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, 2027`;
  // Prime stride ensures neighboring days on the sphere surface feel varied
  const idx = ((clamped - 1) * 7 + Math.floor((clamped - 1) / 36)) % INSPIRATIONAL_MESSAGES.length;
  return {
    dayNumber: clamped,
    dateLabel,
    message: INSPIRATIONAL_MESSAGES[idx],
  };
}
