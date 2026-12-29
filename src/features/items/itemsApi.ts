import { api } from "../../services/api";
import { filenameFromDisposition, saveBlob } from "../../services/download";
import type { Item, ItemUpdate, NewItem, NewMovement, TransferRequest } from "../../types/item";

// ห่อไฟล์เป็น form field ชื่อ "file" (ตรงกับ r.FormFile("file") ที่หลังบ้าน)
function toFormData(file: File) {
  const form = new FormData();
  form.append("file", file);
  return form;
}

// endpoint ของสินค้า (เพิ่มเข้าไปใน api กลาง)
// RTK จะสร้าง hook ให้อัตโนมัติ: useGetItemsQuery, useCreateItemMutation, ...
// token ถูกแนบให้เองโดย baseQueryWithReauth ไม่ต้องทำอะไรตรงนี้
//
// สินค้าทุกชิ้นอยู่ในคลัง -> query ต้องส่ง warehouseId (argument ต่างกัน = cache แยกกันต่อคลัง)
// mutation ที่ทำให้ตัวเลขของคลังเปลี่ยน ต้อง invalidate "Warehouse" ด้วย (หน้าคลังโชว์จำนวนสินค้า/ยอดรวม)
export const itemsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // query = อ่านข้อมูล (GET)
    getItems: builder.query<Item[], number>({
      query: (warehouseId) => ({ url: "/items", params: { warehouseId } }),
      providesTags: ["Item"], // ข้อมูลนี้ผูกกับ tag "Item"
    }),

    // สินค้าที่ถึงจุดสั่งซื้อแล้ว (หลังบ้านกรองให้)
    getLowStock: builder.query<Item[], number>({
      query: (warehouseId) => ({ url: "/items/low-stock", params: { warehouseId } }),
      providesTags: ["Item"], // tag เดียวกัน -> สินค้าเปลี่ยนเมื่อไร รายการนี้ดึงใหม่ด้วย
    }),

    // mutation = แก้ไขข้อมูล (POST / PATCH / DELETE)
    createItem: builder.mutation<Item, NewItem>({
      query: (body) => ({ url: "/items", method: "POST", body }),
      // สร้างเสร็จ -> tag เก่า -> ดึงใหม่เอง (มี Movement ด้วยเพราะหลังบ้านบันทึกยอดตั้งต้นลงประวัติ)
      invalidatesTags: ["Item", "Movement", "Warehouse"],
    }),

    // แยก id ออกจาก body: id ไปอยู่ใน URL ที่เหลือเป็น body
    updateItem: builder.mutation<Item, ItemUpdate>({
      query: ({ id, ...body }) => ({ url: `/items/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Item", "Warehouse"],
    }),

    deleteItem: builder.mutation<void, number>({
      query: (id) => ({ url: `/items/${id}`, method: "DELETE" }),
      invalidatesTags: ["Item", "Movement", "Warehouse"], // ประวัติของสินค้านี้จะขึ้นว่า "ถูกลบแล้ว"
    }),

    // อัปโหลดไฟล์ต้องส่งเป็น FormData (multipart) ไม่ใช่ JSON
    // fetchBaseQuery เห็น body เป็น FormData จะตั้ง Content-Type ให้เอง (ห้ามตั้งเอง ไม่งั้น boundary หาย)
    uploadImage: builder.mutation<Item, { id: number; file: File }>({
      query: ({ id, file }) => ({ url: `/items/${id}/image`, method: "POST", body: toFormData(file) }),
      invalidatesTags: ["Item"],
    }),
    deleteImage: builder.mutation<Item, number>({
      query: (id) => ({ url: `/items/${id}/image`, method: "DELETE" }),
      invalidatesTags: ["Item"],
    }),
    uploadModel: builder.mutation<Item, { id: number; file: File }>({
      query: ({ id, file }) => ({ url: `/items/${id}/model`, method: "POST", body: toFormData(file) }),
      invalidatesTags: ["Item"],
    }),
    deleteModel: builder.mutation<Item, number>({
      query: (id) => ({ url: `/items/${id}/model`, method: "DELETE" }),
      invalidatesTags: ["Item"],
    }),

    // รับเข้า / เบิกออก -> จำนวนสินค้าเปลี่ยน + มีประวัติใหม่ จึง invalidate ทั้งสอง tag
    createMovement: builder.mutation<Item, NewMovement>({
      query: ({ itemId, ...body }) => ({ url: `/items/${itemId}/movements`, method: "POST", body }),
      invalidatesTags: ["Item", "Movement", "Warehouse"],
    }),

    // โอนย้ายไปอีกคลัง
    transferItem: builder.mutation<{ source: Item; target: Item }, TransferRequest>({
      query: ({ itemId, ...body }) => ({ url: `/items/${itemId}/transfer`, method: "POST", body }),
      invalidatesTags: ["Item", "Movement", "Warehouse"],
    }),

    // ดาวน์โหลด CSV: ต้องผ่าน API (แนบ token) เลยใช้ <a href> ตรงๆ ไม่ได้
    // responseHandler = อ่าน response เป็นไฟล์ (blob) แทน JSON แล้วบันทึกลงเครื่องเลย
    // ใช้ mutation เพราะเป็น "การกระทำ" ไม่ต้องเก็บผลไว้ใน cache
    exportCsv: builder.mutation<null, { kind: "items" | "movements"; warehouseId: number }>({
      query: ({ kind, warehouseId }) => ({
        url: `/${kind}/export`,
        params: { warehouseId },
        responseHandler: async (response) => {
          if (!response.ok) return response.json(); // error -> ให้ RTK จัดการแบบ error ปกติ
          saveBlob(await response.blob(), filenameFromDisposition(response.headers.get("Content-Disposition"), `${kind}.csv`));
          return null;
        },
      }),
    }),
  }),
});

export const {
  useGetItemsQuery,
  useGetLowStockQuery,
  useCreateItemMutation,
  useUpdateItemMutation,
  useDeleteItemMutation,
  useCreateMovementMutation,
  useTransferItemMutation,
  useUploadImageMutation,
  useDeleteImageMutation,
  useUploadModelMutation,
  useDeleteModelMutation,
  useExportCsvMutation,
} = itemsApi;
