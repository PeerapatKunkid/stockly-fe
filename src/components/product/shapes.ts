import type { ModelShape } from "../../types/item";

// ข้อมูลของแต่ละรูปทรง (ใช้ทั้งปุ่มเลือก รูปย่อ และตัวสร้าง 3D)
export const shapeMeta: Record<ModelShape, { label: string; emoji: string }> = {
  box: { label: "กล่อง", emoji: "📦" },
  roll: { label: "ม้วน", emoji: "🧻" },
  sheet: { label: "แผ่น", emoji: "🫧" },
  bottle: { label: "ขวด", emoji: "🍾" },
  can: { label: "กระป๋อง", emoji: "🥫" },
  bag: { label: "ถุง", emoji: "🛍️" },
};

export const shapeOrder: ModelShape[] = ["box", "roll", "sheet", "bottle", "can", "bag"];

// สีประจำสินค้า: คำนวณจาก id ให้แต่ละชิ้นสีไม่ซ้ำกัน แต่ชิ้นเดิมได้สีเดิมเสมอ
export function itemHue(id: number) {
  return (id * 137.5) % 360; // 137.5° = มุมทองคำ กระจายสีได้สวย ไม่กระจุก
}
