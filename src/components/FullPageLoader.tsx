import { Box, Stack } from "@mui/material";
import { motion } from "motion/react";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";

// แสดงตอนเปิดเว็บและกำลังเช็คว่ายัง login อยู่ไหม: โลโก้เต้น + จุด 3 จุดเด้ง
export default function FullPageLoader() {
  return (
    <motion.div exit={{ opacity: 0, scale: 1.2 }} transition={{ duration: 0.3 }}>
      <Stack sx={{ minHeight: "100vh", alignItems: "center", justifyContent: "center", gap: 3 }}>
        <motion.div
          animate={{ scale: [1, 1.12, 1], rotate: [0, 6, -6, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: "18px",
              background: "linear-gradient(135deg, #22c55e, #15803d)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              boxShadow: "0 16px 40px -10px rgba(22,163,74,0.7)",
            }}
          >
            <WarehouseRoundedIcon sx={{ fontSize: 34 }} />
          </Box>
        </motion.div>

        <Stack direction="row" spacing={1}>
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{ y: [0, -10, 0], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
              style={{ width: 8, height: 8, borderRadius: "50%", background: "#16a34a" }}
            />
          ))}
        </Stack>
      </Stack>
    </motion.div>
  );
}
