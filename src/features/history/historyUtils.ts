import type { MovementType, StockMovement } from "../../types/item";

// ประเภทที่ทำให้ของ "ออก" จากคลัง (ที่เหลือคือของเข้า)
export function isOutgoing(type: MovementType) {
  return type === "out" || type === "transfer_out";
}

// รวมยอดเข้า/ออก
export function sumInOut(movements: StockMovement[]) {
  let totalIn = 0;
  let totalOut = 0;
  for (const m of movements) {
    if (isOutgoing(m.type)) totalOut += m.quantity;
    else totalIn += m.quantity;
  }
  return { totalIn, totalOut };
}

// หัวข้อวัน: วันนี้ / เมื่อวาน / วันที่ (now ส่งเข้ามาได้ -> unit test กำหนดวันที่เองได้)
export function dayLabel(date: Date, now = new Date()) {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === now.toDateString()) return "วันนี้";
  if (date.toDateString() === yesterday.toDateString()) return "เมื่อวาน";
  return date.toLocaleDateString("th-TH", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

// จัดกลุ่มตามวัน (ข้อมูลเรียงใหม่ -> เก่ามาจากหลังบ้านแล้ว)
export function groupByDay(movements: StockMovement[], now = new Date()) {
  const groups: { label: string; items: StockMovement[] }[] = [];
  for (const m of movements) {
    const label = dayLabel(new Date(m.createdAt), now);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.items.push(m);
    else groups.push({ label, items: [m] });
  }
  return groups;
}
