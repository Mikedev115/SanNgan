import { describe, expect, it } from 'vitest';
import {
  avatarStyle,
  avatarTone,
  bangkokDayKey,
  formatDayLabel,
  formatTime,
  initials,
  roomInitials,
} from './format';

const NOW = '2026-12-21T15:00:00+07:00';

describe('chat format helpers', () => {
  it('formats Thai HH:mm in Asia/Bangkok', () => {
    expect(formatTime('2026-12-21T09:12:00+07:00')).toBe('09:12');
    expect(formatTime('2026-12-21T14:38:00+07:00')).toBe('14:38');
    expect(formatTime('invalid')).toBe('');
  });

  it('computes Bangkok day keys', () => {
    expect(bangkokDayKey('2026-12-20T23:30:00+07:00')).toBe('2026-12-20');
    expect(bangkokDayKey('2026-12-21T00:05:00+07:00')).toBe('2026-12-21');
  });

  it('labels today, yesterday and other dates', () => {
    expect(formatDayLabel('2026-12-21T09:12:00+07:00', NOW)).toBe('วันนี้ 21 ธ.ค.');
    expect(formatDayLabel('2026-12-20T16:40:00+07:00', NOW)).toBe('เมื่อวาน');
    expect(formatDayLabel('2026-12-18T10:00:00+07:00', NOW)).toBe('18 ธ.ค.');
    expect(formatDayLabel('2025-12-18T10:00:00+07:00', NOW)).toBe('18 ธ.ค. 2568');
    expect(formatDayLabel('bad', NOW)).toBe('');
  });

  it('builds initials deterministically', () => {
    expect(initials('Sale Support')).toBe('SS');
    expect(initials('มิ้นต์')).toBe('ม');
    expect(initials('คุณสมพร (สวนใจ)')).toBe('ค');
    expect(initials('   ')).toBe('?');
    expect(roomInitials('LINE · กลุ่มลูกค้าสวนใจ')).toBe('ก');
  });

  it('picks a deterministic soft avatar tone per seed', () => {
    expect(avatarTone('p-nok')).toEqual(avatarTone('p-nok'));
    expect(avatarTone('p-nok').background).toContain('var(--color-surface)');
    expect(avatarTone('p-nok', '#be123c').color).toBe('#be123c');
    expect(avatarStyle(avatarTone('p-nok', '#be123c'))).toContain('#be123c');
  });
});
