import { useState, type ReactNode } from "react";
import {
  Box,
  Card,
  IconButton,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineRounded";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import SwapVertRoundedIcon from "@mui/icons-material/SwapVertRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import SearchOffRoundedIcon from "@mui/icons-material/SearchOffRounded";
import type { Item } from "../../../types/item";
import type { Warehouse } from "../../../types/warehouse";
import { getErrorMessage } from "../../../services/api";
import { useDeleteItemMutation } from "../itemsApi";
import { useToast } from "../../../components/toast/ToastProvider";
import CountUp from "../../../components/motion/CountUp";
import StockChip from "./StockChip";
import StockDialog from "./StockDialog";
import EditItemDialog from "./EditItemDialog";
import ProductDialog from "./ProductDialog";
import TransferDialog from "./TransferDialog";
import ProductThumb from "../../../components/product/ProductThumb";
import { getStockLevel, stockLevelMeta } from "../stockLevel";

// motion.create = ทำให้ component ของ MUI รับ props ของ motion ได้ (initial, animate, exit, layout)
const MotionRow = motion.create(TableRow);

type Props = {
  items: Item[];
  isLoading: boolean;
  newItemId: number | null;
  warehouses?: Warehouse[]; // สำหรับ dialog โอนย้าย
  filtered?: boolean; // true = มีการค้นหา/กรองอยู่ (ข้อความตอนว่างจะต่างกัน)
};

// ปุ่มไอคอนในแถว: hover แล้วเด้ง + เปลี่ยนสีตาม color
function RowAction({ title, color, onClick, children }: { title: string; color: string; onClick: () => void; children: ReactNode }) {
  return (
    <Tooltip title={title}>
      <motion.span whileHover={{ y: -2, scale: 1.12 }} whileTap={{ scale: 0.85 }} style={{ display: "inline-flex" }}>
        <IconButton
          size="small"
          aria-label={title}
          onClick={onClick}
          sx={{ color: "text.secondary", "&:hover": { color, bgcolor: "rgba(0,0,0,0.04)" } }}
        >
          {children}
        </IconButton>
      </motion.span>
    </Tooltip>
  );
}

// ตารางรายการสินค้า
export default function ItemTable({ items, isLoading, newItemId, warehouses = [], filtered = false }: Props) {
  const [deleteItem] = useDeleteItemMutation();
  const toast = useToast();
  // ใช้เทียบความยาวหลอดสต็อก (ตัวที่มากที่สุด = เต็มหลอด)
  const maxQuantity = Math.max(1, ...items.map((item) => item.quantity));
  const [stockTarget, setStockTarget] = useState<Item | null>(null); // สินค้าที่กำลังปรับสต็อก
  const [editTarget, setEditTarget] = useState<Item | null>(null); // สินค้าที่กำลังแก้ไข
  const [transferTarget, setTransferTarget] = useState<Item | null>(null); // สินค้าที่กำลังโอนย้าย
  const [productId, setProductId] = useState<number | null>(null); // สินค้าที่เปิดดูรูป / 3D
  const [flashId, setFlashId] = useState<number | null>(null); // แถวที่เพิ่งเปลี่ยน -> กะพริบเขียว
  const highlightId = flashId ?? newItemId;

  // กะพริบแถวที่เพิ่งแก้ แล้วล้างค่าทิ้ง (แก้แถวเดิมซ้ำ จะได้กะพริบใหม่ได้)
  function flash(id: number) {
    setFlashId(id);
    setTimeout(() => setFlashId((current) => (current === id ? null : current)), 2200);
  }

  async function handleDelete(item: Item) {
    try {
      await deleteItem(item.id).unwrap();
      toast(`ลบ "${item.name}" แล้ว`, "info");
    } catch (e) {
      toast(getErrorMessage(e), "error");
    }
  }

  // ค้นหาแล้วไม่เจอ
  if (!isLoading && items.length === 0 && filtered) {
    return (
      <Card>
        <Stack spacing={1.5} sx={{ py: 6, alignItems: "center", color: "text.secondary" }}>
          <SearchOffRoundedIcon sx={{ fontSize: 48, color: "text.disabled" }} />
          <Typography>ไม่พบสินค้าที่ตรงกับการค้นหา</Typography>
        </Stack>
      </Card>
    );
  }

  // ยังไม่มีสินค้า: กล่องเด้งดึ๋งๆ
  if (!isLoading && items.length === 0) {
    return (
      <Card>
        <Stack spacing={1.5} sx={{ py: 7, alignItems: "center", color: "text.secondary" }}>
          <motion.div
            animate={{ y: [0, -16, 0], rotate: [0, -8, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <Inventory2OutlinedIcon sx={{ fontSize: 56, color: "primary.light" }} />
          </motion.div>
          <Typography>ยังไม่มีสินค้า เริ่มเพิ่มสินค้าชิ้นแรกได้จากฟอร์มด้านบน</Typography>
        </Stack>
      </Card>
    );
  }

  return (
    <Card sx={{ bgcolor: "rgba(255,255,255,0.85)", backdropFilter: "blur(12px)" }}>
      {/* TableContainer ตั้ง overflow-x: auto ไว้ (มือถือเลื่อนตารางแนวนอนได้)
          ผลข้างเคียงคือแกน y กลายเป็น auto ตามไปด้วย ตอน hover รูปย่อขยายเลยขอบนิดเดียวก็มี scrollbar แนวตั้งโผล่
          -> ปิดแกน y ไว้ (ตารางไม่ต้องเลื่อนแนวตั้งเองอยู่แล้ว หน้าเว็บเลื่อนแทน) */}
      <TableContainer sx={{ overflowY: "hidden" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>รหัส</TableCell>
              <TableCell>ชื่อสินค้า</TableCell>
              <TableCell sx={{ minWidth: { sm: 160 } }}>จำนวน</TableCell>
              <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>สถานะ</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {/* กำลังโหลด: แถวโครงร่างที่มีคลื่นแสงวิ่ง */}
            {isLoading &&
              [0, 1, 2].map((i) => (
                <TableRow key={`skeleton-${i}`}>
                  {[40, 160, 120, 70, 30].map((w, j) => (
                    <TableCell key={j} sx={j === 0 ? { display: { xs: "none", sm: "table-cell" } } : j === 3 ? { display: { xs: "none", md: "table-cell" } } : undefined}>
                      <Skeleton animation="wave" width={w} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {/* AnimatePresence: แถวที่ถูกลบจะไถลออกขวาก่อนหายไป */}
            <AnimatePresence initial={true}>
              {items.map((item, i) => (
                <MotionRow
                  key={item.id}
                  hover
                  layout // แถวอื่นเลื่อนขึ้นมาแทนที่แบบนุ่มๆ
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 80, transition: { duration: 0.25 } }}
                  transition={{ type: "spring", stiffness: 300, damping: 28, delay: Math.min(i * 0.06, 0.4) }}
                  sx={item.id === highlightId ? { animation: "flash-green 2.2s ease-out" } : undefined}
                >
                  <TableCell sx={{ color: "text.secondary", width: 72, display: { xs: "none", sm: "table-cell" } }}>#{item.id}</TableCell>
                  <TableCell sx={{ fontWeight: 500 }}>
                    {/* กดรูปย่อ -> เปิดดูรูป / 3D */}
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <ProductThumb item={item} onClick={() => setProductId(item.id)} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 500, lineHeight: 1.3 }}>{item.name}</Typography>
                        {/* SKU + หมวดหมู่ แสดงเป็นบรรทัดเล็กใต้ชื่อ */}
                        {(item.sku || item.category) && (
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            {[item.sku, item.category].filter(Boolean).join(" · ")}
                          </Typography>
                        )}
                        {/* มือถือ: ซ่อนคอลัมน์สถานะ แสดงชิปใต้ชื่อแทน */}
                        <Box sx={{ display: { xs: "block", md: "none" }, mt: 0.5 }}>
                          <StockChip quantity={item.quantity} minStock={item.minStock} />
                        </Box>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <Typography sx={{ minWidth: { sm: 44 }, fontVariantNumeric: "tabular-nums" }}>
                        <CountUp value={item.quantity} />
                      </Typography>
                      {/* หลอดสต็อก: วิ่งจาก 0 ไปความยาวจริง */}
                      <Box sx={{ flex: 1, height: 6, borderRadius: 3, bgcolor: "rgba(0,0,0,0.06)", overflow: "hidden", display: { xs: "none", sm: "block" } }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(item.quantity / maxQuantity) * 100}%` }}
                          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 + Math.min(i * 0.06, 0.4) }}
                          style={{ height: "100%", borderRadius: 3, background: stockLevelMeta[getStockLevel(item)].gradient }}
                        />
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>
                    <StockChip quantity={item.quantity} minStock={item.minStock} />
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap", px: { xs: 0.5, sm: 2 } }}>
                    <RowAction title="ปรับสต็อก" color="#16a34a" onClick={() => setStockTarget(item)}>
                      <SwapVertRoundedIcon fontSize="small" />
                    </RowAction>
                    <RowAction title="โอนย้าย" color="#0369a1" onClick={() => setTransferTarget(item)}>
                      <LocalShippingRoundedIcon fontSize="small" />
                    </RowAction>
                    <RowAction title="แก้ไข" color="#0284c7" onClick={() => setEditTarget(item)}>
                      <EditRoundedIcon fontSize="small" />
                    </RowAction>
                    {/* hover แล้วถังขยะส่ายหัว */}
                    <Tooltip title="ลบ">
                      <motion.span
                        whileHover={{ rotate: [0, -15, 15, -10, 0], scale: 1.15 }}
                        whileTap={{ scale: 0.8 }}
                        style={{ display: "inline-flex" }}
                      >
                        <IconButton
                          size="small"
                          aria-label={`ลบ ${item.name}`}
                          onClick={() => handleDelete(item)}
                          sx={{ color: "text.secondary", "&:hover": { color: "error.main", bgcolor: "rgba(239,68,68,0.08)" } }}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </motion.span>
                    </Tooltip>
                  </TableCell>
                </MotionRow>
              ))}
            </AnimatePresence>
          </TableBody>
        </Table>
      </TableContainer>

      <StockDialog item={stockTarget} onClose={() => setStockTarget(null)} onDone={flash} />
      <EditItemDialog item={editTarget} onClose={() => setEditTarget(null)} onDone={flash} />
      <TransferDialog item={transferTarget} warehouses={warehouses} onClose={() => setTransferTarget(null)} onDone={flash} />
      <ProductDialog itemId={productId} onClose={() => setProductId(null)} />
    </Card>
  );
}
