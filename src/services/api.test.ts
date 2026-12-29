import { describe, expect, it } from "vitest";
import { getErrorMessage } from "./api";
import { filenameFromDisposition } from "./download";

describe("getErrorMessage", () => {
  it("แปลข้อความ error จากหลังบ้านเป็นภาษาไทย", () => {
    expect(getErrorMessage({ status: 409, data: { error: "insufficient stock" } })).not.toBe("insufficient stock");
    expect(getErrorMessage({ status: 409, data: { error: "sku already exists in this warehouse" } })).toContain("SKU");
    expect(getErrorMessage({ status: 409, data: { error: "cannot delete the last warehouse" } })).toContain("คลังสุดท้าย");
  });
  it("ข้อความที่ไม่รู้จัก -> แสดงตามเดิม", () => {
    expect(getErrorMessage({ status: 400, data: { error: "something new" } })).toBe("something new");
  });
  it("404 ที่ไม่มีข้อความ = API ไม่มีอยู่ (หลังบ้านเวอร์ชันเก่า)", () => {
    expect(getErrorMessage({ status: 404 })).toContain("404");
    expect(getErrorMessage({ status: "PARSING_ERROR", originalStatus: 404 })).toContain("404");
  });
  it("status อื่น -> บอกรหัส", () => {
    expect(getErrorMessage({ status: 500 })).toContain("500");
  });
  it("ต่อไม่ได้เลย -> บอกให้เช็คว่าเปิดหลังบ้านอยู่", () => {
    expect(getErrorMessage({ status: "FETCH_ERROR", error: "TypeError" })).toContain("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
    expect(getErrorMessage(undefined)).toContain("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
  });
});

describe("filenameFromDisposition", () => {
  it("ดึงชื่อไฟล์จาก header", () => {
    expect(filenameFromDisposition('attachment; filename="stockly-items-20261229.csv"', "x.csv")).toBe("stockly-items-20261229.csv");
    expect(filenameFromDisposition("attachment; filename=a.csv", "x.csv")).toBe("a.csv");
  });
  it("ไม่มี header -> ใช้ชื่อสำรอง", () => {
    expect(filenameFromDisposition(null, "x.csv")).toBe("x.csv");
  });
});
