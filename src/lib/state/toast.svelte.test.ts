import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dismissToast, showToast, toast } from './toast.svelte';

beforeEach(() => {
  vi.useFakeTimers();
  dismissToast();
});

afterEach(() => {
  dismissToast();
  vi.useRealTimers();
});

describe('showToast', () => {
  it('shows a single toast and replaces the previous one', () => {
    showToast('บันทึกแล้ว');
    expect(toast.current?.text).toBe('บันทึกแล้ว');
    showToast('ส่งข้อความแล้ว');
    expect(toast.current?.text).toBe('ส่งข้อความแล้ว');
  });

  it('auto-dismisses after the default 4 seconds', () => {
    showToast('บันทึกแล้ว');
    vi.advanceTimersByTime(3999);
    expect(toast.current).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(toast.current).toBeNull();
  });

  it('keeps action options and honours a custom duration', () => {
    const onAction = vi.fn();
    showToast('สร้างงานแล้ว', { actionLabel: 'ดูงาน', onAction, duration: 1000 });
    expect(toast.current?.actionLabel).toBe('ดูงาน');
    expect(toast.current?.onAction).toBe(onAction);
    vi.advanceTimersByTime(1000);
    expect(toast.current).toBeNull();
  });

  it('restarts the timer when a new toast replaces the old one', () => {
    showToast('อันเก่า', { duration: 4000 });
    vi.advanceTimersByTime(3000);
    showToast('อันใหม่', { duration: 4000 });
    vi.advanceTimersByTime(3999);
    expect(toast.current?.text).toBe('อันใหม่');
    vi.advanceTimersByTime(1);
    expect(toast.current).toBeNull();
  });

  it('ignores empty text', () => {
    showToast('   ');
    expect(toast.current).toBeNull();
  });
});

describe('dismissToast', () => {
  it('clears the toast and its pending timer', () => {
    showToast('บันทึกแล้ว');
    dismissToast();
    expect(toast.current).toBeNull();
    vi.advanceTimersByTime(5000);
    expect(toast.current).toBeNull();
  });
});
