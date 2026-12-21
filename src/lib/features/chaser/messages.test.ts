import { describe, expect, it } from 'vitest';
import type { Task } from '../../domain/types';
import { CHASER_EMPTY_LINE, chaserLine, chaserPreviewBody, chaserSummary } from './messages';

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

describe('chaser messages', () => {
  it('builds a one-line chaser message with the Thai overdue duration', () => {
    const task = taskOf({
      id: 'task-ss-104',
      code: 'SS-104',
      title: 'เคลมเครื่องตัดหญ้า สตาร์ทไม่ติด',
      status: 'doing',
      dueAt: '2026-12-21T12:00:00+07:00',
    });
    expect(chaserLine(task, 'นก', NOW)).toBe(
      'นก — SS-104 เคลมเครื่องตัดหญ้า สตาร์ทไม่ติด · เลยกำหนด 3 ชม.',
    );
    expect(chaserLine(task, 'นก')).toBe(
      'นก — SS-104 เคลมเครื่องตัดหญ้า สตาร์ทไม่ติด · เลยกำหนด 3 ชม.',
    );
  });

  it('omits the overdue suffix when the task is not yet overdue', () => {
    const task = taskOf({
      id: 'task-sl-018',
      code: 'SL-018',
      title: 'ออกใบเสนอราคาใหม่',
      status: 'todo',
      dueAt: '2026-12-21T17:00:00+07:00',
    });
    expect(chaserLine(task, 'มิ้นต์', NOW)).toBe('มิ้นต์ — SL-018 ออกใบเสนอราคาใหม่');
  });

  it('summarises the overdue count in Thai', () => {
    expect(chaserSummary([{}, {}])).toBe('มีงานค้าง 2 รายการ');
    expect(chaserSummary([{}])).toBe('มีงานค้าง 1 รายการ');
    expect(chaserSummary([])).toBe('ไม่มีงานค้าง');
  });

  it('uses the first line as the preview body or falls back to the calm line', () => {
    expect(chaserPreviewBody(['บรรทัดแรก', 'บรรทัดสอง'])).toBe('บรรทัดแรก');
    expect(chaserPreviewBody([])).toBe(CHASER_EMPTY_LINE);
  });
});
