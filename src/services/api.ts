import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQueryWithReauth";

// API กลางของทั้งแอป (RTK Query)
// endpoint จริงแยกไปประกาศในแต่ละ feature ด้วย api.injectEndpoints()
//   - features/auth/authApi.ts
//   - features/items/itemsApi.ts
//   - features/history/historyApi.ts
//   - features/terms/termsApi.ts
//   - features/warehouses/warehousesApi.ts
export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth, // ทุก request ผ่านตัวที่จัดการ token ให้
  // tag ใช้บอกว่าข้อมูลชุดไหนเก่าแล้ว ต้องดึงใหม่
  // Item = รายการสินค้า, Movement = ประวัติ, Warehouse = รายการคลัง (มีตัวเลขสรุปที่เปลี่ยนตามสินค้า)
  tagTypes: ["Item", "Movement", "Warehouse"],
  endpoints: () => ({}),
});

// แปลข้อความ error จาก backend เป็นภาษาไทย
// (API ตอบเป็นภาษาอังกฤษตามธรรมเนียม หน้าบ้านเป็นคนแปลเอง backend จะได้ใช้ร่วมกับหลายภาษาได้)
const errorMessagesTH: Record<string, string> = {
  "invalid username or password": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
  "name is required, quantity and minStock must be >= 0": "กรุณากรอกชื่อสินค้า และตัวเลขต้องไม่ติดลบ",
  "name cannot be empty": "ชื่อสินค้าต้องไม่ว่าง",
  "minStock must be >= 0": "จุดสั่งซื้อต้องไม่ติดลบ",
  "nothing to update": "ไม่มีอะไรเปลี่ยนแปลง",
  "insufficient stock": "สินค้าในคลังไม่พอให้เบิก",
  "quantity must be greater than 0": "จำนวนต้องมากกว่า 0",
  "type must be 'in' or 'out'": "ประเภทรายการไม่ถูกต้อง",
  "note is too long": "หมายเหตุยาวเกินไป (ไม่เกิน 200 ตัวอักษร)",
  "file is required": "กรุณาเลือกไฟล์",
  "file is too large": "ไฟล์ใหญ่เกินไป",
  "image must be PNG, JPEG or WebP": "รูปต้องเป็นไฟล์ PNG, JPEG หรือ WebP",
  "model must be a .glb file": "โมเดลต้องเป็นไฟล์ .glb",
  "invalid model shape": "รูปทรงไม่ถูกต้อง",
  "warehouseId is required": "กรุณาเลือกคลังสินค้า",
  "warehouse not found": "ไม่พบคลังสินค้านี้",
  "unknown district": "ไม่พบเขตนี้ในกรุงเทพฯ",
  "name is required": "กรุณากรอกชื่อ",
  "name and district are required": "กรุณากรอกชื่อคลังและเลือกเขต",
  "cannot delete the last warehouse": "ต้องมีคลังอย่างน้อย 1 คลัง ลบคลังสุดท้ายไม่ได้",
  "sku already exists in this warehouse": "รหัส SKU นี้มีอยู่แล้วในคลังนี้",
  "cannot transfer to the same warehouse": "โอนไปคลังเดิมไม่ได้",
  "terms not accepted": "กรุณายอมรับข้อกำหนดการใช้งานก่อน",
  "terms version outdated": "ข้อกำหนดมีเวอร์ชันใหม่ กรุณาโหลดหน้าใหม่แล้วอ่านอีกครั้ง",
  "item not found": "ไม่พบสินค้านี้ อาจถูกลบไปแล้ว",
  "invalid JSON": "ข้อมูลที่ส่งไม่ถูกต้อง",
  "internal server error": "เซิร์ฟเวอร์ขัดข้อง กรุณาลองใหม่อีกครั้ง",
};

// ดึงข้อความ error จาก response ของ Go ({"error": "..."}) มาแสดง
// error ของ RTK Query มีหลายแบบ:
//   - status เป็นตัวเลข + data.error   -> Go ตอบ error ตามรูปแบบของเรา
//   - status "PARSING_ERROR"           -> server ตอบมา แต่ไม่ใช่ JSON (เช่น "404 page not found" = ไม่มี route นี้)
//   - status "FETCH_ERROR"             -> ต่อ server ไม่ได้เลย (ไม่ได้เปิด / เน็ตหลุด)
export function getErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "status" in error) {
    const e = error as { status: number | string; originalStatus?: number; data?: { error?: string } };
    if (e.data?.error) return errorMessagesTH[e.data.error] ?? e.data.error;

    const httpStatus = typeof e.status === "number" ? e.status : e.originalStatus;
    if (httpStatus === 404) {
      return "ไม่พบ API นี้ที่เซิร์ฟเวอร์ (404) stockly-be อาจเป็นเวอร์ชันเก่า ลองปิดแล้วรัน go run . ใหม่";
    }
    if (httpStatus) return `เซิร์ฟเวอร์ตอบกลับผิดปกติ (${httpStatus})`;
  }
  return "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบว่าเปิด stockly-be อยู่";
}
