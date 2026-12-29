import { api } from "../../services/api";
import type { MovementType, StockMovement } from "../../types/item";
import type { Dashboard } from "../../types/warehouse";

export const historyApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // ประวัติของคลัง, type = ประเภทที่จะกรอง ("all" = ทุกประเภท) แต่ละค่าจะถูก cache แยกกัน
    getMovements: builder.query<StockMovement[], { warehouseId: number; type: MovementType | "all" }>({
      query: ({ warehouseId, type }) => ({ url: "/movements", params: type === "all" ? { warehouseId } : { warehouseId, type } }),
      providesTags: ["Movement"],
    }),
    // แดชบอร์ด: ขึ้นกับทั้งสินค้าและประวัติ -> tag ไหนเปลี่ยนก็ดึงใหม่
    getDashboard: builder.query<Dashboard, number>({
      query: (warehouseId) => ({ url: "/dashboard", params: { warehouseId } }),
      providesTags: ["Item", "Movement"],
    }),
  }),
});

export const { useGetMovementsQuery, useGetDashboardQuery } = historyApi;
