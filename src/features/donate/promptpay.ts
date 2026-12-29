// สร้างข้อความสำหรับ QR พร้อมเพย์ (มาตรฐาน EMVCo QR ที่แอปธนาคารไทยทุกแอปสแกนได้)
//
// ข้อความ = ต่อกันเป็นชุดๆ แบบ [รหัส 2 หลัก][ความยาว 2 หลัก][ค่า]
//   00 = เวอร์ชัน, 01 = แบบ QR (11 = ใช้ซ้ำได้ไม่ระบุยอด, 12 = ระบุยอด)
//   29 = ข้อมูลพร้อมเพย์ (AID + เบอร์/เลขบัตร), 53 = สกุลเงิน (764 = บาท)
//   54 = ยอดเงิน, 58 = ประเทศ, 63 = checksum (CRC16) กันสแกนผิด

const PROMPTPAY_AID = "A000000677010111";

// ประกอบ 1 ชุด: รหัส + ความยาว (2 หลัก) + ค่า
function field(id: string, value: string) {
  return id + String(value.length).padStart(2, "0") + value;
}

// CRC16-CCITT (poly 0x1021, เริ่มที่ 0xFFFF) ตามที่มาตรฐาน EMVCo กำหนด
export function crc16(text: string) {
  let crc = 0xffff;
  for (let i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

// แปลงหมายเลขพร้อมเพย์เป็นชุดข้อมูล (01 = เบอร์มือถือ, 02 = เลขบัตร ปชช./ผู้เสียภาษี, 03 = e-wallet)
// คืน null ถ้ารูปแบบไม่ถูกต้อง
export function promptPayTarget(id: string): { tag: "01" | "02" | "03"; value: string } | null {
  const digits = id.replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("0")) {
    return { tag: "01", value: "0066" + digits.slice(1) }; // 0812345678 -> 0066812345678
  }
  if (digits.length === 13) return { tag: "02", value: digits };
  if (digits.length === 15) return { tag: "03", value: digits };
  return null;
}

export function isValidPromptPayId(id: string) {
  return promptPayTarget(id) !== null;
}

// สร้างข้อความ QR ทั้งหมด (amount ไม่ใส่ / 0 = ให้ผู้โอนกรอกยอดเอง)
export function promptPayPayload(id: string, amount?: number) {
  const target = promptPayTarget(id);
  if (!target) throw new Error("invalid PromptPay id");
  const hasAmount = amount !== undefined && amount > 0;
  const body = [
    field("00", "01"),
    field("01", hasAmount ? "12" : "11"),
    field("29", field("00", PROMPTPAY_AID) + field(target.tag, target.value)),
    field("58", "TH"),
    field("53", "764"),
    hasAmount ? field("54", amount.toFixed(2)) : "",
  ].join("");
  const withCrcHeader = body + "6304"; // CRC คำนวณรวมหัวของตัวเองด้วย
  return withCrcHeader + crc16(withCrcHeader);
}

// ปิดเลขกลางไว้ไม่ให้โชว์เต็มๆ: 0812345678 -> 081-xxx-5678
export function maskPromptPayId(id: string) {
  const d = id.replace(/\D/g, "");
  if (d.length === 10) return `${d.slice(0, 3)}-xxx-${d.slice(6)}`;
  return `${d.slice(0, 1)}-xxxx-xxxxx-${d.slice(-3, -1)}-${d.slice(-1)}`;
}
