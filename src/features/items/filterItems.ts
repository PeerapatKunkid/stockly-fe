import type { Item } from "../../types/item";

// ค้นหาสินค้าฝั่งหน้าบ้าน (ข้อมูลคลังหนึ่งไม่เยอะ ไม่ต้องยิง API ใหม่ทุกครั้งที่พิมพ์)
// - query: ค้นในชื่อ, SKU, หมวดหมู่ (ไม่สนตัวพิมพ์เล็ก/ใหญ่)
// - category: "" = ทุกหมวด
export function filterItems(items: Item[], query: string, category: string): Item[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (category && item.category !== category) return false;
    if (!q) return true;
    return [item.name, item.sku, item.category].some((text) => text.toLowerCase().includes(q));
  });
}

// หมวดหมู่ทั้งหมดที่มีในรายการ (ไม่ซ้ำ เรียงตามตัวอักษรไทย)
export function uniqueCategories(items: Item[]): string[] {
  return [...new Set(items.map((i) => i.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, "th"));
}
