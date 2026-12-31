export type SceneId = 1 | 2 | 3 | 4 | 5 | 6;

export interface SceneMeta {
  id: SceneId;
  code: string;
  label: string;
  shortLabel: string;
}

export const SCENES: readonly SceneMeta[] = [
  { id: 1, code: '01', label: 'The Opening', shortLabel: 'Opening' },
  { id: 2, code: '02', label: 'Goodbye, 2026', shortLabel: '2026' },
  { id: 3, code: '03', label: 'The Grand 2027 Reveal', shortLabel: '2027' },
  { id: 4, code: '04', label: 'The Grand Celebration', shortLabel: 'Celebrate' },
  { id: 5, code: '05', label: 'Your Next 365 Days', shortLabel: '365 Days' },
  { id: 6, code: '06', label: 'A Personal Message', shortLabel: 'Message' },
] as const;

export const TOTAL_SCENES = SCENES.length;

export const BRAND = {
  name: 'Hello, 2027',
  year: 2027,
  previousYear: 2026,
  tagline: 'The Best Is Yet to Come.',
  creator: 'Vivek Nath Tiwari',
  role: 'Software Developer | Full Stack & AI Engineering',
  closingStatement: 'I could have sent a message.',
  closingContinuation: 'But building something felt more like me.',
  shareMessage:
    'Some wishes deserve more than just a message. Wishing you a wonderful Happy New Year 2027! — Vivek Nath Tiwari',
} as const;

export const AUTO_ADVANCE_MS = 15000;

export const PERSONAL_MESSAGE_PARAGRAPHS: readonly string[] = [
  'May 2027 bring you new opportunities, meaningful experiences, good health, happiness, and the courage to pursue everything you dream of.',
  'May every challenge make you stronger, every success bring you closer to your goals, and every little moment remind you how beautiful life can be.',
  "Here's to new beginnings, unforgettable memories, and a year filled with endless possibilities.",
  'Wishing you and your loved ones a wonderful, prosperous, and Happy New Year 2027.',
] as const;

export const TARGET_NEW_YEAR = {
  year: 2027,
  month: 0, // January (0-indexed)
  day: 1,
  hour: 0,
  minute: 0,
  second: 0,
} as const;
