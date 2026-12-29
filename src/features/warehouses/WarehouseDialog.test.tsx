import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import WarehouseDialog from "./WarehouseDialog";
import { authed, makeWarehouse, renderWithProviders } from "../../test/utils";

const districts = ["จตุจักร", "บางรัก", "ลาดกระบัง"];

describe("WarehouseDialog", () => {
  it("สร้างใหม่: ต้องกรอกชื่อและเลือกเขตก่อนถึงกดได้", async () => {
    const user = userEvent.setup();
    renderWithProviders(<WarehouseDialog state={{ mode: "create" }} districts={districts} onClose={vi.fn()} />, { preloadedState: authed() });
    const submit = screen.getByRole("button", { name: "สร้างคลัง" });
    expect(submit).toBeDisabled();

    await user.type(screen.getByLabelText(/ชื่อคลัง/), "คลังใหม่");
    expect(submit).toBeDisabled();

    await user.click(screen.getByRole("combobox", { name: /เขต/ }));
    await user.click(screen.getByRole("option", { name: "ลาดกระบัง" }));
    expect(submit).toBeEnabled();
  });

  it("คลิกเขตบนแผนที่มา -> เลือกเขตไว้ให้แล้ว", () => {
    renderWithProviders(<WarehouseDialog state={{ mode: "create", district: "บางรัก" }} districts={districts} onClose={vi.fn()} />, { preloadedState: authed() });
    expect(screen.getByRole("combobox", { name: /เขต/ })).toHaveValue("บางรัก");
  });

  it("แก้ไข: ใส่ค่าเดิมไว้ในฟอร์ม", () => {
    const w = makeWarehouse({ name: "คลังเก่า", district: "จตุจักร", address: "ถนนพหลโยธิน" });
    renderWithProviders(<WarehouseDialog state={{ mode: "edit", warehouse: w }} districts={districts} onClose={vi.fn()} />, { preloadedState: authed() });
    expect(screen.getByText("แก้ไขคลังสินค้า")).toBeInTheDocument();
    expect(screen.getByLabelText(/ชื่อคลัง/)).toHaveValue("คลังเก่า");
    expect(screen.getByRole("combobox", { name: /เขต/ })).toHaveValue("จตุจักร");
    expect(screen.getByLabelText("ที่อยู่")).toHaveValue("ถนนพหลโยธิน");
  });
});
