import type {
  CreateTaskInput,
  Dept,
  FilterKey,
  Message,
  Person,
  Room,
  RoomView,
  Supplier,
  SupplierGroup,
  Task,
  Thread,
  ThreadReply,
  Transaction,
} from '../domain/types';
import { CASE_TYPES, TASK_STATUSES } from '../domain/types';
import { seedMe, seedPeople } from '../data/people';
import { seedRooms } from '../data/rooms';
import { seedMessages } from '../data/messages';
import { seedThreads } from '../data/threads';
import { seedTasks } from '../data/tasks';
import { seedSuppliers } from '../data/suppliers';
import { seedTransactions } from '../data/transactions';

/** Business "now" for the demo — ISO 8601 string with +07:00 offset. */
export const NOW = '2026-12-21T15:00:00+07:00';

const clone = <T>(value: T): T => structuredClone(value);

// ── Reactive state ──────────────────────────────────────────────────────
export const me: Person = $state<Person>(clone(seedMe));
export const people: Person[] = $state<Person[]>(clone(seedPeople));
export const rooms: Room[] = $state<Room[]>(clone(seedRooms));
export const messages: Message[] = $state<Message[]>(clone(seedMessages));
export const threads: Thread[] = $state<Thread[]>(clone(seedThreads));
export const tasks: Task[] = $state<Task[]>(clone(seedTasks));
export const suppliers: Supplier[] = $state<Supplier[]>(clone(seedSuppliers));
export const transactions: Transaction[] = $state<Transaction[]>(clone(seedTransactions));

// ── Counters & timers ───────────────────────────────────────────────────
let clockTick = 0;
let messageSeq = 0;
let replySeq = 0;
let commentSeq = 0;
let taskCounters = new Map<string, number>();
const bridgeTimers = new Set<ReturnType<typeof setTimeout>>();

const CODE_PREFIX_BY_DEPT: Record<Dept, string> = {
  'sale-support': 'SS',
  accounting: 'ACC',
  purchasing: 'PO',
  sales: 'SL',
  exec: 'TK',
};
const DEFAULT_CODE_PREFIX = 'TK';
const TASK_CODE_RE = /^([A-Z]+)-(\d+)$/;

function initTaskCounters(): void {
  taskCounters = new Map<string, number>();
  for (const task of seedTasks) {
    const match = TASK_CODE_RE.exec(task.code);
    if (!match) continue;
    const prefix = match[1];
    const num = Number(match[2]);
    const current = taskCounters.get(prefix) ?? 0;
    if (num > current) taskCounters.set(prefix, num);
  }
}

initTaskCounters();

// ── Helpers ─────────────────────────────────────────────────────────────
/** Virtual demo clock: each call advances 1 minute from NOW (keeps new items on 21 Dec). */
function nextStamp(): string {
  return new Date(new Date(NOW).getTime() + 60_000 * ++clockTick).toISOString();
}

function requireRoom(roomId: string): Room {
  const room = rooms.find((r) => r.id === roomId);
  if (!room) throw new Error(`Unknown room: ${roomId}`);
  return room;
}

function requireText(value: string, label: string): string {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) throw new Error(`${label} must not be empty`);
  return trimmed;
}

function nextMessageId(): string {
  messageSeq += 1;
  return `m-sent-${messageSeq}`;
}

function nextReplyId(): string {
  replySeq += 1;
  return `tr-new-${replySeq}`;
}

function nextCommentId(): string {
  commentSeq += 1;
  return `tc-new-${commentSeq}`;
}

function codePrefixForRoom(room: Room | undefined): string {
  if (!room?.dept) return DEFAULT_CODE_PREFIX;
  return CODE_PREFIX_BY_DEPT[room.dept] ?? DEFAULT_CODE_PREFIX;
}

function nextTaskCode(prefix: string): string {
  const next = (taskCounters.get(prefix) ?? 0) + 1;
  taskCounters.set(prefix, next);
  return `${prefix}-${String(next).padStart(3, '0')}`;
}

function replaceArray<T>(target: T[], source: T[]): void {
  target.splice(0, target.length, ...clone(source));
}

function codeNumber(code: string): number | null {
  const digits = code.replace(/\D+/g, '');
  if (!digits) return null;
  const value = Number(digits);
  return Number.isFinite(value) ? value : null;
}

function compareCodeDesc(a: Transaction, b: Transaction): number {
  const aNum = codeNumber(a.code);
  const bNum = codeNumber(b.code);
  if (aNum !== null && bNum !== null && aNum !== bNum) return bNum - aNum;
  return b.code.localeCompare(a.code);
}

