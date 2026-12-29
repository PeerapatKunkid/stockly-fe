import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import StockDialog from "./StockDialog";
import { authed, makeItem, renderWithProviders } from "../../../test/utils";

describe("StockDialog", () => {
  it("เปิดด้วยสินค้า -> แสดงชื่อสินค้าและปุ่มยืนยันรับเข้า", () => {
    renderWithProviders(<StockDialog item={makeItem({ name: "Packing tape" })} onClose={vi.fn()} />, { preloadedState: authed() });
    expect(screen.getByText(/Packing tape/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ยืนยันรับเข้า" })).toBeEnabled();
  });

  it("เบิกออกเกินจำนวนที่มี -> บอกว่าไม่พอ และกดยืนยันไม่ได้", async () => {
    const user = userEvent.setup();
    renderWithProviders(<StockDialog item={makeItem({ quantity: 3 })} defaultType="out" onClose={vi.fn()} />, { preloadedState: authed() });

    const input = screen.getByRole("spinbutton", { name: "จำนวน" });
    await user.clear(input);
    await user.type(input, "5");

    expect(screen.getByText("ไม่พอ")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ยืนยันเบิกออก" })).toBeDisabled();
  });

  it("สลับเป็นรับเข้า -> จำนวนเท่าไรก็ได้", async () => {
    const user = userEvent.setup();
    renderWithProviders(<StockDialog item={makeItem({ quantity: 3 })} defaultType="out" onClose={vi.fn()} />, { preloadedState: authed() });

    const input = screen.getByRole("spinbutton", { name: "จำนวน" });
    await user.clear(input);
    await user.type(input, "50");
    await user.click(screen.getByRole("radio", { name: /รับเข้า/ }));

    expect(screen.queryByText("ไม่พอ")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ยืนยันรับเข้า" })).toBeEnabled();
  });

  it("item = null -> ไม่แสดง dialog", () => {
    renderWithProviders(<StockDialog item={null} onClose={vi.fn()} />, { preloadedState: authed() });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
