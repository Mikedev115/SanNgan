// Formatting helpers for the Mini-Base feature — pure TypeScript, no framework imports.
import type { Transaction } from '../../domain/types';

const BANGKOK_TZ = 'Asia/Bangkok';

const thaiDateFormatter = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: BANGKOK_TZ,
});

const numberFormatter = new Intl.NumberFormat('th-TH', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function parseDate(value: string): Date | null {
  if (!value) return null;
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = dateOnly ? new Date(`${value}T12:00:00+07:00`) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Thai short date, e.g. "14 ธ.ค. 2569". */
export function formatThaiDate(value: string): string {
  const date = parseDate(value);
  return date ? thaiDateFormatter.format(date) : '';
}

/** Plain number with Thai digit grouping, e.g. "184,500". */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return numberFormatter.format(value);
}

/** Thai baht amount with the ฿ sign, e.g. "฿184,500". */
export function formatBaht(amount: number): string {
  if (!Number.isFinite(amount)) return '฿0';
  return amount < 0 ? `-฿${formatNumber(Math.abs(amount))}` : `฿${formatNumber(amount)}`;
}

/** Total number of attachments across every step of a transaction. */
export function transactionAttachmentCount(tx: Transaction): number {
  return tx.steps.reduce((sum, step) => sum + step.attachments.length, 0);
}

const STATUS_TONE_DONE = 'border-accent/20 bg-accent-soft text-accent';
const STATUS_TONE_WARNING = 'border-warning/20 bg-warning/10 text-warning';
const STATUS_TONE_NEUTRAL = 'border-border bg-bg text-muted';

/** Token-only chip tone for a transaction status label. */
export function transactionStatusTone(status: string): string {
  if (status === 'เสร็จสิ้น' || status === 'รับสินค้าแล้ว') return STATUS_TONE_DONE;
  if (status === 'รอชำระเงิน') return STATUS_TONE_WARNING;
  return STATUS_TONE_NEUTRAL;
}
