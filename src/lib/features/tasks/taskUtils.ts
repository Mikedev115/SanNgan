// Pure due-date and label helpers for the task board — no framework imports.

import type { Task } from '../../domain/types';

const BANGKOK_TZ = 'Asia/Bangkok';
const DUE_TIME = '17:00:00+07:00';
const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

const THAI_MONTHS = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
] as const;

const bangkokPartsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: BANGKOK_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

interface BangkokParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

function toDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function bangkokParts(value: string | Date): BangkokParts | null {
  const date = toDate(value);
  if (!date) return null;
  const parts: Record<string, number> = {};
  for (const part of bangkokPartsFormatter.formatToParts(date)) {
    if (part.type !== 'literal') parts[part.type] = Number(part.value);
  }
  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour: parts.hour,
    minute: parts.minute,
  };
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** YYYY-MM-DD calendar key in Asia/Bangkok. */
export function bangkokDayKey(value: string | Date): string {
  const parts = bangkokParts(value);
  return parts ? `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}` : '';
}

function shiftDayKey(dayKey: string, offsetDays: number): string {
  const [year, month, day] = dayKey.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + offsetDays));
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

function clockLabel(parts: BangkokParts): string {
  return `${pad2(parts.hour)}:${pad2(parts.minute)}`;
}

function dateLabel(parts: BangkokParts, nowParts: BangkokParts): string {
  const day = `${parts.day} ${THAI_MONTHS[parts.month - 1]}`;
  if (parts.year === nowParts.year) return day;
  return `${day} ${parts.year + 543}`;
}

/** True when the task is not done and its due time is in the past. */
export function isTaskOverdue(
  task: Pick<Task, 'status' | 'dueAt'>,
  now: string | Date,
): boolean {
  if (task.status === 'done') return false;
  const due = Date.parse(task.dueAt);
  const nowDate = toDate(now);
  if (Number.isNaN(due) || !nowDate) return false;
  return due < nowDate.getTime();
}

/** Thai overdue duration label, e.g. "เลยกำหนด 3 ชม." or "เลยกำหนด 1 วัน". */
export function formatOverdueDuration(dueAt: string, now: string | Date): string {
  const due = Date.parse(dueAt);
  const nowDate = toDate(now);
  if (Number.isNaN(due) || !nowDate) return '';
  const diff = nowDate.getTime() - due;
  if (diff <= 0) return '';
  if (diff < HOUR_MS) return `เลยกำหนด ${Math.max(1, Math.floor(diff / MINUTE_MS))} นาที`;
  if (diff < DAY_MS) return `เลยกำหนด ${Math.floor(diff / HOUR_MS)} ชม.`;
  return `เลยกำหนด ${Math.floor(diff / DAY_MS)} วัน`;
}

/** Thai due date label relative to now, e.g. "วันนี้ 17:00 น." or "23 ธ.ค. 12:00 น.". */
export function formatDueDate(dueAt: string, now: string | Date): string {
  const due = bangkokParts(dueAt);
  const nowParts = bangkokParts(now);
  if (!due || !nowParts) return '';
  const dueKey = bangkokDayKey(dueAt);
  const nowKey = bangkokDayKey(now);
  const time = `${clockLabel(due)} น.`;
  if (dueKey === nowKey) return `วันนี้ ${time}`;
  if (dueKey === shiftDayKey(nowKey, 1)) return `พรุ่งนี้ ${time}`;
  return `${dateLabel(due, nowParts)} ${time}`;
}

/** Card due label: overdue countdown for open tasks, otherwise the Thai date label. */
export function formatTaskDueLabel(
  task: Pick<Task, 'status' | 'dueAt'>,
  now: string | Date,
): string {
  if (isTaskOverdue(task, now)) return formatOverdueDuration(task.dueAt, now);
  return formatDueDate(task.dueAt, now);
}

/** YYYY-MM-DD value for a date input, computed in Asia/Bangkok. */
export function dueDateInputValue(dueAt: string): string {
  return bangkokDayKey(dueAt);
}

/** Build dueAt ISO (+07:00 at 17:00) from a YYYY-MM-DD date input value, or null when invalid. */
export function dueAtFromDateInput(value: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }
  return `${match[1]}-${match[2]}-${match[3]}T${DUE_TIME}`;
}

/** Board order inside a column: earliest deadline first, then by task code. */
export function sortTasksForBoard(a: Task, b: Task): number {
  const aDue = Date.parse(a.dueAt);
  const bDue = Date.parse(b.dueAt);
  const aValid = !Number.isNaN(aDue);
  const bValid = !Number.isNaN(bDue);
  if (aValid && bValid && aDue !== bDue) return aDue - bDue;
  if (aValid !== bValid) return aValid ? -1 : 1;
  return a.code.localeCompare(b.code);
}

/** Thai day-month and time label for comments, e.g. "21 ธ.ค. 11:15". */
export function formatCommentTime(at: string, now: string | Date): string {
  const parts = bangkokParts(at);
  if (!parts) return '';
  const nowParts = bangkokParts(now);
  const day = nowParts
    ? dateLabel(parts, nowParts)
    : `${parts.day} ${THAI_MONTHS[parts.month - 1]}`;
  return `${day} ${clockLabel(parts)}`;
}
