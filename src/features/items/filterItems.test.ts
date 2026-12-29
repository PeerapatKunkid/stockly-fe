import { describe, expect, it } from "vitest";
import { makeItem } from "../../test/utils";
import { filterItems, uniqueCategories } from "./filterItems";

const items = [
  makeItem({ id: 1, name: "Cardboard box", sku: "PKG-BOX-01", category: "บรรจุภัณฑ์" }),
  makeItem({ id: 2, name: "Packing tape", sku: "PKG-TAPE-01", category: "บรรจุภัณฑ์" }),
  makeItem({ id: 3, name: "สว่านไฟฟ้า", sku: "", category: "เครื่องมือ" }),
  makeItem({ id: 4, name: "Gloves", sku: "SAFE-01", category: "" }),
];

describe("filterItems", () => {
  it("ไม่มีคำค้น ไม่เลือกหมวด = ทั้งหมด", () => {
    expect(filterItems(items, "", "")).toHaveLength(4);
  });
  it("ค้นจากชื่อ ไม่สนตัวพิมพ์เล็ก/ใหญ่", () => {
    expect(filterItems(items, "TAPE", "").map((i) => i.id)).toEqual([2]);
  });
  it("ค้นจาก SKU และหมวดหมู่ได้", () => {
    expect(filterItems(items, "safe", "").map((i) => i.id)).toEqual([4]);
    expect(filterItems(items, "เครื่อง", "").map((i) => i.id)).toEqual([3]);
  });
  it("ช่องว่างหน้า/หลังคำค้นไม่มีผล", () => {
    expect(filterItems(items, "  box  ", "").map((i) => i.id)).toEqual([1]);
  });
  it("กรองหมวด + ค้นพร้อมกัน", () => {
    expect(filterItems(items, "pkg", "บรรจุภัณฑ์")).toHaveLength(2);
    expect(filterItems(items, "pkg", "เครื่องมือ")).toHaveLength(0);
  });
});

describe("uniqueCategories", () => {
  it("ไม่ซ้ำ ไม่เอาค่าว่าง และเรียงตามตัวอักษรไทย", () => {
    expect(uniqueCategories(items)).toEqual(["เครื่องมือ", "บรรจุภัณฑ์"]);
  });
});
