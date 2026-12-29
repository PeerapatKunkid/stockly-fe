import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DonatePage from "./DonatePage";
import { renderWithProviders } from "../../test/utils";

// jsdom ไม่มี canvas -> จำลองตัวสร้าง QR ให้คืนรูปปลอม (เก็บข้อความที่ได้รับไว้ตรวจ)
const toDataURL = vi.fn(async (text: string) => `data:image/png;base64,${btoa(text.slice(0, 8))}`);
vi.mock("qrcode", () => ({ default: { toDataURL: (text: string) => toDataURL(text) } }));
vi.mock("canvas-confetti", () => ({ default: vi.fn() }));

describe("DonatePage", () => {
  it("ยังไม่ตั้งค่าหมายเลข -> บอกวิธีตั้งค่า ไม่แสดง QR", () => {
    renderWithProviders(<DonatePage promptPayId="" />);
    expect(screen.getByText(/ยังไม่ได้ตั้งค่าหมายเลขพร้อมเพย์/)).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("ตั้งค่าแล้ว -> แสดง QR ยอดเริ่มต้น และซ่อนเลขกลาง", async () => {
    renderWithProviders(<DonatePage promptPayId="0812345678" displayName="ผู้พัฒนา" />);
    expect(await screen.findByRole("img", { name: /ยอด 59 บาท/ })).toBeInTheDocument();
    expect(screen.getByText(/081-xxx-5678/)).toBeInTheDocument();
    expect(screen.queryByText(/0812345678/)).not.toBeInTheDocument();
    expect(toDataURL).toHaveBeenLastCalledWith(expect.stringContaining("540559.00"));
  });

  it("กดเลือกยอด -> สร้าง QR ใหม่ตามยอด", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DonatePage promptPayId="0812345678" />);
    await user.click(screen.getByRole("radio", { name: "฿199" }));
    expect(screen.getByRole("radio", { name: "฿199" })).toHaveAttribute("aria-checked", "true");
    expect(await screen.findByRole("img", { name: /ยอด 199 บาท/ })).toBeInTheDocument();
  });

  it("กรอกยอดเอง -> ใช้ยอดนั้นแทนปุ่ม", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DonatePage promptPayId="0812345678" />);
    await user.type(screen.getByLabelText("หรือระบุจำนวนเอง"), "35");
    expect(await screen.findByRole("img", { name: /ยอด 35 บาท/ })).toBeInTheDocument();
    expect(screen.getAllByRole("radio").every((r) => r.getAttribute("aria-checked") === "false")).toBe(true);
  });
});
