# Stockly — Frontend

หน้าเว็บของ **Stockly** ระบบจัดการสต็อกสินค้าแบบหลายคลัง มีแผนที่กรุงเทพฯ และตัวแสดงสินค้าแบบ 3D เขียนด้วย React และ TypeScript

API อยู่ที่ [stockly-be](https://github.com/PeerapatKunkid/stockly-be) (Go + PostgreSQL)

## ทำอะไรได้บ้าง

- **แดชบอร์ด** ตัวเลขสรุป กราฟ 7 วัน สินค้าที่เคลื่อนไหวเยอะ และสัดส่วนตามหมวดหมู่
- **สินค้าคงคลัง** เพิ่ม แก้ไข ค้นหา รับเข้า เบิกออก และโอนย้ายระหว่างคลัง
- **สินค้าแบบ 3D** หมุนและซูมได้ ใช้ไฟล์ `.glb` ที่อัปโหลด หรือสร้างจากรูปทรงสำเร็จรูปแล้วแปะรูปสินค้าเป็นฉลาก
- **แจ้งเตือนใกล้หมด** รวมสินค้าที่ถึงจุดสั่งซื้อ พร้อมตัวเลขบนเมนู
- **ประวัติ** ดูย้อนหลังทุกครั้งที่ยอดเปลี่ยน
- **คลังสินค้าและแผนที่** แผนที่กรุงเทพฯ 3D แยกตามเขต เขตที่มีคลังจะยกสูงขึ้น
- **Export CSV** สินค้าและประวัติ
- **หน้าสนับสนุนผู้พัฒนา** สร้าง QR พร้อมเพย์ในเบราว์เซอร์

## Stack

| ส่วน | ที่ใช้ |
| --- | --- |
| UI | React 19, TypeScript 7 |
| Build | Vite 8 |
| Component / style | MUI 9, Emotion |
| State และ data fetching | Redux Toolkit, RTK Query |
| Routing | React Router 7 |
| 3D | three.js, React Three Fiber, drei |
| Animation | Motion |
| Test | Vitest, Testing Library |

## เริ่มใช้งาน

ต้องมี Node.js 22.12 ขึ้นไป และเปิด [stockly-be](https://github.com/PeerapatKunkid/stockly-be) ไว้ที่ `http://localhost:8080` ก่อน

```bash
git clone https://github.com/PeerapatKunkid/stockly-fe.git
cd stockly-fe

npm ci
npm run dev
```

เปิด URL ที่แสดงใน terminal (ปกติคือ `http://localhost:5173`) แล้วเข้าด้วยบัญชี demo `admin` / `admin123`

ตอน dev Vite จะส่ง `/api` และ `/uploads` ต่อไปที่ backend ให้ จึงไม่ติด CORS ถ้านำไป deploy ต้องตั้ง reverse proxy ให้สอง path นี้เอง

### Environment variables

ไม่บังคับ ใช้เฉพาะหน้าสนับสนุนผู้พัฒนา ถ้าต้องการใช้ให้คัดลอก `.env.example` เป็น `.env.local`

| ชื่อ | ใช้ทำอะไร |
| --- | --- |
| `VITE_PROMPTPAY_ID` | หมายเลขพร้อมเพย์ (ค่านี้จะติดไปใน bundle ที่ผู้ใช้เปิดดูได้) |
| `VITE_PROMPTPAY_NAME` | ชื่อที่แสดงใต้ QR |

### คำสั่ง

| คำสั่ง | ใช้ทำอะไร |
| --- | --- |
| `npm run dev` | เปิด dev server |
| `npm run build` | ตรวจ type และ build ลง `dist/` |
| `npm run preview` | เปิดดูไฟล์ที่ build แล้ว |
| `npm test` | รัน unit test |
| `npm run test:watch` | รัน test แบบ watch |

## โครงสร้างโปรเจกต์

```
src/
├── app/          Redux store และ hooks
├── components/   component ที่ใช้ร่วมกัน (รวมตัวแสดงสินค้า 3D และ animation)
├── features/     แยกตามฟีเจอร์ แต่ละอันมีหน้า, API และ test ของตัวเอง
├── layouts/      โครงหน้าและแถบเมนู
├── services/     API กลาง และการต่ออายุ token
├── styles/       ฟอนต์และ animation
├── test/         ตัวช่วยสำหรับ test
└── types/        type ที่ใช้ร่วมกัน
```

## จุดที่น่าสนใจในโค้ด

- **ต่ออายุ token อัตโนมัติ** access token เก็บใน memory เมื่อหมดอายุจะขอใบใหม่แล้วยิง request เดิมซ้ำ ถ้าหลาย request เจอ 401 พร้อมกันจะ refresh แค่ครั้งเดียว ([baseQueryWithReauth.ts](src/services/baseQueryWithReauth.ts), [refreshAccessToken.ts](src/services/refreshAccessToken.ts))
- **แผนที่ไม่ใช้ map library** แปลงพิกัดเขตเป็นรูปทรง 3D เอง ([mapGeometry.ts](src/features/warehouses/mapGeometry.ts))
- **QR พร้อมเพย์** ประกอบข้อความตามมาตรฐาน EMVCo และคำนวณ CRC16 เอง ([promptpay.ts](src/features/donate/promptpay.ts))

## เครดิต

- ข้อมูลเขตกรุงเทพฯ: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0
- ฟอนต์ Supermarket: © Chatnarong Jingsuphatada
