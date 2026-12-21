import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  NOW,
  addTaskComment,
  createTaskFromMessage,
  markRoomRead,
  me,
  messages,
  messagesOf,
  overdueTasks,
  people,
  resetStore,
  rooms,
  sendBridgeReply,
  sendMessage,
  sendThreadReply,
  tasks,
  threadOf,
  transactionsGroupedBySupplier,
  updateTask,
  updateTransactionSupplier,
  visibleRooms,
} from './app.svelte';
import { seedTransactions } from '../data/transactions';

beforeEach(() => {
  resetStore();
});

afterEach(() => {
  resetStore();
  vi.useRealTimers();
});

describe('visibleRooms', () => {
  it("'all' returns every room sorted by lastMessageAt desc", () => {
    const view = visibleRooms('all');
    expect(view.map((r) => r.id)).toEqual([
      'r-line-suanjai',
      'r-sale-support',
      'r-sales',
      'r-dm-nok',
      'r-accounting',
      'r-line-sapcharoen',
      'r-dm-ek',
      'r-purchasing',
      'r-dm-ton',
    ]);
    const times = view.map((r) => Date.parse(r.lastMessageAt));
    expect(times).toEqual([...times].sort((a, b) => b - a));
    for (const room of view) {
      expect(room.unread).toBe(room.unreadCount > 0);
      expect(room.memberIds.length).toBeGreaterThan(0);
    }
  });

  it("'unread' returns only rooms with unreadCount > 0", () => {
    const view = visibleRooms('unread');
    expect(view.map((r) => r.id)).toEqual([
      'r-line-suanjai',
      'r-sale-support',
      'r-sales',
      'r-dm-nok',
      'r-accounting',
      'r-line-sapcharoen',
    ]);
    expect(view.every((r) => r.unread)).toBe(true);
    expect(view.some((r) => r.kind === 'direct')).toBe(true);
  });

  it("'direct' returns only direct rooms", () => {
    const view = visibleRooms('direct');
    expect(view.map((r) => r.id)).toEqual(['r-dm-nok', 'r-dm-ek', 'r-dm-ton']);
    expect(view.every((r) => r.kind === 'direct')).toBe(true);
  });

  it("'mentions' returns rooms containing messages that mention me", () => {
    const view = visibleRooms('mentions');
    expect(view.map((r) => r.id)).toEqual([
      'r-sale-support',
      'r-sales',
      'r-accounting',
    ]);
    expect(view.every((r) => r.mentionCount > 0)).toBe(true);
    expect(view.map((r) => r.mentionCount)).toEqual([1, 1, 1]);
  });

  it("'threads' returns rooms with at least one thread", () => {
    const view = visibleRooms('threads');
    expect(view.map((r) => r.id)).toEqual([
      'r-sale-support',
      'r-accounting',
      'r-purchasing',
    ]);
    expect(view.map((r) => r.threadCount)).toEqual([1, 1, 1]);
  });

  it('markRoomRead clears unread and removes the room from unread filter', () => {
    markRoomRead('r-sale-support');
    expect(rooms.find((r) => r.id === 'r-sale-support')?.unreadCount).toBe(0);
    expect(visibleRooms('unread').map((r) => r.id)).not.toContain('r-sale-support');
    markRoomRead('r-not-a-room');
  });
});