// ── Chat views & messages ───────────────────────────────────────────────
const FILTER_PREDICATES: Record<FilterKey, (room: RoomView) => boolean> = {
  all: () => true,
  unread: (room) => room.unread,
  direct: (room) => room.kind === 'direct',
  mentions: (room) => room.mentionCount > 0,
  threads: (room) => room.threadCount > 0,
};

export function visibleRooms(filter: FilterKey): RoomView[] {
  const views: RoomView[] = rooms.map((room) => ({
    ...room,
    memberIds: [...room.memberIds],
    unread: room.unreadCount > 0,
    threadCount: threads.filter((thread) => thread.roomId === room.id).length,
    mentionCount: messages.filter(
      (message) => message.roomId === room.id && (message.mentions?.includes(me.id) ?? false),
    ).length,
  }));
  return views
    .filter((room) => FILTER_PREDICATES[filter](room))
    .sort(
      (a, b) =>
        Date.parse(b.lastMessageAt) - Date.parse(a.lastMessageAt) || a.id.localeCompare(b.id),
    );
}

export function messagesOf(roomId: string): Message[] {
  return messages
    .filter((message) => message.roomId === roomId)
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at) || a.id.localeCompare(b.id));
}

export function threadOf(messageId: string): Thread | undefined {
  return threads.find((thread) => thread.messageId === messageId);
}

export function sendMessage(roomId: string, text: string): Message {
  const room = requireRoom(roomId);
  const body = requireText(text, 'Message text');
  const at = nextStamp();
  const message: Message = {
    id: nextMessageId(),
    roomId,
    authorId: me.id,
    source: 'app',
    text: body,
    at,
  };
  messages.push(message);
  room.lastMessageAt = at;
  return messages[messages.length - 1];
}

export function sendThreadReply(messageId: string, text: string): ThreadReply {
  const parent = messages.find((message) => message.id === messageId);
  if (!parent) throw new Error(`Unknown message: ${messageId}`);
  const body = requireText(text, 'Reply text');
  let thread = threads.find((candidate) => candidate.messageId === messageId);
  if (!thread) {
    threads.push({
      id: `t-${messageId}`,
      messageId,
      roomId: parent.roomId,
      replies: [],
    });
    thread = threads[threads.length - 1];
    parent.threadId = thread.id;
  }
  const at = nextStamp();
  const reply: ThreadReply = {
    id: nextReplyId(),
    authorId: me.id,
    text: body,
    at,
  };
  thread.replies.push(reply);
  const room = rooms.find((candidate) => candidate.id === thread.roomId);
  if (room) room.lastMessageAt = at;
  return thread.replies[thread.replies.length - 1];
}

export function markRoomRead(roomId: string): void {
  const room = rooms.find((candidate) => candidate.id === roomId);
  if (room) room.unreadCount = 0;
}

// ── Tasks ───────────────────────────────────────────────────────────────
export function createTaskFromMessage(input: CreateTaskInput): Task {
  const message = messages.find((candidate) => candidate.id === input.messageId);
  if (!message) throw new Error(`Unknown message: ${input.messageId}`);
  const room = rooms.find((candidate) => candidate.id === message.roomId);
  if (!room) throw new Error(`Unknown room for message: ${input.messageId}`);
  const title = requireText(input.title, 'Task title');
  const assignee = people.find((person) => person.id === input.assigneeId);
  if (!assignee) throw new Error(`Unknown assignee: ${input.assigneeId}`);
  if (!(CASE_TYPES as readonly string[]).includes(input.caseType)) {
    throw new Error(`Unknown case type: ${input.caseType}`);
  }
  if (Number.isNaN(Date.parse(input.dueAt))) {
    throw new Error(`Invalid dueAt: ${input.dueAt}`);
  }
  if (input.threadId !== undefined) {
    const explicitThread = threads.find((thread) => thread.id === input.threadId);
    if (!explicitThread) throw new Error(`Unknown thread: ${input.threadId}`);
  }
  const threadId = input.threadId ?? message.threadId ?? undefined;
  const code = nextTaskCode(codePrefixForRoom(room));
  const task: Task = {
    id: `task-${code.toLowerCase()}`,
    code,
    title,
    description: message.text,
    sourceMessageId: message.id,
    sourceRoomId: message.roomId,
    threadId,
    assigneeId: input.assigneeId,
    caseType: input.caseType,
    status: 'todo',
    dueAt: input.dueAt,
    createdAt: nextStamp(),
    comments: [],
  };
  tasks.push(task);
  return tasks[tasks.length - 1];
}

export type TaskPatch = Partial<
  Pick<Task, 'title' | 'status' | 'assigneeId' | 'caseType' | 'dueAt' | 'description'>
>;

