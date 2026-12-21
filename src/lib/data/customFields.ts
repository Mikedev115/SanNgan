import type { CustomFieldDef } from '../domain/types';
import { CASE_TYPES, TASK_STATUSES, TASK_STATUS_LABEL } from '../domain/types';

export const TASK_FIELD_DEFS: CustomFieldDef[] = [
  {
    id: 'status',
    label: 'สถานะ',
    type: 'status',
    options: TASK_STATUSES.map((status) => TASK_STATUS_LABEL[status]),
    required: true,
  },
  {
    id: 'assigneeId',
    label: 'ผู้รับผิดชอบ',
    type: 'person',
    required: true,
  },
  {
    id: 'caseType',
    label: 'ประเภทเคส',
    type: 'select',
    options: [...CASE_TYPES],
    required: true,
  },
  {
    id: 'dueAt',
    label: 'กำหนดส่ง',
    type: 'date',
    required: true,
  },
  {
    id: 'description',
    label: 'รายละเอียด',
    type: 'text',
  },
];
