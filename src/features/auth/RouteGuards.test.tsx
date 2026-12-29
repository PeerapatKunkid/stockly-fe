import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router";
import { GuestOnly, RequireAuth, RequireTerms, TermsPending } from "./RouteGuards";
import { authed, renderWithProviders, testUser } from "../../test/utils";

// ชุด route จำลอง: แต่ละหน้าแสดงแค่ชื่อของตัวเอง จะได้เช็คว่าถูกพาไปไหน
function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><p>หน้า login</p></GuestOnly>} />
      <Route path="/terms" element={<RequireAuth><TermsPending><p>หน้าข้อกำหนด</p></TermsPending></RequireAuth>} />
      <Route path="/" element={<RequireAuth><RequireTerms><p>หน้าแดชบอร์ด</p></RequireTerms></RequireAuth>} />
      <Route path="/items" element={<RequireAuth><RequireTerms><p>หน้าสินค้า</p></RequireTerms></RequireAuth>} />
    </Routes>
  );
}

describe("RouteGuards", () => {
  it("ยังไม่ login เข้าหน้าในแอป -> ไปหน้า login", () => {
    renderWithProviders(<AppRoutes />, { route: "/items", preloadedState: { auth: { accessToken: null, user: null, status: "guest" } } });
    expect(screen.getByText("หน้า login")).toBeInTheDocument();
  });

  it("login แล้ว + ยอมรับข้อกำหนดแล้ว -> เข้าได้", () => {
    renderWithProviders(<AppRoutes />, { route: "/items", preloadedState: authed() });
    expect(screen.getByText("หน้าสินค้า")).toBeInTheDocument();
  });

  it("login แล้วแต่ยังไม่ยอมรับข้อกำหนด -> ไปหน้าข้อกำหนด", () => {
    renderWithProviders(<AppRoutes />, { route: "/items", preloadedState: authed({ ...testUser, termsAccepted: false }) });
    expect(screen.getByText("หน้าข้อกำหนด")).toBeInTheDocument();
  });

  it("login แล้วเปิดหน้า login -> กลับหน้าหลัก", () => {
    renderWithProviders(<AppRoutes />, { route: "/login", preloadedState: authed() });
    expect(screen.getByText("หน้าแดชบอร์ด")).toBeInTheDocument();
  });

  it("ยอมรับข้อกำหนดแล้วเปิด /terms -> ไม่ต้องอ่านซ้ำ", () => {
    renderWithProviders(<AppRoutes />, { route: "/terms", preloadedState: authed() });
    expect(screen.getByText("หน้าแดชบอร์ด")).toBeInTheDocument();
  });
});
