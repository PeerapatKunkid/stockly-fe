import type { Item } from "../../types/item";

// ระดับสต็อก (ใช้ร่วมกันทั้งป้ายสถานะ หลอดสต็อก การ์ดสรุป และหน้าใกล้หมด)
// - out = หมด (0 ชิ้น)
// - low = ใกล้หมด (เหลือ <= จุดสั่งซื้อ) ตรงกับเงื่อนไข WHERE quantity <= min_stock ที่หลังบ้าน
// - ok  = พร้อมขาย
export type StockLevel = "out" | "low" | "ok";

export function getStockLevel({ quantity, minStock }: Pick<Item, "quantity" | "minStock">): StockLevel {
  if (quantity === 0) return "out";
  if (quantity <= minStock) return "low";
  return "ok";
}

export const stockLevelMeta = {
  out: { label: "หมด", color: "error", gradient: "linear-gradient(90deg,#f87171,#dc2626)" },
  low: { label: "ใกล้หมด", color: "warning", gradient: "linear-gradient(90deg,#fbbf24,#ea580c)" },
  ok: { label: "พร้อมขาย", color: "success", gradient: "linear-gradient(90deg,#4ade80,#16a34a)" },
} as const;
