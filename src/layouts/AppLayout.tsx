import { useState } from "react";
import { useLocation, useOutlet } from "react-router";
import { AppBar, Box, Drawer, IconButton, Toolbar, Typography, useMediaQuery, useTheme } from "@mui/material";
import { AnimatePresence, motion, type Variants } from "motion/react";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import AnimatedBackground from "../components/motion/AnimatedBackground";
import Logo from "../components/Logo";
import { useActiveWarehouse } from "../features/warehouses/useActiveWarehouse";
import Sidebar from "./Sidebar";
import { navItems } from "./navItems";

export const SIDEBAR_WIDTH = 272;

// เปลี่ยนหน้า: หน้าเก่าไถลออก หน้าใหม่ไถลเข้า ตามทิศทาง (direction 1 = เมนูล่างกว่า, -1 = เมนูบนกว่า)
const pageSlide: Variants = {
  enter: (direction: number) => ({ opacity: 0, y: 40 * direction, filter: "blur(6px)" }),
  center: { opacity: 1, y: 0, filter: "blur(0px)", transition: { type: "spring", stiffness: 260, damping: 28 } },
  exit: (direction: number) => ({ opacity: 0, y: -40 * direction, filter: "blur(6px)", transition: { duration: 0.16 } }),
};

// โครงหน้าหลัง login: แถบเมนูซ้าย + เนื้อหาของแต่ละหน้า
// - จอกว้าง (md ขึ้นไป): เมนูติดจอทางซ้ายตลอด
// - มือถือ/แท็บเล็ต: แถบด้านบนมีปุ่ม ☰ กดแล้วเมนูเลื่อนออกมาจากซ้าย
export default function AppLayout() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  // useOutlet แทน <Outlet /> เพื่อให้ AnimatePresence เก็บหน้าเก่าไว้เล่น exit animation ได้
  const outlet = useOutlet();
  const { warehouse } = useActiveWarehouse();

  // จำเมนูก่อนหน้า เพื่อรู้ว่าเลื่อนขึ้นหรือลง
  // (setState ระหว่าง render ได้ ถ้ามีเงื่อนไขกันวนซ้ำ = วิธีที่ React แนะนำสำหรับ "ค่าที่ขึ้นกับ prop ก่อนหน้า")
  const navIndex = Math.max(0, navItems.findIndex((item) => item.to === pathname));
  const [nav, setNav] = useState({ index: navIndex, direction: 1 });
  if (nav.index !== navIndex) setNav({ index: navIndex, direction: navIndex > nav.index ? 1 : -1 });

  const paperSx = { width: SIDEBAR_WIDTH, border: 0, bgcolor: "rgba(247,249,248,0.82)", backdropFilter: "blur(18px)" };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex" }}>
      <AnimatedBackground variant="subtle" />

      {isDesktop ? (
        // เมนูติดจอ: เลื่อนเข้ามาจากซ้ายตอนเข้าหน้า
        <motion.div
          initial={{ x: -SIDEBAR_WIDTH }}
          animate={{ x: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 28 }}
          style={{ width: SIDEBAR_WIDTH, flexShrink: 0, position: "sticky", top: 0, height: "100vh", zIndex: 10 }}
        >
          <Box sx={{ ...paperSx, height: "100%", borderRight: "1px solid", borderColor: "divider" }}>
            <Sidebar />
          </Box>
        </motion.div>
      ) : (
        <>
          <AppBar position="fixed" sx={{ bgcolor: "rgba(255,255,255,0.75) !important", backdropFilter: "blur(16px)" }}>
            <Toolbar sx={{ gap: 1 }}>
              <IconButton edge="start" onClick={() => setMobileOpen(true)} aria-label="เปิดเมนู">
                <MenuRoundedIcon />
              </IconButton>
              <Logo />
              <Typography variant="body2" color="text.secondary" noWrap sx={{ ml: "auto", maxWidth: "40%" }}>
                {warehouse?.name}
              </Typography>
            </Toolbar>
          </AppBar>
          {/* keepMounted = เปิดครั้งต่อไปเร็วขึ้น (ไม่ต้องสร้างใหม่) */}
          <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }} slotProps={{ paper: { sx: paperSx } }}>
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </Drawer>
        </>
      )}

      {/* overflowX clip = ซ่อนส่วนที่ไถลเลยขอบระหว่างเปลี่ยนหน้า (ไม่ให้มี scrollbar แนวนอนโผล่) */}
      <Box
        component="main"
        sx={{ position: "relative", zIndex: 1, flex: 1, minWidth: 0, px: { xs: 2, sm: 3, lg: 5 }, pt: { xs: 10, md: 4 }, pb: 6, overflowX: "clip" }}
      >
        <Box sx={{ maxWidth: 1080, mx: "auto" }}>
          <AnimatePresence mode="wait" custom={nav.direction}>
            {/* key = path -> เปลี่ยนเมนู = ถือเป็นหน้าใหม่ */}
            <motion.div key={pathname} custom={nav.direction} variants={pageSlide} initial="enter" animate="center" exit="exit">
              {outlet}
            </motion.div>
          </AnimatePresence>
        </Box>
      </Box>
    </Box>
  );
}
