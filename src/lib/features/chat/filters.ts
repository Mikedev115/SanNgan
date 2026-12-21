import type { FilterKey } from '../../domain/types';

export interface FilterOption {
  key: FilterKey;
  label: string;
  title: string;
  hint: string;
}

export const FILTER_OPTIONS: readonly FilterOption[] = [
  { key: 'all', label: 'ทั้งหมด', title: 'All (Universe)', hint: 'ทุกห้องแชทที่คุณเข้าร่วม' },
  { key: 'unread', label: 'ยังไม่อ่าน', title: 'Unread', hint: 'ห้องที่มีข้อความยังไม่ได้อ่าน' },
  { key: 'direct', label: 'แชท 1:1', title: '1:1 Direct', hint: 'แชทส่วนตัวแบบตัวต่อตัว' },
  { key: 'mentions', label: '@กล่าวถึง', title: '@Mentions', hint: 'ข้อความที่มีคน @ ถึงคุณ' },
  { key: 'threads', label: 'เธรด', title: 'Threads', hint: 'ห้องที่มีเธรดตอบกลับอยู่' },
];