describe('messages and threads', () => {
  it('messagesOf returns room messages in ascending time order', () => {
    const list = messagesOf('r-sale-support');
    expect(list.map((m) => m.id)).toEqual([
      'm-ss-01',
      'm-ss-02',
      'm-ss-03',
      'm-ss-04',
      'm-ss-05',
      'm-ss-06',
    ]);
    expect(list[1].threadId).toBe('t-ss-mower');
    expect(list[1].text).toBe('ลูกค้าแจ้งเครื่องตัดหญ้าสตาร์ทไม่ติด ขอเคลม/คืนของ');
    expect(messagesOf('r-unknown')).toEqual([]);
  });

  it('sendMessage appends a message from me and bumps room lastMessageAt', () => {
    const before = messagesOf('r-sales').length;
    const sent = sendMessage('r-sales', '  ทดสอบส่งข้อความ  ');
    expect(sent.authorId).toBe(me.id);
    expect(sent.source).toBe('app');
    expect(sent.text).toBe('ทดสอบส่งข้อความ');
    expect(Number.isNaN(Date.parse(sent.at))).toBe(false);
    expect(messagesOf('r-sales')).toHaveLength(before + 1);
    expect(messagesOf('r-sales').some((m) => m.id === sent.id)).toBe(true);
    expect(rooms.find((r) => r.id === 'r-sales')?.lastMessageAt).toBe(sent.at);
    expect(messages.some((m) => m.id === sent.id)).toBe(true);
  });

  it('sendMessage rejects unknown rooms and empty text', () => {
    expect(() => sendMessage('r-unknown', 'สวัสดี')).toThrow();
    expect(() => sendMessage('r-sales', '   ')).toThrow();
  });

  it('threadOf and sendThreadReply update an existing thread', () => {
    const thread = threadOf('m-ss-02');
    expect(thread?.id).toBe('t-ss-mower');
    expect(threadOf('m-ss-01')).toBeUndefined();

    const before = thread?.replies.length ?? 0;
    const reply = sendThreadReply('m-ss-02', 'อัปเดตสถานะล่าสุดค่ะ');
    expect(reply.authorId).toBe(me.id);
    expect(reply.text).toBe('อัปเดตสถานะล่าสุดค่ะ');
    expect(threadOf('m-ss-02')?.replies).toHaveLength(before + 1);
    expect(threadOf('m-ss-02')?.replies.at(-1)?.id).toBe(reply.id);
    expect(rooms.find((r) => r.id === 'r-sale-support')?.lastMessageAt).toBe(reply.at);
  });

  it('sendThreadReply starts a new thread when the message has none', () => {
    expect(threadOf('m-ss-01')).toBeUndefined();
    const reply = sendThreadReply('m-ss-01', 'เริ่มเธรดใหม่จากข้อความนี้');
    const created = threadOf('m-ss-01');
    expect(created).toBeDefined();
    expect(created?.roomId).toBe('r-sale-support');
    expect(created?.replies.map((r) => r.id)).toEqual([reply.id]);
    expect(visibleRooms('threads').find((r) => r.id === 'r-sale-support')?.threadCount).toBe(2);
  });

  it('sendThreadReply rejects unknown messages and empty text', () => {
    expect(() => sendThreadReply('m-nope', 'ข้อความ')).toThrow();
    expect(() => sendThreadReply('m-ss-02', '  ')).toThrow();
  });

  it('resetStore restores every seeded slice', () => {
    sendMessage('r-sales', 'ชั่วคราว');
    markRoomRead('r-sale-support');
    createTaskFromMessage({
      messageId: 'm-ss-04',
      title: 'งานชั่วคราว',
      assigneeId: 'p-mint',
      caseType: 'อื่น ๆ',
      dueAt: '2026-12-22T10:00:00+07:00',
    });
    addTaskComment('task-ss-104', 'คอมเมนต์ชั่วคราว');
    resetStore();
    expect(rooms.find((r) => r.id === 'r-sale-support')?.unreadCount).toBe(3);
    expect(messagesOf('r-sale-support')).toHaveLength(6);
    expect(tasks).toHaveLength(8);
    expect(people).toHaveLength(9);
    expect(visibleRooms('all')).toHaveLength(9);
  });
});