export function updateTask(taskId: string, patch: TaskPatch): void {
  const task = tasks.find((candidate) => candidate.id === taskId);
  if (!task) return;
  if (patch.title !== undefined) {
    task.title = requireText(patch.title, 'Task title');
  }
  if (patch.status !== undefined) {
    if (!(TASK_STATUSES as readonly string[]).includes(patch.status)) {
      throw new Error(`Unknown status: ${String(patch.status)}`);
    }
    task.status = patch.status;
  }
  if (patch.assigneeId !== undefined) {
    if (!people.some((person) => person.id === patch.assigneeId)) {
      throw new Error(`Unknown assignee: ${patch.assigneeId}`);
    }
    task.assigneeId = patch.assigneeId;
  }
  if (patch.caseType !== undefined) {
    if (!(CASE_TYPES as readonly string[]).includes(patch.caseType)) {
      throw new Error(`Unknown case type: ${patch.caseType}`);
    }
    task.caseType = patch.caseType;
  }
  if (patch.dueAt !== undefined) {
    if (Number.isNaN(Date.parse(patch.dueAt))) {
      throw new Error(`Invalid dueAt: ${patch.dueAt}`);
    }
    task.dueAt = patch.dueAt;
  }
  if (patch.description !== undefined) {
    task.description = patch.description;
  }
}

export function addTaskComment(taskId: string, text: string): void {
  const task = tasks.find((candidate) => candidate.id === taskId);
  if (!task) return;
  const body = requireText(text, 'Comment text');
  task.comments.push({
    id: nextCommentId(),
    authorId: me.id,
    text: body,
    at: nextStamp(),
  });
}

export function overdueTasks(now: string | Date = NOW): Task[] {
  const nowMs = now instanceof Date ? now.getTime() : Date.parse(now);
  if (Number.isNaN(nowMs)) throw new Error('Invalid date for overdueTasks');
  return tasks
    .filter((task) => task.status !== 'done' && Date.parse(task.dueAt) < nowMs)
    .sort(
      (a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt) || a.code.localeCompare(b.code),
    );
}

// ── Mini-Base (transactions grouped by supplier) ─────────────────────────
export function transactionsGroupedBySupplier(rows: Transaction[] = transactions): SupplierGroup[] {
  const bySupplier = new Map<string, Transaction[]>();
  for (const tx of rows) {
    const rows = bySupplier.get(tx.supplierId);
    if (rows) rows.push(tx);
    else bySupplier.set(tx.supplierId, [tx]);
  }
  const groups: SupplierGroup[] = [];
  for (const supplier of suppliers) {
    const rows = bySupplier.get(supplier.id);
    if (!rows || rows.length === 0) continue;
    rows.sort(compareCodeDesc);
    groups.push({
      supplier,
      rows,
      total: rows.reduce((sum, row) => sum + row.total, 0),
    });
  }
  groups.sort((a, b) => a.supplier.name.localeCompare(b.supplier.name, 'th'));
  return groups;
}

export function updateTransactionSupplier(txId: string, supplierId: string): void {
  const tx = transactions.find((candidate) => candidate.id === txId);
  if (!tx) return;
  if (!suppliers.some((supplier) => supplier.id === supplierId)) {
    throw new Error(`Unknown supplier: ${supplierId}`);
  }
  tx.supplierId = supplierId;
}

// ── LINE bridge (mock outbound) ──────────────────────────────────────────
export function sendBridgeReply(roomId: string, text: string): void {
  const room = requireRoom(roomId);
  const body = requireText(text, 'Message text');
  const at = nextStamp();
  const message: Message = {
    id: nextMessageId(),
    roomId,
    authorId: me.id,
    source: 'app',
    text: body,
    at,
    bridgeStatus: 'sending',
  };
  messages.push(message);
  room.lastMessageAt = at;
  const messageId = message.id;
  const timer = setTimeout(() => {
    bridgeTimers.delete(timer);
    const target = messages.find((candidate) => candidate.id === messageId);
    if (target) target.bridgeStatus = 'sent';
  }, 800);
  bridgeTimers.add(timer);
}

// ── Reset ────────────────────────────────────────────────────────────────
export function resetStore(): void {
  for (const timer of bridgeTimers) clearTimeout(timer);
  bridgeTimers.clear();
  replaceArray(people, seedPeople);
  replaceArray(rooms, seedRooms);
  replaceArray(messages, seedMessages);
  replaceArray(threads, seedThreads);
  replaceArray(tasks, seedTasks);
  replaceArray(suppliers, seedSuppliers);
  replaceArray(transactions, seedTransactions);
  Object.assign(me, clone(seedMe));
  clockTick = 0;
  messageSeq = 0;
  replySeq = 0;
  commentSeq = 0;
  initTaskCounters();
}
