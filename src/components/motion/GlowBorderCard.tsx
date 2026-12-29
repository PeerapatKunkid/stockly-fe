import type { ReactNode } from "react";
import { Box } from "@mui/material";

// การ์ดกระจกที่มีขอบเรืองแสงหมุนรอบ
// หลักการ: กล่องนอกมี conic-gradient หมุนอยู่ข้างหลัง (::before) แล้วกล่องในทับไว้ เหลือให้เห็นแค่ขอบ 1.5px
export default function GlowBorderCard({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        position: "relative",
        p: "1.5px",
        borderRadius: "22px",
        overflow: "hidden",
        boxShadow: "0 30px 60px -20px rgba(21,128,61,0.35)",
        "&::before": {
          content: '""',
          position: "absolute",
          inset: "-50%",
          background:
            "conic-gradient(from 0deg, transparent 0deg, #22c55e 60deg, #a3e635 120deg, transparent 180deg, transparent 360deg)",
          animation: "spin 5s linear infinite",
        },
      }}
    >
      <Box
        sx={{
          position: "relative",
          borderRadius: "21px",
          bgcolor: "rgba(255,255,255,0.82)",
          backdropFilter: "blur(20px)",
          p: { xs: 3.5, sm: 4.5 },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