describe('createTaskFromMessage', () => {
  const baseInput = {
    messageId: 'm-ss-04',
    title: 'ตามเคสเคลมเครื่องตัดหญ้า',
    assigneeId: 'p-mint',
    caseType: 'เคลม/คืนสินค้า',
    dueAt: '2026-12-22T12:00:00+07:00',
  };

  it('adds a task linked to the source message and room', () => {
    const created = createTaskFromMessage(baseInput);
    expect(created.code).toBe('SS-105');
    expect(created.id).toBe('task-ss-105');
    expect(created.title).toBe(baseInput.title);
    expect(created.description).toBe(
      '@มิ้นต์ ช่วยเปิดเคสในระบบให้ด้วยนะคะ เดี๋ยวรวมยอดเคลมส่งกลับให้ไทยอกรีเทค',
    );
    expect(created.sourceMessageId).toBe('m-ss-04');
    expect(created.sourceRoomId).toBe('r-sale-support');
    expect(created.threadId).toBeUndefined();
    expect(created.assigneeId).toBe('p-mint');
    expect(created.caseType).toBe('เคลม/คืนสินค้า');
    expect(created.status).toBe('todo');
    expect(created.dueAt).toBe(baseInput.dueAt);
    expect(created.comments).toEqual([]);
    expect(Number.isNaN(Date.parse(created.createdAt))).toBe(false);
    expect(tasks).toHaveLength(9);
    expect(tasks).toContain(created);
    expect(tasks.find((t) => t.id === 'task-ss-105')?.code).toBe('SS-105');
  });

  it('increments the code counter per prefix', () => {
    const first = createTaskFromMessage(baseInput);
    const second = createTaskFromMessage({ ...baseInput, messageId: 'm-ss-03' });
    expect(first.code).toBe('SS-105');
    expect(second.code).toBe('SS-106');
    expect(tasks).toHaveLength(10);
  });

  it('derives the prefix from the room department and defaults to TK', () => {
    const acc = createTaskFromMessage({ ...baseInput, messageId: 'm-acc-05' });
    const po = createTaskFromMessage({ ...baseInput, messageId: 'm-po-01' });
    const sl = createTaskFromMessage({ ...baseInput, messageId: 'm-sl-04' });
    const line = createTaskFromMessage({ ...baseInput, messageId: 'm-lsj-03' });
    const dm = createTaskFromMessage({ ...baseInput, messageId: 'm-dmn-01' });
    expect(acc.code).toBe('ACC-028');
    expect(po.code).toBe('PO-032');
    expect(sl.code).toBe('SL-019');
    expect(line.code).toBe('TK-001');
    expect(dm.code).toBe('TK-002');
    expect(line.sourceRoomId).toBe('r-line-suanjai');
  });

  it('auto-links the thread of the source message when present', () => {
    const created = createTaskFromMessage({ ...baseInput, messageId: 'm-ss-02' });
    expect(created.code).toBe('SS-105');
    expect(created.threadId).toBe('t-ss-mower');
    expect(created.sourceMessageId).toBe('m-ss-02');
  });

  it('rejects invalid input', () => {
    expect(() => createTaskFromMessage({ ...baseInput, messageId: 'm-nope' })).toThrow();
    expect(() => createTaskFromMessage({ ...baseInput, title: '  ' })).toThrow();
    expect(() => createTaskFromMessage({ ...baseInput, assigneeId: 'p-nope' })).toThrow();
    expect(() => createTaskFromMessage({ ...baseInput, caseType: 'ไม่定義' })).toThrow();
    expect(() => createTaskFromMessage({ ...baseInput, dueAt: 'not-a-date' })).toThrow();
    expect(() => createTaskFromMessage({ ...baseInput, threadId: 't-nope' })).toThrow();
    expect(tasks).toHaveLength(8);
  });

  it('updateTask patches fields and ignores unknown ids', () => {
    updateTask('task-ss-104', {
      title: 'เคลมเครื่องตัดหญ้า (อัปเดต)',
      status: 'done',
      assigneeId: 'p-mint',
      caseType: 'อื่น ๆ',
      dueAt: '2026-12-23T09:00:00+07:00',
      description: 'รายละเอียดใหม่',
    });
    const updated = tasks.find((t) => t.id === 'task-ss-104');
    expect(updated?.title).toBe('เคลมเครื่องตัดหญ้า (อัปเดต)');
    expect(updated?.status).toBe('done');
    expect(updated?.assigneeId).toBe('p-mint');
    expect(updated?.caseType).toBe('อื่น ๆ');
    expect(updated?.dueAt).toBe('2026-12-23T09:00:00+07:00');
    expect(updated?.description).toBe('รายละเอียดใหม่');

    const snapshot = JSON.stringify(tasks);
    updateTask('task-nope', { status: 'done' });
    expect(JSON.stringify(tasks)).toBe(snapshot);

    expect(() => updateTask('task-ss-104', { status: 'nope' as never })).toThrow();
    expect(() => updateTask('task-ss-104', { assigneeId: 'p-nope' })).toThrow();
    expect(() => updateTask('task-ss-104', { title: ' ' })).toThrow();
  });

  it('addTaskComment appends a comment from me', () => {
    addTaskComment('task-ss-104', 'ตามอะไหล่กับศูนย์แล้ว');
    const task = tasks.find((t) => t.id === 'task-ss-104');
    expect(task?.comments).toHaveLength(3);
    const last = task?.comments.at(-1);
    expect(last?.authorId).toBe(me.id);
    expect(last?.text).toBe('ตามอะไหล่กับศูนย์แล้ว');

    const snapshot = JSON.stringify(tasks);
    addTaskComment('task-nope', 'ไม่มีงานนี้');
    expect(JSON.stringify(tasks)).toBe(snapshot);
    expect(() => addTaskComment('task-ss-104', '   ')).toThrow();
  });
});

