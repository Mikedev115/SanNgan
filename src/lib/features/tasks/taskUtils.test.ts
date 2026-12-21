import { describe, expect, it } from 'vitest';
import type { Task } from '../../domain/types';
import {
  bangkokDayKey,
  dueAtFromDateInput,
  dueDateInputValue,
  formatCommentTime,
  formatDueDate,
  formatOverdueDuration,
  formatTaskDueLabel,
  isTaskOverdue,
  sortTasksForBoard,
} from './taskUtils';

const NOW = '2026-12-21T15:00:00+07:00';

function taskOf(partial: Partial<Task> & Pick<Task, 'id' | 'code' | 'dueAt' | 'status'>): Task {
  return {
    title: partial.code,
    assigneeId: 'p-nok',
    caseType: 'อื่น ๆ',
    createdAt: '2026-12-21T09:00:00+07:00',
    comments: [],
    ...partial,
  };
}

describe('task due helpers', () => {
  it('formats overdue durations in Thai', () => {
    expect(formatTaskDueLabel(taskOf({ id: 'a', code: 'SS-104', status: 'doing', dueAt: '2026-12-21T12:00:00+07:00' }), NOW)).toBe(
      'เลยกำหนด 3 ชม.',
    );
    expect(formatOverdueDuration('2026-12-21T14:30:00+07:00', NOW)).toBe('เลยกำหนด 30 นาที');
    expect(formatOverdueDuration('2026-12-20T16:00:00+07:00', NOW)).toBe('เลยกำหนด 23 ชม.');
    expect(formatOverdueDuration('2026-12-20T15:00:00+07:00', NOW)).toBe('เลยกำหนด 1 วัน');
    expect(formatOverdueDuration('2026-12-22T15:00:00+07:00', NOW)).toBe('');
  });

  it('treats only open past-due tasks as overdue', () => {
    expect(isTaskOverdue({ status: 'doing', dueAt: '2026-12-21T12:00:00+07:00' }, NOW)).toBe(true);
    expect(isTaskOverdue({ status: 'done', dueAt: '2026-12-19T17:00:00+07:00' }, NOW)).toBe(false);
    expect(isTaskOverdue({ status: 'todo', dueAt: '2026-12-21T17:00:00+07:00' }, NOW)).toBe(false);
    expect(isTaskOverdue({ status: 'todo', dueAt: 'invalid' }, NOW)).toBe(false);
  });

  it('labels today, tomorrow and other dates relative to now', () => {
    expect(formatDueDate('2026-12-21T17:00:00+07:00', NOW)).toBe('วันนี้ 17:00 น.');
    expect(formatDueDate('2026-12-22T12:00:00+07:00', NOW)).toBe('พรุ่งนี้ 12:00 น.');
    expect(formatDueDate('2026-12-23T12:00:00+07:00', NOW)).toBe('23 ธ.ค. 12:00 น.');
    expect(formatDueDate('2027-01-02T10:00:00+07:00', '2026-12-31T15:00:00+07:00')).toBe(
      '2 ม.ค. 2570 10:00 น.',
    );
    expect(formatDueDate('invalid', NOW)).toBe('');
  });

  it('shows the date rather than an overdue label for done tasks', () => {
    expect(
      formatTaskDueLabel(
        taskOf({ id: 'a', code: 'SS-103', status: 'done', dueAt: '2026-12-19T17:00:00+07:00' }),
        NOW,
      ),
    ).toBe('19 ธ.ค. 17:00 น.');
  });

  it('converts between dueAt ISO and date input values in Bangkok time', () => {
    expect(dueDateInputValue('2026-12-21T12:00:00+07:00')).toBe('2026-12-21');
    expect(dueDateInputValue('2026-12-20T20:00:00Z')).toBe('2026-12-21');
    expect(bangkokDayKey('2026-12-21T00:05:00+07:00')).toBe('2026-12-21');
    expect(dueAtFromDateInput('2026-12-22')).toBe('2026-12-22T17:00:00+07:00');
    expect(dueAtFromDateInput('2026-02-30')).toBeNull();
    expect(dueAtFromDateInput('2026-12-1')).toBeNull();
    expect(dueAtFromDateInput('')).toBeNull();
  });

  it('sorts tasks by due time then code', () => {
    const list = [
      taskOf({ id: 'c', code: 'PO-030', status: 'todo', dueAt: '2026-12-22T10:00:00+07:00' }),
      taskOf({ id: 'a', code: 'SL-018', status: 'todo', dueAt: '2026-12-21T17:00:00+07:00' }),
      taskOf({ id: 'b', code: 'ACC-026', status: 'todo', dueAt: '2026-12-21T17:00:00+07:00' }),
    ];
    expect([...list].sort(sortTasksForBoard).map((task) => task.code)).toEqual([
      'ACC-026',
      'SL-018',
      'PO-030',
    ]);
  });

  it('formats comment times in Thai day-month and clock time', () => {
    expect(formatCommentTime('2026-12-21T11:15:00+07:00', NOW)).toBe('21 ธ.ค. 11:15');
    expect(formatCommentTime('2026-12-21T18:05:00Z', NOW)).toBe('22 ธ.ค. 01:05');
    expect(formatCommentTime('invalid', NOW)).toBe('');
  });
});
