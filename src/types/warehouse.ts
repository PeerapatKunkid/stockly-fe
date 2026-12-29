import type { StockMovement } from "./item";

// ต้องตรงกับ struct Warehouse ใน stockly-be/warehouses.go
export type Warehouse = {
  id: number;
  name: string;
  district: string; // ชื่อเขต (ไทย) เช่น "บางรัก"
  districtEn: string;
  address: string;
  createdAt: string;
  itemCount: number;
  totalQuantity: number;
  lowStockCount: number;
};

export type WarehouseInput = {
  name: string;
  district: string;
  address?: string;
};

// GET /api/dashboard (stockly-be/dashboard.go)
export type Dashboard = {
  items: number;
  quantity: number;
  lowStock: number;
  outOfStock: number;
  daily: { date: string; in: number; out: number }[];
  topItems: { itemName: string; moved: number }[];
  categories: { category: string; items: number; quantity: number }[];
  recent: StockMovement[];
};