describe('overdueTasks', () => {
  it('returns only not-done tasks past due, sorted by dueAt asc', () => {
    const overdue = overdueTasks();
    expect(overdue.map((t) => t.code)).toEqual(['ACC-027', 'SS-104']);
    expect(overdue.every((t) => t.status !== 'done')).toBe(true);
    expect(overdue.every((t) => Date.parse(t.dueAt) < Date.parse(NOW))).toBe(true);
    expect(overdue[0].assigneeId).toBe('p-kan');
    expect(overdue[1].assigneeId).toBe('p-nok');
  });

  it('honours a custom now and excludes tasks moved to done', () => {
    expect(overdueTasks('2026-12-21T09:00:00+07:00')).toEqual([]);
    expect(overdueTasks(new Date('2026-12-21T13:00:00+07:00')).map((t) => t.code)).toEqual([
      'ACC-027',
      'SS-104',
    ]);
    updateTask('task-ss-104', { status: 'done' });
    expect(overdueTasks().map((t) => t.code)).toEqual(['ACC-027']);
    expect(() => overdueTasks('bad-date')).toThrow();
  });
});

describe('transactionsGroupedBySupplier', () => {
  it('groups all transactions by supplier with sorted rows and totals', () => {
    const groups = transactionsGroupedBySupplier();
    expect(groups.length).toBeGreaterThanOrEqual(3);
    expect(groups).toHaveLength(4);

    const names = groups.map((g) => g.supplier.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'th')));

    const grandTotal = groups.reduce((sum, g) => sum + g.total, 0);
    const expectedTotal = seedTransactions.reduce((sum, tx) => sum + tx.total, 0);
    expect(grandTotal).toBe(expectedTotal);
    expect(grandTotal).toBe(299530);

    for (const group of groups) {
      const rowSum = group.rows.reduce((sum, row) => sum + row.total, 0);
      expect(group.total).toBe(rowSum);
      const codes = group.rows.map((row) => row.code);
      expect(codes).toEqual([...codes].sort((a, b) => b.localeCompare(a)));
      expect(group.rows.every((row) => row.supplierId === group.supplier.id)).toBe(true);
    }
  });

  it('keeps #141 in its supplier group with quotation and photos', () => {
    const groups = transactionsGroupedBySupplier();
    const group = groups.find((g) => g.supplier.id === 'sup-thaiagritech');
    expect(group?.supplier.name).toBe('บจก. ไทยอกรีเทค');
    expect(group?.rows.map((r) => r.code)).toEqual(['#141', '#135']);

    const tx = group?.rows[0];
    expect(tx?.id).toBe('tx-141');
    expect(tx?.title).toBe('เครื่องตัดหญ้า 20 คัน');
    expect(tx?.total).toBe(184500);
    expect(tx?.steps.map((s) => s.label)).toEqual([
      'ขอใบเสนอราคา',
      'ยืนยันราคา',
      'ชำระเงิน',
      'รับสินค้า',
    ]);

    const quotationStep = tx?.steps.find((s) => s.label === 'ขอใบเสนอราคา');
    const quotationAttachment = quotationStep?.attachments.find((a) => a.kind === 'quotation');
    expect(quotationAttachment?.quotation?.docNumber).toBe('QT-2026-041');
    expect(quotationAttachment?.quotation?.total).toBe(184500);
    const items = quotationAttachment?.quotation?.items ?? [];
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item.amount).toBe(item.qty * item.unitPrice);
    }
    expect(items.reduce((sum, item) => sum + item.amount, 0)).toBe(184500);

    const receiveStep = tx?.steps.find((s) => s.label === 'รับสินค้า');
    const photos = receiveStep?.attachments.filter((a) => a.kind === 'photo') ?? [];
    expect(photos.length).toBeGreaterThanOrEqual(2);
  });

  it('updateTransactionSupplier moves a row between groups', () => {
    updateTransactionSupplier('tx-136', 'sup-thaiagritech');
    const groups = transactionsGroupedBySupplier();
    expect(groups).toHaveLength(3);
    expect(groups.some((g) => g.supplier.id === 'sup-nakhon')).toBe(false);

    const target = groups.find((g) => g.supplier.id === 'sup-thaiagritech');
    expect(target?.rows.map((r) => r.code)).toEqual(['#141', '#136', '#135']);
    expect(target?.total).toBe(184500 + 9900 + 39500);

    const snapshot = JSON.stringify(groups.map((g) => g.rows.map((r) => r.id)));
    updateTransactionSupplier('tx-nope', 'sup-nakhon');
    expect(JSON.stringify(groups.map((g) => g.rows.map((r) => r.id)))).toBe(snapshot);

    expect(() => updateTransactionSupplier('tx-136', 'sup-nope')).toThrow();
  });
});

