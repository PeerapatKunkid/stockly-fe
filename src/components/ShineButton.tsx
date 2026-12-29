import { Button, type ButtonProps } from "@mui/material";
import { motion } from "motion/react";

// ปุ่มที่มีแสงวิ่งผ่านเป็นระยะ + กดแล้วยุบ
export default function ShineButton({ sx, ...props }: ButtonProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      style={{ display: "flex", width: props.fullWidth ? "100%" : undefined }}
    >
      <Button
        variant="contained"
        {...props}
        sx={[
          {
            position: "relative",
            overflow: "hidden",
            flex: 1, // ยืดเต็มกล่องที่ห่ออยู่ (มือถือจะได้ปุ่มเต็มความกว้าง)
            background: "linear-gradient(135deg, #22c55e 0%, #16a34a 50%, #15803d 100%)",
            boxShadow: "0 10px 24px -8px rgba(22,163,74,0.65)",
            "&::after": {
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              width: "40%",
              height: "100%",
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
              animation: "shine 3.2s ease-in-out infinite",
            },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      />
    </motion.div>
  );
}
