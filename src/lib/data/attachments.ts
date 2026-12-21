import type { Attachment } from '../domain/types';

export const attQuotation141: Attachment = {
  id: 'att-141-qt',
  name: 'QT-2026-041.pdf',
  kind: 'quotation',
  sizeLabel: '248 KB',
  caption: 'ใบเสนอราคาเครื่องตัดหญ้า 20 คัน',
  quotation: {
    docNumber: 'QT-2026-041',
    date: '2026-12-14',
    seller: 'บจก. ไทยอกรีเทค',
    customer: 'บริษัท สยามพาณิชย์ จำกัด',
    items: [
      {
        name: 'เครื่องตัดหญ้าเบนซิน รุ่น TG-430',
        qty: 20,
        unitPrice: 8950,
        amount: 179000,
      },
      {
        name: 'น้ำมันเครื่อง 2T ขนาด 1 ลิตร',
        qty: 5,
        unitPrice: 300,
        amount: 1500,
      },
      {
        name: 'ใบมีดตัดหญ้าแบบเชือก (ชุดสำรอง)',
        qty: 10,
        unitPrice: 400,
        amount: 4000,
      },
    ],
    total: 184500,
  },
};

export const attTransfer141: Attachment = {
  id: 'att-141-transfer',
  name: 'transfer-slip-141.jpg',
  kind: 'photo',
  sizeLabel: '412 KB',
  caption: 'สลิปโอนเงินชำระยอด 184,500 บาท',
  photo: { alt: 'สลิปโอนเงินธนาคารยอด 184,500 บาท ให้ บจก. ไทยอกรีเทค' },
};

export const attPhoto141a: Attachment = {
  id: 'att-141-photo-01',
  name: 'delivery-141-01.jpg',
  kind: 'photo',
  sizeLabel: '1.8 MB',
  caption: 'เครื่องตัดหญ้า 20 คันถึงคลังสินค้า',
  photo: { alt: 'เครื่องตัดหญ้า 20 คันเรียงบนพาเลทหน้าคลังสินค้า' },
};

export const attPhoto141b: Attachment = {
  id: 'att-141-photo-02',
  name: 'delivery-141-02.jpg',
  kind: 'photo',
  sizeLabel: '2.1 MB',
  caption: 'ตรวจสอบซีลกล่องและใบส่งของ',
  photo: { alt: 'ป้ายใบส่งของติดอยู่บนกล่องเครื่องตัดหญ้า' },
};

export const attQuotation139: Attachment = {
  id: 'att-139-qt',
  name: 'QT-2026-038.pdf',
  kind: 'quotation',
  sizeLabel: '196 KB',
  caption: 'ใบเสนอราคาเครื่องพ่นยาแรงดันสูง 10 เครื่อง',
  quotation: {
    docNumber: 'QT-2026-038',
    date: '2026-12-15',
    seller: 'บจก. สยามการ์เด้นท์ทูลส์',
    customer: 'บริษัท สยามพาณิชย์ จำกัด',
    items: [
      {
        name: 'เครื่องพ่นยาแรงดันสูง รุ่น SG-16',
        qty: 10,
        unitPrice: 3500,
        amount: 35000,
      },
      {
        name: 'หัวฉีดทองเหลือง (อะไหล่)',
        qty: 10,
        unitPrice: 350,
        amount: 3500,
      },
    ],
    total: 38500,
  },
};

export const attPhoto138: Attachment = {
  id: 'att-138-photo-01',
  name: 'spare-parts-138.jpg',
  kind: 'photo',
  sizeLabel: '1.2 MB',
  caption: 'อะไหล่เครื่องตัดหญ้าครบตามรายการ',
  photo: { alt: 'อะไหล่เครื่องตัดหญ้าวางเรียงในกล่องพลาสติก' },
};

export const attQuotation136: Attachment = {
  id: 'att-136-qt',
  name: 'QT-2026-045.pdf',
  kind: 'quotation',
  sizeLabel: '180 KB',
  caption: 'ใบเสนอราคาประแจลม 6 ตัว',
  quotation: {
    docNumber: 'QT-2026-045',
    date: '2026-12-18',
    seller: 'หจก. นครเครื่องมือช่าง',
    customer: 'บริษัท สยามพาณิชย์ จำกัด',
    items: [
      {
        name: 'ประแจลม 1/2 นิ้ว รุ่น NC-212',
        qty: 6,
        unitPrice: 1650,
        amount: 9900,
      },
    ],
    total: 9900,
  },
};

export const seedAttachments: Attachment[] = [
  attQuotation141,
  attTransfer141,
  attPhoto141a,
  attPhoto141b,
  attQuotation139,
  attPhoto138,
  attQuotation136,
];
