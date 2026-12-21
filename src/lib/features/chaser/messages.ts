// Pure message templates for the AI Chaser panel — no framework imports.

import type { Task } from '../../domain/types';
import { NOW } from '../../state/app.svelte';
import { formatOverdueDuration } from '../tasks/taskUtils';

type ChaserTask = Pick<Task, 'code' | 'title' | 'dueAt'>;

/** Calm empty-state line shown when nothing is overdue. */
export const CHASER_EMPTY_LINE = 'ไม่มีงานค้าง — ทุกงานยังตามกำหนด';

/** One-line chaser message, e.g. "นก — SS-104 เคลมเครื่องตัดหญ้า สตาร์ทไม่ติด · เลยกำหนด 3 ชม.". */
export function chaserLine(
  task: ChaserTask,
  assigneeName: string,
  now: string | Date = NOW,
): string {
  const head = `${assigneeName} — ${task.code} ${task.title}`;
  const overdue = formatOverdueDuration(task.dueAt, now);
  return overdue ? `${head} · ${overdue}` : head;
}

/** Notification title for the overdue list, e.g. "มีงานค้าง 2 รายการ". */
export function chaserSummary(overdue: readonly unknown[]): string {
  if (overdue.length === 0) return 'ไม่มีงานค้าง';
  return `มีงานค้าง ${overdue.length} รายการ`;
}

/** Notification body: the first overdue line, or the calm empty-state line. */
export function chaserPreviewBody(lines: readonly string[]): string {
  return lines[0] ?? CHASER_EMPTY_LINE;
}
