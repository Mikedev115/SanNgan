// Formatting helpers for the chat feature — pure TypeScript, no framework imports.

const BANGKOK_TZ = 'Asia/Bangkok';
const DAY_MS = 24 * 60 * 60 * 1000;

const timeFormatter = new Intl.DateTimeFormat('th-TH', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: BANGKOK_TZ,
});

const dayMonthFormatter = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  timeZone: BANGKOK_TZ,
});

const dayMonthYearFormatter = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: BANGKOK_TZ,
});

const dayKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: BANGKOK_TZ,
});

function toDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Thai 24-hour clock time, e.g. "09:12". */
export function formatTime(value: string | Date): string {
  const date = toDate(value);
  return date ? timeFormatter.format(date) : '';
}

/** Calendar day key (YYYY-MM-DD) in Asia/Bangkok, used to group day dividers. */
export function bangkokDayKey(value: string | Date): string {
  const date = toDate(value);
  return date ? dayKeyFormatter.format(date) : '';
}

/** Day divider label: "วันนี้ 21 ธ.ค.", "เมื่อวาน", or the date. */
export function formatDayLabel(value: string | Date, now: string | Date = new Date()): string {
  const date = toDate(value);
  const nowDate = toDate(now);
  if (!date || !nowDate) return '';
  const key = bangkokDayKey(date);
  const nowKey = bangkokDayKey(nowDate);
  if (key === nowKey) return `วันนี้ ${dayMonthFormatter.format(date)}`;
  if (key === bangkokDayKey(new Date(nowDate.getTime() - DAY_MS))) return 'เมื่อวาน';
  const sameYear = key.slice(0, 4) === nowKey.slice(0, 4);
  return sameYear ? dayMonthFormatter.format(date) : dayMonthYearFormatter.format(date);
}

/** Up to two initials from the leading letters/numbers of a name. */
export function initials(name: string): string {
  const letters: string[] = [];
  for (const part of name.trim().split(/\s+/u)) {
    const first = Array.from(part)[0];
    if (first && /[\p{L}\p{N}]/u.test(first)) letters.push(first);
    if (letters.length === 2) break;
  }
  return letters.join('').toUpperCase() || '?';
}

/** Room avatar initials, ignoring the "LINE · " prefix. */
export function roomInitials(roomName: string): string {
  return initials(roomName.replace(/^LINE\s*·\s*/u, ''));
}

export interface AvatarTone {
  background: string;
  color: string;
}

const AVATAR_PALETTE = [
  '#0e6b52',
  '#1d4ed8',
  '#b45309',
  '#6d28d9',
  '#be123c',
  '#0369a1',
  '#9333ea',
  '#c2410c',
] as const;

export function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

/** Deterministic soft avatar tone derived from a person/room id. */
export function avatarTone(seed: string, baseColor?: string): AvatarTone {
  const base = baseColor ?? AVATAR_PALETTE[hashString(seed) % AVATAR_PALETTE.length];
  return {
    background: `color-mix(in srgb, ${base} 16%, var(--color-surface))`,
    color: base,
  };
}

export function avatarStyle(tone: AvatarTone): string {
  return `background-color: ${tone.background}; color: ${tone.color};`;
}
