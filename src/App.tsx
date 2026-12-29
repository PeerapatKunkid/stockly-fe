import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { Box, CircularProgress } from "@mui/material";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { AnimatePresence } from "motion/react";
import { useAppDispatch, useAppSelector } from "./app/hooks";
import { restoreSession } from "./features/auth/authSlice";
import { GuestOnly, RequireAuth, RequireTerms, TermsPending } from "./features/auth/RouteGuards";
import LoginPage from "./features/auth/LoginPage";
import ItemsPage from "./features/items/ItemsPage";
import LowStockPage from "./features/lowStock/LowStockPage";
import HistoryPage from "./features/history/HistoryPage";
import DashboardPage from "./features/dashboard/DashboardPage";
import DonatePage from "./features/donate/DonatePage";
import TermsPage from "./features/terms/TermsPage";
import AppLayout from "./layouts/AppLayout";
import FullPageLoader from "./components/FullPageLoader";

// หน้าคลังมีแผนที่ (ข้อมูลเขต + three.js) -> แยกไฟล์ โหลดเมื่อเปิดหน้านี้เท่านั้น
const WarehousesPage = lazy(() => import("./features/warehouses/WarehousesPage"));

function Lazy({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <Box sx={{ py: 10, display: "grid", placeItems: "center" }}>
          <CircularProgress size={28} />
        </Box>
      }
    >
      {children}
    </Suspense>
  );
}

// routes ทั้งหมด ห่อด้วย AnimatePresence เพื่อให้หน้าเก่าเล่น exit animation ก่อนหน้าใหม่เข้ามา
function AnimatedRoutes() {
  const location = useLocation();
  // key เปลี่ยน = AnimatePresence รู้ว่าเปลี่ยนหน้าแล้ว (login <-> terms <-> app)
  // เมนูต่างๆ ในแอปใช้ key "app" เดียวกัน (AppLayout ไม่ต้องเล่นใหม่ทั้งหน้า แค่เนื้อหาข้างในเลื่อน)
  const pageKey = ["/login", "/terms"].includes(location.pathname) ? location.pathname : "app";

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={pageKey}>
        {/* หน้า login: เข้าได้เฉพาะคนที่ยังไม่ login */}
        <Route
          path="/login"
          element={
            <GuestOnly>
              <LoginPage />
            </GuestOnly>
          }
        />

        {/* ข้อกำหนดการใช้งาน: ต้อง login แล้ว แต่ยังไม่เคยยอมรับ */}
        <Route
          path="/terms"
          element={
            <RequireAuth>
              <TermsPending>
                <TermsPage />
              </TermsPending>
            </RequireAuth>
          }
        />

        {/* หน้าที่ต้อง login + ยอมรับข้อกำหนดแล้ว: ใช้ AppLayout เป็นโครง (มีแถบเมนูซ้าย) */}
        <Route
          element={
            <RequireAuth>
              <RequireTerms>
                <AppLayout />
              </RequireTerms>
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="items" element={<ItemsPage />} />
          <Route path="low-stock" element={<LowStockPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route
            path="warehouses"
            element={
              <Lazy>
                <WarehousesPage />
              </Lazy>
            }
          />
          <Route path="donate" element={<DonatePage />} />
        </Route>

        {/* path อื่นๆ -> กลับหน้าหลัก */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.auth.status);

  // เปิดเว็บครั้งแรก: เช็คว่ายัง login ค้างอยู่ไหม (ใช้ refresh cookie ขอ access token ใหม่)
  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  return (
    <AnimatePresence mode="wait">
      {/* ยังเช็คไม่เสร็จ อย่าเพิ่งตัดสินใจว่าจะไปหน้าไหน */}
      {status === "checking" ? (
        <FullPageLoader key="loader" />
      ) : (
        <BrowserRouter key="router">
          <AnimatedRoutes />
        </BrowserRouter>
      )}
    </AnimatePresence>
  );
}
