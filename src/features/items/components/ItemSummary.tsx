import { Box, CardContent, Stack, Typography } from "@mui/material";
import { motion } from "motion/react";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import LayersRoundedIcon from "@mui/icons-material/LayersRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import type { Item } from "../../../types/item";
import { getStockLevel } from "../stockLevel";
import TiltCard from "../../../components/motion/TiltCard";
import CountUp from "../../../components/motion/CountUp";

type Props = {
  items: Item[];
};

// การ์ดสรุปตัวเลขด้านบน: เอียงตามเมาส์ + ตัวเลขวิ่ง
export default function ItemSummary({ items }: Props) {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const lowStock = items.filter((item) => getStockLevel(item) !== "ok").length; // รวมของที่หมดด้วย

  const stats = [
    { label: "รายการสินค้า", value: items.length, icon: <Inventory2RoundedIcon />, color: "34,197,94", gradient: "linear-gradient(135deg,#22c55e,#15803d)" },
    { label: "จำนวนรวม", value: totalQuantity, icon: <LayersRoundedIcon />, color: "16,185,129", gradient: "linear-gradient(135deg,#34d399,#059669)" },
    { label: "ใกล้หมด", value: lowStock, icon: <WarningAmberRoundedIcon />, color: "245,158,11", gradient: "linear-gradient(135deg,#fbbf24,#ea580c)" },
  ];

  return (
    // มือถือก็เรียง 3 ช่องในแถวเดียว (ย่อขนาดตัวอักษร + ไอคอนไปอยู่บนตัวเลขแทน)
    <Stack direction="row" spacing={{ xs: 1, sm: 2 }}>
      {stats.map((stat, i) => (
        <Box key={stat.label} sx={{ flex: 1, minWidth: 0 }}>
          <TiltCard glowColor={stat.color}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2.5 }, "&:last-child": { pb: { xs: 1.5, sm: 2.5 } } }}>
              <Stack direction={{ xs: "column-reverse", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography color="text.secondary" noWrap sx={{ fontSize: { xs: "0.85rem", sm: "1rem" } }}>
                    {stat.label}
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 0.5, fontSize: { xs: "1.7rem", sm: "2.4rem" } }}>
                    <CountUp value={stat.value} />
                  </Typography>
                </Box>
                {/* ไอคอนเด้งเข้ามา แล้วลอยขึ้นลงเบาๆ */}
                <motion.div
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0, y: [0, -4, 0] }}
                  transition={{
                    scale: { type: "spring", delay: 0.3 + i * 0.1 },
                    rotate: { type: "spring", delay: 0.3 + i * 0.1 },
                    y: { duration: 3, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 },
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: 34, sm: 44 },
                      height: { xs: 34, sm: 44 },
                      borderRadius: "12px",
                      display: "grid",
                      placeItems: "center",
                      color: "#fff",
                      background: stat.gradient,
                      boxShadow: `0 10px 20px -8px rgba(${stat.color},0.7)`,
                    }}
                  >
                    {stat.icon}
                  </Box>
                </motion.div>
              </Stack>
            </CardContent>
          </TiltCard>
        </Box>
      ))}
    </Stack>
  );
}
