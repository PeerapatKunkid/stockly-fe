import type { ReactNode } from "react";
import { Box } from "@mui/material";

// ตัวอักษรไล่สีเขียวที่สีเลื่อนไปเรื่อยๆ
export default function GradientText({ children }: { children: ReactNode }) {
  return (
    <Box
      component="span"
      sx={{
        background: "linear-gradient(90deg, #15803d, #22c55e, #84cc16, #10b981, #15803d)",
        backgroundSize: "200% auto",
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        color: "transparent",
        animation: "gradient-pan 6s linear infinite",
      }}
    >
      {children}
    </Box>
  );
}
