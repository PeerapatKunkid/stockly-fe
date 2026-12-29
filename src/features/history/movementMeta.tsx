import type { ReactNode } from "react";
import MoveToInboxRoundedIcon from "@mui/icons-material/MoveToInboxRounded";
import OutboxRoundedIcon from "@mui/icons-material/OutboxRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import CallReceivedRoundedIcon from "@mui/icons-material/CallReceivedRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import type { MovementType } from "../../types/item";

// หน้าตาของแต่ละประเภท (ใช้ทั้งหน้าประวัติและแดชบอร์ด)
export const movementMeta: Record<MovementType, { label: string; sign: string; icon: ReactNode; gradient: string; color: string }> = {
  in: { label: "รับเข้า", sign: "+", icon: <MoveToInboxRoundedIcon fontSize="small" />, gradient: "linear-gradient(135deg,#22c55e,#15803d)", color: "#15803d" },
  out: { label: "เบิกออก", sign: "−", icon: <OutboxRoundedIcon fontSize="small" />, gradient: "linear-gradient(135deg,#fb923c,#ea580c)", color: "#c2410c" },
  initial: { label: "ยอดตั้งต้น", sign: "+", icon: <AutoAwesomeRoundedIcon fontSize="small" />, gradient: "linear-gradient(135deg,#38bdf8,#0284c7)", color: "#0369a1" },
  transfer_in: { label: "โอนเข้า", sign: "+", icon: <CallReceivedRoundedIcon fontSize="small" />, gradient: "linear-gradient(135deg,#a78bfa,#6d28d9)", color: "#6d28d9" },
  transfer_out: { label: "โอนออก", sign: "−", icon: <LocalShippingRoundedIcon fontSize="small" />, gradient: "linear-gradient(135deg,#f472b6,#be185d)", color: "#be185d" },
};
