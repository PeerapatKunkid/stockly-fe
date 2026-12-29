// บันทึกไฟล์ที่ได้จาก API ลงเครื่อง (เช่น CSV)
// หลักการ: สร้าง URL ชั่วคราวชี้ไปที่ข้อมูลใน memory (blob) -> สร้างลิงก์ <a download> -> กดให้เอง -> ทิ้ง URL
export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url); // คืน memory
}

// ดึงชื่อไฟล์จาก header Content-Disposition: attachment; filename="stockly-items-20261229.csv"
export function filenameFromDisposition(header: string | null, fallback: string) {
  const match = header?.match(/filename="?([^";]+)"?/);
  return match?.[1] ?? fallback;
}
