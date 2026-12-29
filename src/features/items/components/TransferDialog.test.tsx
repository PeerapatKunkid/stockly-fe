import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TransferDialog from "./TransferDialog";
import { authed, makeItem, makeWarehouse, renderWithProviders } from "../../../test/utils";

const main = makeWarehouse({ id: 1, name: "คลังหลัก" });
const branch = makeWarehouse({ id: 2, name: "คลังสาขา", district: "จตุจักร" });

describe("TransferDialog", () => {
  it("มีคลังเดียว -> บอกให้สร้างคลังเพิ่มก่อน", () => {
    renderWithProviders(<TransferDialog item={makeItem()} warehouses={[main]} onClose={vi.fn()} />, { preloadedState: authed() });
    expect(screen.getByText(/ยังไม่มีคลังอื่น/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ยืนยันโอนย้าย" })).toBeDisabled();
  });

  it("ตัวเลือกปลายทางไม่มีคลังต้นทาง", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TransferDialog item={makeItem({ warehouseId: 1 })} warehouses={[main, branch]} onClose={vi.fn()} />, { preloadedState: authed() });
    await user.click(screen.getByRole("combobox", { name: "ไปยังคลัง" }));
    const options = screen.getAllByRole("option").map((o) => o.textContent);
    expect(options).toEqual(["คลังสาขา (เขตจตุจักร)"]);
  });

  it("โอนเกินสต็อก -> แจ้งเตือนและกดยืนยันไม่ได้", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TransferDialog item={makeItem({ quantity: 4 })} warehouses={[main, branch]} onClose={vi.fn()} />, { preloadedState: authed() });
    const input = screen.getByRole("spinbutton", { name: "จำนวน" });
    await user.clear(input);
    await user.type(input, "9");
    expect(screen.getByText(/สต็อกไม่พอ/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ยืนยันโอนย้าย" })).toBeDisabled();

    await user.clear(input);
    await user.type(input, "4");
    expect(screen.getByRole("button", { name: "ยืนยันโอนย้าย" })).toBeEnabled();
  });
});
