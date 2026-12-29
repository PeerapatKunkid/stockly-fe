import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Sidebar from "./Sidebar";
import { makeStore } from "../app/store";
import { warehousesApi } from "../features/warehouses/warehousesApi";
import { itemsApi } from "../features/items/itemsApi";
import { authed, makeItem, makeWarehouse, renderWithProviders } from "../test/utils";

// ใส่ข้อมูลลง cache ของ RTK Query ไว้ก่อน (แทนการยิง API จริง)
// upsertQueryData เป็น async -> ต้อง await ให้ข้อมูลลง cache ก่อน render
async function seededStore() {
  const store = makeStore(authed());
  await store.dispatch(
    warehousesApi.util.upsertQueryData("getWarehouses", undefined, [
      makeWarehouse({ id: 1, name: "คลังหลัก", district: "บางรัก" }),
      makeWarehouse({ id: 2, name: "คลังสาขา", district: "จตุจักร" }),
    ]),
  );
  await store.dispatch(itemsApi.util.upsertQueryData("getLowStock", 1, [makeItem({ id: 1, quantity: 1 }), makeItem({ id: 2, quantity: 0 })]));
  return store;
}

describe("Sidebar", () => {
  it("มีเมนูครบทุกหน้า", async () => {
    renderWithProviders(<Sidebar />, { store: await seededStore() });
    const nav = screen.getByRole("navigation", { name: "เมนูหลัก" });
    const labels = within(nav).getAllByRole("link").map((a) => a.textContent);
    expect(labels).toEqual(["แดชบอร์ด", "สินค้าคงคลัง", "ใกล้หมด2", "ประวัติ", "คลังสินค้า & แผนที่", "สนับสนุนผู้พัฒนา"]);
  });

  it("ไฮไลต์เมนูของหน้าปัจจุบัน", async () => {
    renderWithProviders(<Sidebar />, { store: await seededStore(), route: "/history" });
    expect(screen.getByRole("link", { name: "ประวัติ" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "แดชบอร์ด" })).not.toHaveAttribute("aria-current");
  });

  it("แสดงชื่อผู้ใช้และคลังที่ใช้งาน (ยังไม่เลือก = คลังแรก)", async () => {
    renderWithProviders(<Sidebar />, { store: await seededStore() });
    expect(screen.getByText("Admin")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "เลือกคลังสินค้า" })).toHaveTextContent("คลังหลัก");
  });

  it("เลือกคลังอื่น -> อัปเดต store", async () => {
    const user = userEvent.setup();
    const store = await seededStore();
    renderWithProviders(<Sidebar />, { store });
    await user.click(screen.getByRole("combobox", { name: "เลือกคลังสินค้า" }));
    await user.click(screen.getByRole("option", { name: /คลังสาขา/ }));
    expect(store.getState().warehouse.activeId).toBe(2);
  });
});
