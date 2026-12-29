// โหลดก่อนทุกไฟล์ test
import "@testing-library/jest-dom/vitest"; // เพิ่ม matcher เช่น toBeInTheDocument(), toBeDisabled()
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// ล้าง DOM หลังแต่ละ test (ไม่ให้ test ก่อนหน้ามาปนกัน)
afterEach(() => {
  cleanup();
  localStorage.clear();
});

// jsdom ไม่มี API พวกนี้ แต่ MUI / motion เรียกใช้ -> ทำของปลอมไว้
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: query.includes("min-width:900px"), // ให้ useMediaQuery(up("md")) = จอคอม
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }),
});

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;

class IntersectionObserverMock extends ResizeObserverMock {
  takeRecords() {
    return [];
  }
}
globalThis.IntersectionObserver = IntersectionObserverMock as unknown as typeof IntersectionObserver;

// RTK Query เรียก fetch จริง -> ใน test ไม่มี server ให้ตอบ error เงียบๆ แทน
// (test ที่ต้องใช้ข้อมูลจะใส่ข้อมูลลง cache ไว้ก่อนเอง ดู src/test/utils.tsx)
globalThis.fetch = vi.fn(async () => new Response(JSON.stringify({ error: "offline in tests" }), { status: 503 })) as typeof fetch;
