import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAppSelector } from "../../app/hooks";

// หน้าที่ต้อง login: ยังไม่ login -> ส่งไปหน้า /login
// จำหน้าเดิมไว้ใน state.from เพื่อ login เสร็จแล้วพากลับมาที่เดิม
export function RequireAuth({ children }: { children: ReactNode }) {
  const status = useAppSelector((state) => state.auth.status);
  const location = useLocation();

  if (status !== "authenticated") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

// หน้าสำหรับคนที่ยังไม่ login (เช่นหน้า login): login แล้ว -> ส่งกลับหน้าหลัก
export function GuestOnly({ children }: { children: ReactNode }) {
  const status = useAppSelector((state) => state.auth.status);

  if (status === "authenticated") {
    return <Navigate to="/" replace />;
  }
  return children;
}

// หน้าข้อมูลคลัง: ต้องยอมรับข้อกำหนดก่อน ยังไม่ยอมรับ -> ส่งไปหน้า /terms
// (ใช้ต่อจาก RequireAuth เสมอ ต้องรู้ก่อนว่า login แล้ว)
// หมายเหตุ: นี่เป็นแค่การพาไปหน้าที่ถูก ตัวกันจริงคือ requireTerms ที่หลังบ้าน (ตอบ 403)
export function RequireTerms({ children }: { children: ReactNode }) {
  const termsAccepted = useAppSelector((state) => state.auth.user?.termsAccepted);
  const location = useLocation();

  if (!termsAccepted) {
    return <Navigate to="/terms" replace state={{ from: location.pathname }} />;
  }
  return children;
}

// หน้า /terms: ยอมรับไปแล้ว -> ไม่ต้องอ่านซ้ำ พากลับหน้าที่ตั้งใจจะไป
export function TermsPending({ children }: { children: ReactNode }) {
  const termsAccepted = useAppSelector((state) => state.auth.user?.termsAccepted);
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  if (termsAccepted) {
    return <Navigate to={from} replace />;
  }
  return children;
}
