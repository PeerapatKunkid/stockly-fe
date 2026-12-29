import { Box } from "@mui/material";
import { motion } from "motion/react";
import type { Item } from "../../types/item";
import { itemHue, shapeMeta } from "./shapes";

type Props = { item: Item; size?: number; onClick?: () => void };

// รูปย่อสินค้า (2D) ในตาราง: มีรูป = โชว์รูป, ไม่มี = ไอคอนรูปทรงบนพื้นสีประจำสินค้า
// มุมขวาล่างมีป้าย "3D" บอกว่ากดดูแบบ 3D ได้
export default function ProductThumb({ item, size = 44, onClick }: Props) {
  const hue = itemHue(item.id);
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={`ดูรูปและโมเดล 3D ของ ${item.name}`}
      // hover: ขยาย 1.6 เท่า ลอยขึ้นมาทับของข้างๆ (zIndex) และขยายออกทางขวา (transformOrigin ซ้าย)
      // ไม่ให้ทับคอลัมน์รหัสทางซ้าย ขนาดนี้ยังไม่ล้นความสูงของแถว
      whileHover={{ scale: 1.6, rotate: -3, zIndex: 5 }}
      whileTap={{ scale: 1.4 }}
      transition={{ type: "spring", stiffness: 380, damping: 18 }}
      style={{ position: "relative", width: size, height: size, padding: 0, border: 0, background: "none", cursor: "pointer", flexShrink: 0, transformOrigin: "left center" }}
    >
      <Box
        sx={{
          width: "100%",
          height: "100%",
          borderRadius: "12px",
          overflow: "hidden",
          display: "grid",
          placeItems: "center",
          fontSize: size * 0.5,
          background: item.imageUrl ? "#fff" : `linear-gradient(135deg, hsl(${hue} 80% 92%), hsl(${hue} 70% 80%))`,
          boxShadow: "0 4px 10px -4px rgba(0,0,0,0.25), inset 0 0 0 1px rgba(0,0,0,0.06)",
          transition: "box-shadow .25s",
          // ตอนขยาย เงาเข้มขึ้น ดูลอยขึ้นมาจากตาราง
          "button:hover > &": { boxShadow: "0 14px 28px -10px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(0,0,0,0.06)" },
        }}
      >
        {item.imageUrl ? (
          <img src={item.imageUrl} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          shapeMeta[item.modelShape].emoji
        )}
      </Box>
      <Box
        component="span"
        sx={{
          position: "absolute",
          right: -5,
          bottom: -5,
          px: 0.5,
          borderRadius: "6px",
          fontSize: 10,
          fontWeight: 800,
          lineHeight: "16px",
          color: "#fff",
          background: "linear-gradient(135deg,#22c55e,#15803d)",
          boxShadow: "0 0 0 2px #fff",
        }}
      >
        3D
      </Box>
    </motion.button>
  );
}
