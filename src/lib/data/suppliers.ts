import type { Supplier } from '../domain/types';

export const seedSuppliers: Supplier[] = [
  {
    id: 'sup-thaiagritech',
    code: 'SUP-001',
    name: 'บจก. ไทยอกรีเทค',
    contactName: 'คุณสมศักดิ์ ใจดี',
    phone: '02-713-4520',
    category: 'เครื่องจักรเกษตร',
  },
  {
    id: 'sup-siamgarden',
    code: 'SUP-002',
    name: 'บจก. สยามการ์เด้นท์ทูลส์',
    contactName: 'คุณปิยะดา แสงทอง',
    phone: '02-874-1190',
    category: 'เครื่องมือช่างและอุปกรณ์สวน',
  },
  {
    id: 'sup-phoonsup',
    code: 'SUP-003',
    name: 'ร้านพูนทรัพย์การเกษตร',
    contactName: 'คุณพูนทรัพย์ วงศ์ไทย',
    phone: '081-556-2847',
    category: 'อะไหล่และอุปกรณ์การเกษตร',
  },
  {
    id: 'sup-nakhon',
    code: 'SUP-004',
    name: 'หจก. นครเครื่องมือช่าง',
    contactName: 'คุณธนกร นครชัย',
    phone: '044-312-788',
    category: 'เครื่องมือช่าง',
  },
];
