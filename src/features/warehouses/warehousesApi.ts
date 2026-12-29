import { api } from "../../services/api";
import type { Warehouse, WarehouseInput } from "../../types/warehouse";

export const warehousesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getWarehouses: builder.query<Warehouse[], void>({
      query: () => "/warehouses",
      providesTags: ["Warehouse"],
    }),
    createWarehouse: builder.mutation<Warehouse, WarehouseInput>({
      query: (body) => ({ url: "/warehouses", method: "POST", body }),
      invalidatesTags: ["Warehouse"],
    }),
    updateWarehouse: builder.mutation<Warehouse, Partial<WarehouseInput> & { id: number }>({
      query: ({ id, ...body }) => ({ url: `/warehouses/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Warehouse"],
    }),
    // ลบคลัง = สินค้าและประวัติในคลังหายด้วย
    deleteWarehouse: builder.mutation<void, number>({
      query: (id) => ({ url: `/warehouses/${id}`, method: "DELETE" }),
      invalidatesTags: ["Warehouse", "Item", "Movement"],
    }),
  }),
});

export const { useGetWarehousesQuery, useCreateWarehouseMutation, useUpdateWarehouseMutation, useDeleteWarehouseMutation } = warehousesApi;
