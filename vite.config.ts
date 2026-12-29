import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // ส่งต่อ /api/* ไปให้ Go backend เพื่อให้ browser มองเป็น origin เดียวกัน (ไม่ติด CORS)
    proxy: {
      "/api": "http://localhost:8080",
      "/uploads": "http://localhost:8080", // ไฟล์รูป / โมเดล 3D ที่อัปโหลด
    },
  },
});
