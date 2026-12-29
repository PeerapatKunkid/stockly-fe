import type { AuthResponse } from "../types/auth";

// ขอ access token ใบใหม่ด้วย refresh token
// - ไม่ต้องแนบ refresh token เอง browser แนบ cookie ให้อัตโนมัติ (เพราะ same-origin ผ่าน Vite proxy)
// - ได้ token ใหม่ -> คืน AuthResponse, ไม่ได้ (ยังไม่ login / หมดอายุ) -> คืน null
//
// ทำไมต้องมี inFlight?
// ถ้ามี 3 request โดน 401 พร้อมกัน แล้วต่างคนต่าง refresh
// ใบแรกจะได้ token ใหม่ แต่อีก 2 ใบจะใช้ refresh token เก่าที่ถูกลบไปแล้ว (rotation) -> โดน logout
// เลยให้ทุกคนรอ promise เดียวกัน = refresh แค่ครั้งเดียว
let inFlight: Promise<AuthResponse | null> | null = null;

export function refreshAccessToken(): Promise<AuthResponse | null> {
  if (!inFlight) {
    inFlight = fetch("/api/auth/refresh", { method: "POST" })
      .then((res) => (res.ok ? (res.json() as Promise<AuthResponse>) : null))
      .catch(() => null) // ต่อ server ไม่ได้ ถือว่ายังไม่ login
      .finally(() => {
        inFlight = null;
      });
  }
  return inFlight;
}
