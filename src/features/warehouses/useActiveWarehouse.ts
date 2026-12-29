import { useAppSelector } from "../../app/hooks";
import { useGetWarehousesQuery } from "./warehousesApi";

// คลังที่กำลังใช้งาน: ตัวที่ผู้ใช้เลือกไว้ ถ้าไม่มี (หรือถูกลบไปแล้ว) ใช้คลังแรก
// ทุกหน้าที่แสดงข้อมูลคลัง (สินค้า / ประวัติ / แดชบอร์ด) เรียก hook นี้
export function useActiveWarehouse() {
  const { data: warehouses = [], isLoading, isError } = useGetWarehousesQuery();
  const activeId = useAppSelector((state) => state.warehouse.activeId);
  const warehouse = warehouses.find((w) => w.id === activeId) ?? warehouses[0];
  return { warehouse, warehouses, isLoading, isError };
}
