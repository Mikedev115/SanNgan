// Domain types for SanNgan — pure TypeScript, no framework imports.

export type Dept = 'sales' | 'purchasing' | 'accounting' | 'sale-support' | 'exec';

export type ViewKey = 'chat' | 'tasks' | 'minibase';
export type FilterKey = 'all' | 'unread' | 'direct' | 'mentions' | 'threads';

export interface Person {
  id: string;
  name: string;
  role: string;
  dept: Dept;
  color?: string;
}

export type RoomKind = 'dept' | 'direct' | 'group' | 'line';

export interface Room {
  id: string;
  name: string;
  kind: RoomKind;
  dept?: Dept;
  memberIds: string[];
  lastMessageAt: string;
  unreadCount: number;
  lineMemberCount?: number;
}

export type MessageSource = 'app' | 'line';
export type BridgeStatus = 'sending' | 'sent';

export interface Message {
  id: string;
  roomId: string;
  /** Internal author (Person.id). Absent for external LINE messages. */
  authorId?: string;
  /** Display name of an external LINE sender (when authorId is absent). */
  authorName?: string;
  source?: MessageSource;
  text: string;
  at: string;
  mentions?: string[];
  /** Thread attached to this message (parent messages only). */
  threadId?: string | null;
  bridgeStatus?: BridgeStatus;
}

export interface ThreadReply {
  id: string;
  authorId: string;
  text: string;
  at: string;
}

export interface Thread {
  id: string;
  messageId: string;
  roomId: string;
  replies: ThreadReply[];
}

export type TaskStatus = 'todo' | 'doing' | 'waiting' | 'done';

export interface TaskComment {
  id: string;
  authorId: string;
  text: string;
  at: string;
}

export interface Task {
  id: string;
  code: string;
  title: string;
  description?: string;
  sourceMessageId?: string;
  sourceRoomId?: string;
  threadId?: string;
  assigneeId: string;
  caseType: string;
  status: TaskStatus;
  dueAt: string;
  createdAt: string;
  comments: TaskComment[];
}

export interface CreateTaskInput {
  messageId: string;
  threadId?: string;
  title: string;
  assigneeId: string;
  caseType: string;
  dueAt: string;
}

export const CASE_TYPES = [
  'เคลม/คืนสินค้า',
  'บิล/อินวอยซ์',
  'ติดตามจัดซื้อ',
  'อื่น ๆ',
] as const;

export type CaseType = (typeof CASE_TYPES)[number];

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'รอรับ',
  doing: 'กำลังทำ',
  waiting: 'รอลูกค้า',
  done: 'เสร็จแล้ว',
};

export const TASK_STATUSES: readonly TaskStatus[] = ['todo', 'doing', 'waiting', 'done'];

export type CustomFieldType = 'text' | 'select' | 'person' | 'date' | 'status';

export interface CustomFieldDef {
  id: string;
  label: string;
  type: CustomFieldType;
  options?: readonly string[];
  required?: boolean;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  contactName: string;
  phone: string;
  category?: string;
}

export interface QuotationItem {
  name: string;
  qty: number;
  unitPrice: number;
  amount: number;
}

export interface QuotationData {
  docNumber: string;
  date: string;
  seller: string;
  customer: string;
  items: QuotationItem[];
  total: number;
}

export interface Attachment {
  id: string;
  name: string;
  kind: 'quotation' | 'photo';
  sizeLabel?: string;
  caption?: string;
  quotation?: QuotationData;
  photo?: { alt: string };
}

export interface TransactionStep {
  label: string;
  date?: string;
  attachments: Attachment[];
}

export interface Transaction {
  id: string;
  code: string;
  date: string;
  title: string;
  supplierId: string;
  status: string;
  total: number;
  steps: TransactionStep[];
}

export interface RoomView extends Room {
  unread: boolean;
  threadCount: number;
  mentionCount: number;
}

export interface SupplierGroup {
  supplier: Supplier;
  rows: Transaction[];
  total: number;
}
