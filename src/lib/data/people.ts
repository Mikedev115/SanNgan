import type { Person } from '../domain/types';

export const seedMe: Person = {
  id: 'p-mint',
  name: 'มิ้นต์',
  role: 'Sale Support',
  dept: 'sale-support',
  color: '#0e6b52',
};

export const seedPeople: Person[] = [
  {
    id: 'p-ek',
    name: 'เอก',
    role: 'หัวหน้าฝ่ายขาย',
    dept: 'sales',
    color: '#1d4ed8',
  },
  {
    id: 'p-won',
    name: 'วร',
    role: 'ฝ่ายขาย',
    dept: 'sales',
    color: '#0369a1',
  },
  {
    id: 'p-ton',
    name: 'ต้น',
    role: 'หัวหน้าจัดซื้อ',
    dept: 'purchasing',
    color: '#b45309',
  },
  {
    id: 'p-pui',
    name: 'ปุ้ย',
    role: 'จัดซื้อ',
    dept: 'purchasing',
    color: '#c2410c',
  },
  {
    id: 'p-kan',
    name: 'กานต์',
    role: 'หัวหน้าบัญชี',
    dept: 'accounting',
    color: '#6d28d9',
  },
  {
    id: 'p-fon',
    name: 'ฝน',
    role: 'บัญชี',
    dept: 'accounting',
    color: '#9333ea',
  },
  seedMe,
  {
    id: 'p-nok',
    name: 'นก',
    role: 'Sale Support',
    dept: 'sale-support',
    color: '#be123c',
  },
  {
    id: 'p-thai',
    name: 'ไทย',
    role: 'ผู้บริหาร (เจ้าของกิจการ)',
    dept: 'exec',
    color: '#1b241f',
  },
];
