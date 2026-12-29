import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Windows: terminal บางตัวเปิดโฟลเดอร์เป็น "c:\..." (ตัวเล็ก) บางตัว "C:\..." (ตัวใหญ่)
// ถ้าไม่ตรงกัน Vitest จะโหลดตัวเองซ้ำ 2 ชุด แล้วพังว่า "failed to find the current suite"
// -> บังคับให้ชื่อไดรฟ์เป็นตัวใหญ่เสมอ
const root = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());

// ตั้งค่า unit test (Vitest = test runner ที่ใช้ config แบบเดียวกับ Vite)
export default defineConfig({
  root,
  plugins: [react()],
  test: {
    environment: "jsdom", // จำลอง browser (document, window) ใน Node
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    css: false,
    // จำลองค่า env ไม่ให้ test ขึ้นกับไฟล์ .env.local ของแต่ละเครื่อง
    env: { VITE_PROMPTPAY_ID: "", VITE_PROMPTPAY_NAME: "" },
  },
});
