# SanNgan Frontend — ชุดหน้าจอนำเสนอลูกค้า

เดโมสำหรับนำเสนอลูกค้า (ทดแทน Lark Suite) ทำด้วย Svelte 5 + TypeScript + Tailwind CSS v4
ใช้ **mock data เท่านั้น ไม่มี backend** — รีโหลดหน้าแล้วข้อมูลกลับไปเป็นค่าเริ่มต้น (seed) เสมอ

**เปิดดูเดโม:** https://mikedev115.github.io/SanNgan/

## ความต้องการของเครื่อง

- Node.js >= 20
- pnpm

## เริ่มใช้งาน

```bash
pnpm install     # ติดตั้ง dependencies
pnpm dev         # เปิด dev server
pnpm build       # build ไปที่ dist/
pnpm preview     # เสิร์ฟไฟล์ที่ build แล้ว (ค่าเริ่มต้นพอร์ต 4173)
pnpm test        # รัน unit tests (vitest)
pnpm check       # ตรวจ TypeScript + Svelte (svelte-check)
```

## สิ่งที่มีในเดโม

ครบ 4 บล็อกตาม `docs/project-brief.md`:

1. **Chat & Thread** — Smart Filters ด้านซ้าย (`All (Universe)`, `Unread`, `1:1 Direct`, `@Mentions`, `Threads`), ห้องแชทแผนก (Sale Support, บัญชี, จัดซื้อ, ฝ่ายขาย), เปิด Thread ด้านขวาได้, ส่งข้อความได้
2. **Chat-to-Task + AI Chaser** — สร้างงานจากข้อความ/เธรด, Task Board พร้อม Custom Fields (ผู้รับผิดชอบ, ประเภทเคส, เดดไลน์, สถานะ), แผง AI Chaser แสดงงานเลยกำหนด + ตัวอย่างแจ้งเตือนบนมือถือ
3. **Mini-Base** — ตาราง Transaction + ตาราง Master ซัพพลายเออร์, สลับมุมมองจัดกลุ่มตามซัพพลายเออร์, เปิดรายละเอียดแถวดูไฟล์แนบ (ใบเสนอราคา/รูปภาพ) ในตัวดูไฟล์
4. **LINE Bridge** — ห้องแชทจากกลุ่ม LINE มีหัวข้อ `Bridge เชื่อมต่อ`, ตอบกลับผ่าน Bridge แล้วเห็นสถานะ `กำลังส่งผ่าน Bridge…` → `ส่งผ่าน Bridge แล้ว`

เคสตัวอย่างตามบริบทลูกค้า:

- Sale Support: "ลูกค้าแจ้งเครื่องตัดหญ้ามีปัญหา สตาร์ทไม่ติด ขอเคลม/คืนของ"
- บัญชี: "บิลนี้ทำไมยังไม่เปิดอินวอยซ์" (บิล #B-2291)
- Mini-Base: "Transaction #141" ผูกซัพพลายเออร์ พร้อมใบเสนอราคาและรูปสินค้าตาม Step

## โครงสร้างไฟล์

| ตำแหน่ง | หน้าที่ |
| --- | --- |
| `src/lib/domain/` | types ของข้อมูลทั้งหมด (ไม่มี framework) |
| `src/lib/data/` | mock seed: ห้อง, ข้อความ, เธรด, งาน, ซัพพลายเออร์, ทรานแซกชัน, ไฟล์แนบ |
| `src/lib/state/` | store ข้อมูล (`app.svelte.ts`), การนำทาง (`nav.svelte.ts`), toast (`toast.svelte.ts`) |
| `src/lib/ui/` | โครงแอป (`AppShell.svelte`), design tokens (`tokens.css`), `Toast.svelte` |
| `src/lib/brand/` | `BrandMark.svelte` |
| `src/lib/features/chat/` | แถบตัวกรอง, รายการห้อง, แชท, เธรด, ช่องพิมพ์ข้อความ |
| `src/lib/features/tasks/` | Task Board, การ์ดงาน, รายละเอียดงาน, หน้าต่างสร้างงาน |
| `src/lib/features/chaser/` | แผง AI Chaser, ตัวอย่างแจ้งเตือนมือถือ, ข้อความแจ้งเตือน |
| `src/lib/features/minibase/` | ตาราง Transaction/Master, มุมมองจัดกลุ่ม, รายละเอียดแถว, ตัวดูไฟล์แนบ |
| `src/lib/features/bridge/` | หัวห้อง LINE Bridge, ช่องตอบกลับ, ป้ายสถานะส่งผ่าน Bridge |

## ขนาดหน้าจอที่ตรวจ

- Mobile: `< 768px`
- Tablet: `768–1199px`
- Desktop: `>= 1200px`

ตรวจแล้วที่ขนาด 1440×900, 1024×768, 768×1024 และ 390×844
