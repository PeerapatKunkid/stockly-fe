// type ของข้อมูลที่รับ-ส่งกับ backend (ต้องตรงกับ struct ใน stockly-be/items.go และ movements.go)
export type Item = {
  id: number;
  warehouseId: number; // อยู่ในคลังไหน
  name: string;
  sku: string; // รหัสสินค้า ("" = ไม่มี)
  category: string; // หมวดหมู่ ("" = ไม่มี)
  quantity: number;
  minStock: number; // จุดสั่งซื้อ: เหลือ <= ค่านี้ = ใกล้หมด
  imageUrl: string | null; // รูปสินค้า (null = ยังไม่มี)
  modelUrl: string | null; // โมเดล .glb (null = ใช้ 3D ที่สร้างจาก modelShape แทน)
  modelShape: ModelShape;
};

// รูปทรงที่หน้าบ้านสร้างโมเดล 3D ให้อัตโนมัติ (ต้องตรงกับ validShapes ใน stockly-be/media.go)
export type ModelShape = "box" | "roll" | "sheet" | "bottle" | "can" | "bag";

// body ที่ส่งตอนสร้างสินค้า (ไม่มี id เพราะ server เป็นคนกำหนด)
export type NewItem = {
  warehouseId: number;
  name: string;
  quantity: number;
  sku?: string;
  category?: string;
  minStock?: number;
};

// body ของ PATCH /api/items/:id -> ส่งเฉพาะ field ที่จะแก้
// (แก้ quantity ตรงๆ ไม่ได้ ต้องผ่านรับเข้า/เบิกออก ประวัติจะได้ครบ)
export type ItemUpdate = {
  id: number;
  name?: string;
  sku?: string;
  category?: string;
  minStock?: number;
  modelShape?: ModelShape;
};

// initial = ยอดตั้งต้น, in = รับเข้า, out = เบิกออก, transfer_in/out = โอนย้ายระหว่างคลัง
export type MovementType = "initial" | "in" | "out" | "transfer_in" | "transfer_out";

export type StockMovement = {
  id: number;
  warehouseId: number;
  itemId: number | null; // null = สินค้าถูกลบไปแล้ว
  itemName: string;
  type: MovementType;
  quantity: number;
  balanceAfter: number;
  note: string;
  userName: string | null;
  refWarehouseName: string | null; // โอนย้าย: คลังอีกฝั่ง
  createdAt: string; // ISO date string
};

// body ของ POST /api/items/:id/movements
export type NewMovement = {
  itemId: number;
  type: "in" | "out";
  quantity: number;
  note?: string;
};

// body ของ POST /api/items/:id/transfer
export type TransferRequest = {
  itemId: number;
  toWarehouseId: number;
  quantity: number;
  note?: string;
};
