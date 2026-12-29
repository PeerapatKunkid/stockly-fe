import type { ReactNode } from "react";
import SpaceDashboardRoundedIcon from "@mui/icons-material/SpaceDashboardRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import NotificationImportantRoundedIcon from "@mui/icons-material/NotificationImportantRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import MapRoundedIcon from "@mui/icons-material/MapRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";

export type NavItem = {
  to: string;
  label: string;
  icon: ReactNode;
  badge?: "lowStock"; // ตัวเลขแจ้งเตือนข้างเมนู
  special?: boolean; // เมนูพิเศษ (สีชมพู) เช่น donate
};

// เมนูทั้งหมด (ลำดับนี้ใช้ตัดสินทิศทาง animation ตอนเปลี่ยนหน้าด้วย: ไปเมนูล่าง = หน้าใหม่ไถลขึ้นมา)
export const navItems: NavItem[] = [
  { to: "/", label: "แดชบอร์ด", icon: <SpaceDashboardRoundedIcon /> },
  { to: "/items", label: "สินค้าคงคลัง", icon: <Inventory2RoundedIcon /> },
  { to: "/low-stock", label: "ใกล้หมด", icon: <NotificationImportantRoundedIcon />, badge: "lowStock" },
  { to: "/history", label: "ประวัติ", icon: <HistoryRoundedIcon /> },
  { to: "/warehouses", label: "คลังสินค้า & แผนที่", icon: <MapRoundedIcon /> },
  { to: "/donate", label: "สนับสนุนผู้พัฒนา", icon: <FavoriteRoundedIcon />, special: true },
];
