import { Box, Stack, Typography } from "@mui/material";
import { motion } from "motion/react";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";

type Props = {
  size?: "md" | "lg";
};

// โลโก้: กล่องสีเขียวไล่สี + ชื่อแอป (hover แล้วกล่องหมุนเด้ง)
export default function Logo({ size = "md" }: Props) {
  const box = size === "lg" ? 44 : 34;

  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
      <motion.div
        whileHover={{ rotate: [0, -12, 12, -6, 0], scale: 1.1 }}
        transition={{ duration: 0.6 }}
      >
        <Box
          sx={{
            width: box,
            height: box,
            borderRadius: "10px",
            background: "linear-gradient(135deg, #22c55e 0%, #15803d 100%)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            boxShadow: "0 8px 20px -6px rgba(22,163,74,0.6)",
          }}
        >
          <WarehouseRoundedIcon sx={{ fontSize: box * 0.55 }} />
        </Box>
      </motion.div>
      <Typography sx={{ fontWeight: 700, fontSize: size === "lg" ? "1.5rem" : "1.2rem", letterSpacing: "-0.01em" }}>
        Stock<Box component="span" sx={{ color: "primary.main" }}>ly</Box>
      </Typography>
    </Stack>
  );
}
