import { describe, expect, it } from "vitest";
import { crc16, isValidPromptPayId, maskPromptPayId, promptPayPayload, promptPayTarget } from "./promptpay";

describe("crc16", () => {
  it("ตรงกับค่ามาตรฐาน CRC-16/CCITT-FALSE", () => {
    expect(crc16("123456789")).toBe("29B1");
  });
});

describe("promptPayTarget", () => {
  it("เบอร์มือถือ -> แท็ก 01 และแปลงเป็นรูปแบบ 0066", () => {
    expect(promptPayTarget("081-234-5678")).toEqual({ tag: "01", value: "0066812345678" });
  });
  it("เลขบัตรประชาชน 13 หลัก -> แท็ก 02", () => {
    expect(promptPayTarget("1-2345-67890-12-3")).toEqual({ tag: "02", value: "1234567890123" });
  });
  it("e-wallet 15 หลัก -> แท็ก 03", () => {
    expect(promptPayTarget("123456789012345")?.tag).toBe("03");
  });
  it("รูปแบบผิด -> null", () => {
    expect(promptPayTarget("")).toBeNull();
    expect(promptPayTarget("12345")).toBeNull();
    expect(promptPayTarget("1812345678")).toBeNull(); // 10 หลักแต่ไม่ขึ้นต้นด้วย 0
    expect(isValidPromptPayId("0812345678")).toBe(true);
  });
});

describe("promptPayPayload", () => {
  it("ระบุยอด: ตรงกับตัวอย่างอ้างอิงของมาตรฐาน", () => {
    expect(promptPayPayload("000-000-0000", 4.22)).toBe(
      "00020101021229370016A000000677010111011300660000000005802TH530376454044.226304E469",
    );
  });

  it("ไม่ระบุยอด: เป็น QR แบบใช้ซ้ำ (11) และไม่มีแท็ก 54", () => {
    const payload = promptPayPayload("0812345678");
    expect(payload.startsWith("000201010211")).toBe(true);
    expect(payload).not.toContain("5404");
    expect(payload).toContain("01130066812345678");
  });

  it("checksum ท้ายข้อความคำนวณจากข้อความทั้งหมด", () => {
    const payload = promptPayPayload("0812345678", 99);
    expect(payload).toContain("540599.00");
    expect(payload.slice(-4)).toBe(crc16(payload.slice(0, -4)));
  });

  it("หมายเลขผิด -> throw", () => {
    expect(() => promptPayPayload("abc")).toThrow();
  });
});

describe("maskPromptPayId", () => {
  it("ซ่อนเลขกลางของเบอร์โทร", () => {
    expect(maskPromptPayId("0812345678")).toBe("081-xxx-5678");
  });
  it("ซ่อนเลขบัตรประชาชน", () => {
    expect(maskPromptPayId("1234567890123")).toBe("1-xxxx-xxxxx-12-3");
  });
});
