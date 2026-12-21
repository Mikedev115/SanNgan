import { describe, expect, it } from 'vitest';
import type { Attachment, TaskStatus } from '../domain/types';
import { CASE_TYPES, TASK_STATUSES, TASK_STATUS_LABEL } from '../domain/types';
import { seedMe, seedPeople } from './people';
import { seedRooms } from './rooms';
import { seedMessages } from './messages';
import { seedThreads } from './threads';
import { seedTasks } from './tasks';
import { seedSuppliers } from './suppliers';
import { seedAttachments } from './attachments';
import { seedTransactions } from './transactions';
import { TASK_FIELD_DEFS } from './customFields';

const NOW_ISO = '2026-12-21T15:00:00+07:00';

function unique(values: string[]): boolean {
  return new Set(values).size === values.length;
}

function allAttachments(): Attachment[] {
  return seedTransactions.flatMap((tx) =>
    tx.steps.flatMap((step) => step.attachments),
  );
}

describe('seed data integrity', () => {
  it('has 9 people across all five departments with มิ้นต์ as me', () => {
    expect(seedPeople).toHaveLength(9);
    expect(unique(seedPeople.map((p) => p.id))).toBe(true);
    expect(seedMe.id).toBe('p-mint');
    expect(seedMe.name).toBe('มิ้นต์');
    expect(seedMe.dept).toBe('sale-support');
    expect(seedPeople.find((p) => p.id === 'p-mint')?.name).toBe('มิ้นต์');
    const depts = new Set(seedPeople.map((p) => p.dept));
    expect(depts).toEqual(
      new Set(['sales', 'purchasing', 'accounting', 'sale-support', 'exec']),
    );
  });

  it('has 9 rooms with dept/direct/line variety and valid members', () => {
    expect(seedRooms).toHaveLength(9);
    expect(unique(seedRooms.map((r) => r.id))).toBe(true);
    expect(seedRooms.filter((r) => r.kind === 'dept')).toHaveLength(4);
    expect(seedRooms.filter((r) => r.kind === 'direct')).toHaveLength(3);
    expect(seedRooms.filter((r) => r.kind === 'line')).toHaveLength(2);

    const deptNames = seedRooms.filter((r) => r.kind === 'dept').map((r) => r.name);
    expect(deptNames).toEqual(['Sale Support', 'บัญชี', 'จัดซื้อ', 'ฝ่ายขาย']);

    const lineRooms = seedRooms.filter((r) => r.kind === 'line');
    expect(lineRooms.map((r) => r.name)).toEqual([
      'LINE · กลุ่มลูกค้าสวนใจ',
      'LINE · กลุ่มลูกค้า บจก. ทรัพย์เจริญ',
    ]);
    expect(lineRooms.map((r) => r.lineMemberCount)).toEqual([8, 12]);

    const personIds = new Set(seedPeople.map((p) => p.id));
    for (const room of seedRooms) {
      expect(room.memberIds.length).toBeGreaterThan(0);
      expect(room.memberIds.every((id) => personIds.has(id))).toBe(true);
      const roomMessages = seedMessages.filter((m) => m.roomId === room.id);
      const latest = roomMessages
        .map((m) => Date.parse(m.at))
        .reduce((a, b) => Math.max(a, b), 0);
      expect(Date.parse(room.lastMessageAt)).toBe(latest);
      expect(Number.isNaN(Date.parse(room.lastMessageAt))).toBe(false);
    }
  });

  it('has unread, mentions and threads across the expected rooms', () => {
    const unreadRooms = seedRooms.filter((r) => r.unreadCount > 0);
    expect(unreadRooms.length).toBeGreaterThanOrEqual(2);
    expect(unreadRooms.some((r) => r.kind === 'direct')).toBe(true);

    const mentionRooms = new Set(
      seedMessages
        .filter((m) => m.mentions?.includes(seedMe.id))
        .map((m) => m.roomId),
    );
    expect(mentionRooms.size).toBeGreaterThanOrEqual(2);

    expect(seedThreads.length).toBeGreaterThanOrEqual(2);
    const threadRooms = new Set(seedThreads.map((t) => t.roomId));
    expect(threadRooms.size).toBeGreaterThanOrEqual(2);
  });

  it('has consistent messages and the three client-case texts', () => {
    expect(unique(seedMessages.map((m) => m.id))).toBe(true);
    const roomIds = new Set(seedRooms.map((r) => r.id));
    const personIds = new Set(seedPeople.map((p) => p.id));

    for (const message of seedMessages) {
      expect(roomIds.has(message.roomId)).toBe(true);
      if (message.source === 'line') {
        expect(message.authorId).toBeUndefined();
        expect(message.authorName ?? '').not.toBe('');
      } else if (message.authorId !== undefined) {
        expect(personIds.has(message.authorId)).toBe(true);
      }
    }

    const texts = seedMessages.map((m) => m.text);
    expect(texts).toContain('ลูกค้าแจ้งเครื่องตัดหญ้าสตาร์ทไม่ติด ขอเคลม/คืนของ');
    expect(texts.some((t) => t.includes('บิลนี้ทำไมยังไม่เปิดอินวอยซ์'))).toBe(true);
    expect(texts.some((t) => t.includes('ส่งของยังคะ'))).toBe(true);
    expect(texts.some((t) => t.includes('ขอใบเสนอราคาใหม่หน่อยครับ'))).toBe(true);

    const lineInbound = seedMessages.filter(
      (m) => m.roomId.startsWith('r-line-') && m.source === 'line',
    );
    expect(lineInbound.length).toBeGreaterThanOrEqual(2);

    const mowerParent = seedMessages.find((m) => m.id === 'm-ss-02');
    expect(mowerParent?.threadId).toBe('t-ss-mower');
    const invoiceParent = seedMessages.find((m) => m.id === 'm-acc-02');
    expect(invoiceParent?.text).toContain('บิลนี้ทำไมยังไม่เปิดอินวอยซ์');
    expect(invoiceParent?.threadId).toBe('t-acc-invoice');
  });

  it('has threads wired to existing parent messages with valid replies', () => {
    expect(unique(seedThreads.map((t) => t.id))).toBe(true);
    const personIds = new Set(seedPeople.map((p) => p.id));
    for (const thread of seedThreads) {
      const parent = seedMessages.find((m) => m.id === thread.messageId);
      expect(parent).toBeDefined();
      expect(parent?.roomId).toBe(thread.roomId);
      expect(parent?.threadId).toBe(thread.id);
      expect(thread.replies.length).toBeGreaterThan(0);
      expect(unique(thread.replies.map((r) => r.id))).toBe(true);
      for (const reply of thread.replies) {
        expect(personIds.has(reply.authorId)).toBe(true);
        expect(Date.parse(reply.at)).toBeGreaterThanOrEqual(Date.parse(parent?.at ?? ''));
      }
    }
  });

  it('has 8 tasks covering all 4 statuses with the two overdue cases', () => {
    expect(seedTasks).toHaveLength(8);
    expect(unique(seedTasks.map((t) => t.id))).toBe(true);
    expect(unique(seedTasks.map((t) => t.code))).toBe(true);

    const personIds = new Set(seedPeople.map((p) => p.id));
    const statuses = new Set(seedTasks.map((t) => t.status));
    expect(statuses).toEqual(new Set(TASK_STATUSES));
    expect(seedTasks.filter((t) => t.status === 'done').length).toBeGreaterThanOrEqual(2);

    for (const task of seedTasks) {
      expect(personIds.has(task.assigneeId)).toBe(true);
      expect((CASE_TYPES as readonly string[]).includes(task.caseType)).toBe(true);
      expect(TASK_STATUS_LABEL[task.status]).toBeTruthy();
      expect(task.comments.every((c) => personIds.has(c.authorId))).toBe(true);
      if (task.sourceMessageId) {
        expect(seedMessages.some((m) => m.id === task.sourceMessageId)).toBe(true);
      }
      if (task.threadId) {
        expect(seedThreads.some((t) => t.id === task.threadId)).toBe(true);
      }
    }

    const ss104 = seedTasks.find((t) => t.code === 'SS-104');
    expect(ss104?.title).toBe('เคลมเครื่องตัดหญ้า สตาร์ทไม่ติด');
    expect(ss104?.assigneeId).toBe('p-nok');
    expect(ss104?.caseType).toBe('เคลม/คืนสินค้า');
    expect(ss104?.threadId).toBe('t-ss-mower');
    expect(ss104?.sourceRoomId).toBe('r-sale-support');

    const acc027 = seedTasks.find((t) => t.code === 'ACC-027');
    expect(acc027?.title).toBe('ตามอินวอยซ์บิล #B-2291');
    expect(acc027?.assigneeId).toBe('p-kan');
    expect(acc027?.caseType).toBe('บิล/อินวอยซ์');
    expect(acc027?.threadId).toBe('t-acc-invoice');

    const overdue = seedTasks
      .filter((t) => t.status !== 'done' && Date.parse(t.dueAt) < Date.parse(NOW_ISO))
      .map((t) => t.code)
      .sort();
    expect(overdue).toEqual(['ACC-027', 'SS-104']);
  });

  it('has 4 suppliers, 8 transactions and a complete #141', () => {
    expect(seedSuppliers).toHaveLength(4);
    expect(seedSuppliers.map((s) => s.name)).toEqual([
      'บจก. ไทยอกรีเทค',
      'บจก. สยามการ์เด้นท์ทูลส์',
      'ร้านพูนทรัพย์การเกษตร',
      'หจก. นครเครื่องมือช่าง',
    ]);
    expect(seedTransactions).toHaveLength(8);

    const supplierIds = new Set(seedSuppliers.map((s) => s.id));
    for (const tx of seedTransactions) {
      expect(supplierIds.has(tx.supplierId)).toBe(true);
    }
    const usedSuppliers = new Set(seedTransactions.map((tx) => tx.supplierId));
    expect(usedSuppliers.size).toBeGreaterThanOrEqual(3);

    const tx141 = seedTransactions.find((tx) => tx.code === '#141');
    expect(tx141?.id).toBe('tx-141');
    expect(tx141?.title).toBe('เครื่องตัดหญ้า 20 คัน');
    expect(tx141?.total).toBe(184500);
    expect(tx141?.supplierId).toBe('sup-thaiagritech');
    expect(tx141?.steps.map((s) => s.label)).toEqual([
      'ขอใบเสนอราคา',
      'ยืนยันราคา',
      'ชำระเงิน',
      'รับสินค้า',
    ]);

    const quotation = tx141?.steps[0].attachments.find((a) => a.kind === 'quotation');
    expect(quotation?.quotation?.docNumber).toBe('QT-2026-041');
    expect(quotation?.quotation?.total).toBe(184500);
    const items = quotation?.quotation?.items ?? [];
    expect(items.reduce((sum, item) => sum + item.amount, 0)).toBe(184500);
    expect(items.every((item) => item.amount === item.qty * item.unitPrice)).toBe(true);

    const receive = tx141?.steps.find((s) => s.label === 'รับสินค้า');
    const receivePhotos = receive?.attachments.filter((a) => a.kind === 'photo') ?? [];
    expect(receivePhotos.length).toBeGreaterThanOrEqual(2);
    expect(receivePhotos.every((a) => (a.photo?.alt ?? '').length > 0)).toBe(true);
  });

  it('has unique attachments consistent with quotations', () => {
    const attached = allAttachments();
    const ids = attached.map((a) => a.id);
    expect(unique(ids)).toBe(true);
    expect(unique(seedAttachments.map((a) => a.id))).toBe(true);
    expect(ids.every((id) => seedAttachments.some((a) => a.id === id))).toBe(true);

    for (const attachment of attached) {
      if (attachment.kind === 'quotation') {
        const q = attachment.quotation;
        expect(q).toBeDefined();
        expect(q?.docNumber ?? '').not.toBe('');
        const sum = q?.items.reduce((acc, item) => acc + item.amount, 0) ?? -1;
        expect(sum).toBe(q?.total);
      } else {
        expect((attachment.photo?.alt ?? '').length).toBeGreaterThan(0);
      }
    }
  });

  it('defines task custom fields covering case types and statuses', () => {
    expect(unique(TASK_FIELD_DEFS.map((f) => f.id))).toBe(true);
    const caseField = TASK_FIELD_DEFS.find((f) => f.id === 'caseType');
    expect(caseField?.options).toEqual([...CASE_TYPES]);
    const statusField = TASK_FIELD_DEFS.find((f) => f.id === 'status');
    expect(statusField?.options).toEqual(
      (TASK_STATUSES as readonly TaskStatus[]).map((s) => TASK_STATUS_LABEL[s]),
    );
  });
});
