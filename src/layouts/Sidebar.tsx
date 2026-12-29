import { Link, useLocation } from "react-router";
import { Avatar, Box, Divider, IconButton, MenuItem, Select, Stack, Tooltip, Typography } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";
import { skipToken } from "@reduxjs/toolkit/query";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { useLogout } from "../features/auth/useLogout";
import { useGetLowStockQuery } from "../features/items/itemsApi";
import { useActiveWarehouse } from "../features/warehouses/useActiveWarehouse";
import { warehouseSelected } from "../features/warehouses/warehouseSlice";
import Logo from "../components/Logo";
import { navItems } from "./navItems";

type Props = {
  onNavigate?: () => void; // มือถือ: กดเมนูแล้วปิด drawer
};

// เนื้อหาแถบเมนูซ้าย (ใช้ทั้งแบบติดจอบนคอม และแบบเลื่อนออกมาบนมือถือ)
export default function Sidebar({ onNavigate }: Props) {
  const { pathname } = useLocation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { logout, isLoading: isLoggingOut } = useLogout();
  const { warehouse, warehouses } = useActiveWarehouse();
  // skipToken = ยังไม่รู้คลัง ยังไม่ต้องยิง
  const { data: lowStock = [] } = useGetLowStockQuery(warehouse?.id ?? skipToken);

  return (
    <Stack sx={{ height: "100%", p: 2, gap: 2 }}>
      <Box sx={{ px: 1, pt: 0.5 }}>
        <Logo />
      </Box>

      {/* เลือกคลังที่จะทำงาน: ทุกหน้า (สินค้า/ประวัติ/แดชบอร์ด) แสดงข้อมูลของคลังนี้ */}
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ px: 1, fontWeight: 600 }}>
          คลังที่กำลังใช้งาน
        </Typography>
        <Select
          size="small"
          fullWidth
          value={warehouse?.id ?? ""}
          onChange={(e) => dispatch(warehouseSelected(Number(e.target.value)))}
          inputProps={{ "aria-label": "เลือกคลังสินค้า" }}
          renderValue={() => (
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", minWidth: 0 }}>
              <WarehouseRoundedIcon fontSize="small" sx={{ color: "primary.main" }} />
              <Box sx={{ minWidth: 0 }}>
                <Typography noWrap sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                  {warehouse?.name ?? "..."}
                </Typography>
                <Typography noWrap variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
                  เขต{warehouse?.district}
                </Typography>
              </Box>
            </Stack>
          )}
          sx={{ mt: 0.5, borderRadius: "14px", bgcolor: "rgba(255,255,255,0.8)" }}
        >
          {warehouses.map((w) => (
            <MenuItem key={w.id} value={w.id}>
              <Box>
                <Typography sx={{ fontWeight: 600 }}>{w.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  เขต{w.district} · {w.itemCount} รายการ
                </Typography>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </Box>

      {/* เมนู: แคปซูลสีเขียวไหลไปหาเมนูที่เลือก (layoutId) */}
      <Box component="nav" aria-label="เมนูหลัก" sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
        {navItems.map((item) => {
          const active = pathname === item.to;
          const badge = item.badge === "lowStock" ? lowStock.length : 0;
          const gradient = item.special ? "linear-gradient(135deg,#f472b6,#e11d48)" : "linear-gradient(135deg,#22c55e,#15803d)";
          return (
            <Box key={item.to}>
              {item.special && <Divider sx={{ my: 1 }} />}
              <Box
                component={Link}
                to={item.to}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                sx={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  px: 1.75,
                  py: 1.1,
                  borderRadius: "14px",
                  textDecoration: "none",
                  fontWeight: 600,
                  fontSize: "1.05rem",
                  color: active ? "#fff" : item.special ? "#e11d48" : "text.secondary",
                  transition: "color .25s, background-color .25s",
                  "&:hover": { color: active ? "#fff" : item.special ? "#be123c" : "primary.dark", bgcolor: active ? undefined : "rgba(0,0,0,0.035)" },
                  "& .nav-icon": { transition: "transform .3s cubic-bezier(.34,1.56,.64,1)" },
                  "&:hover .nav-icon": { transform: item.special ? "scale(1.3)" : "rotate(-10deg) scale(1.15)" },
                }}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    style={{ position: "absolute", inset: 0, borderRadius: 14, background: gradient, boxShadow: "0 8px 20px -10px rgba(0,0,0,0.5)" }}
                  />
                )}
                <Box className="nav-icon" sx={{ position: "relative", display: "flex", "& svg": { fontSize: 22 } }}>
                  {item.icon}
                </Box>
                <Box component="span" sx={{ position: "relative", flex: 1 }}>
                  {item.label}
                </Box>
                <AnimatePresence mode="popLayout">
                  {badge > 0 && (
                    <motion.span
                      key={badge}
                      initial={{ scale: 0, rotate: -30 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 15 }}
                      style={{
                        position: "relative",
                        minWidth: 22,
                        height: 22,
                        padding: "0 6px",
                        borderRadius: 99,
                        display: "grid",
                        placeItems: "center",
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#fff",
                        background: "linear-gradient(135deg,#fb923c,#dc2626)",
                      }}
                    >
                      {badge}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* ผู้ใช้ + ออกจากระบบ (ชิดล่างสุด) */}
      <Stack direction="row" spacing={1.25} sx={{ mt: "auto", p: 1.25, alignItems: "center", borderRadius: "14px", bgcolor: "rgba(255,255,255,0.75)", border: "1px solid", borderColor: "divider" }}>
        <Box sx={{ p: "2px", borderRadius: "50%", background: "conic-gradient(#22c55e, #a3e635, #10b981, #22c55e)" }}>
          <Avatar sx={{ width: 32, height: 32, fontSize: 14, bgcolor: "#fff", color: "primary.dark", fontWeight: 700 }}>
            {user?.name.charAt(0).toUpperCase()}
          </Avatar>
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 600, lineHeight: 1.2 }}>
            {user?.name}
          </Typography>
          <Typography noWrap variant="caption" color="text.secondary">
            @{user?.username}
          </Typography>
        </Box>
        <Tooltip title="ออกจากระบบ">
          <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.85 }}>
            <IconButton onClick={logout} disabled={isLoggingOut} size="small" aria-label="ออกจากระบบ">
              <LogoutRoundedIcon fontSize="small" />
            </IconButton>
          </motion.div>
        </Tooltip>
      </Stack>
    </Stack>
  );
}
