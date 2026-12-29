import { describe, expect, it } from "vitest";
import { getStockLevel } from "./stockLevel";

describe("getStockLevel", () => {
  it("0 ชิ้น = หมด", () => {
    expect(getStockLevel({ quantity: 0, minStock: 5 })).toBe("out");
    expect(getStockLevel({ quantity: 0, minStock: 0 })).toBe("out");
  });
  it("เหลือเท่ากับจุดสั่งซื้อ = ใกล้หมด (ตรงกับ quantity <= min_stock ที่หลังบ้าน)", () => {
    expect(getStockLevel({ quantity: 5, minStock: 5 })).toBe("low");
    expect(getStockLevel({ quantity: 1, minStock: 5 })).toBe("low");
  });
  it("มากกว่าจุดสั่งซื้อ = พร้อมขาย", () => {
    expect(getStockLevel({ quantity: 6, minStock: 5 })).toBe("ok");
  });
});