describe('sendBridgeReply', () => {
  it('adds a sending message that flips to sent after 800ms', () => {
    vi.useFakeTimers();
    const before = messagesOf('r-line-suanjai').length;

    sendBridgeReply('r-line-suanjai', 'แจ้งกำหนดส่งแล้วนะคะ');
    const sent = messagesOf('r-line-suanjai').at(-1);
    expect(messagesOf('r-line-suanjai')).toHaveLength(before + 1);
    expect(sent?.authorId).toBe(me.id);
    expect(sent?.source).toBe('app');
    expect(sent?.text).toBe('แจ้งกำหนดส่งแล้วนะคะ');
    expect(sent?.bridgeStatus).toBe('sending');
    expect(rooms.find((r) => r.id === 'r-line-suanjai')?.lastMessageAt).toBe(sent?.at);

    vi.advanceTimersByTime(799);
    expect(sent?.bridgeStatus).toBe('sending');

    vi.advanceTimersByTime(1);
    expect(sent?.bridgeStatus).toBe('sent');
    expect(messages.find((m) => m.id === sent?.id)?.bridgeStatus).toBe('sent');
  });

  it('rejects unknown rooms and empty text without scheduling', () => {
    vi.useFakeTimers();
    expect(() => sendBridgeReply('r-unknown', 'สวัสดี')).toThrow();
    expect(() => sendBridgeReply('r-line-suanjai', '   ')).toThrow();
    expect(vi.getTimerCount()).toBe(0);
  });
});
