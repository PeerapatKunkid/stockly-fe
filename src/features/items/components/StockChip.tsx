import { Chip } from "@mui/material";
import { alpha } from "@mui/material/styles";
import type { Item } from "../../../types/item";
import { getStockLevel, stockLevelMeta } from "../stockLevel";

type Props = Pick<Item, "quantity" | "minStock">;

// ป้ายสถานะสต็อก แบบสีอ่อน (soft): พื้นสีจางๆ + ตัวอักษรสีเข้ม
export default function StockChip({ quantity, minStock }: Props) {
  const status = stockLevelMeta[getStockLevel({ quantity, minStock })];

  return (
    <Chip
      label={status.label}
      size="small"
      sx={(theme) => ({
        color: theme.palette[status.color].dark,
        bgcolor: alpha(theme.palette[status.color].main, 0.1),
      })}
    />
  );
}
