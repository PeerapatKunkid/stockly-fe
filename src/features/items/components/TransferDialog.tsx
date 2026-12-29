import { useState, type FormEvent } from "react";
import { Alert, Box, Button, Dialog, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import type { Item } from "../../../types/item";
import type { Warehouse } from "../../../types/warehouse";
import { getErrorMessage } from "../../../services/api";
import { useTransferItemMutation } from "../itemsApi";
import { useToast } from "../../../components/toast/ToastProvider";
import ShineButton from "../../../components/ShineButton";

type Props = {
  item: Item | null; // null = ปิด dialog
  warehouses: Warehouse[]; // คลังทั้งหมดของผู้ใช้ (ตัดคลังปัจจุบันออกเอง)
  onClose: () => void;
  onDone?: (itemId: number) => void;
};

// dialog โอนย้ายสินค้าไปอีกคลัง
// ปลายทางมีสินค้า SKU เดียวกัน (หรือชื่อเดียวกันถ้าไม่มี SKU) = บวกเพิ่ม, ไม่มี = หลังบ้านสร้างให้ใหม่
export default function TransferDialog({ item, warehouses, onClose, onDone }: Props) {
  const [shown, setShown] = useState(item);
  if (item && item !== shown) setShown(item);

  return (
    <Dialog
      open={item !== null}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { sx: { borderRadius: "20px", bgcolor: "rgba(255,255,255,0.94)", backdropFilter: "blur(16px)" } } }}
    >
      {shown && (
        <TransferForm
          key={shown.id}
          item={shown}
          targets={warehouses.filter((w) => w.id !== shown.warehouseId)}
          onClose={onClose}
          onDone={onDone}
        />
      )}
    </Dialog>
  );
}

function TransferForm({ item, targets, onClose, onDone }: { item: Item; targets: Warehouse[]; onClose: () => void; onDone?: (itemId: number) => void }) {
  const [toWarehouseId, setTo] = useState<number | "">(targets[0]?.id ?? "");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");
  const [transfer, { isLoading, error, reset }] = useTransferItemMutation();
  const toast = useToast();

  const amount = Math.max(0, Math.floor(Number(quantity) || 0));
  const notEnough = amount > item.quantity;
  const target = targets.find((w) => w.id === toWarehouseId);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (toWarehouseId === "") return;
    try {
      await transfer({ itemId: item.id, toWarehouseId, quantity: amount, note: note.trim() }).unwrap();
      toast(`โอน "${item.name}" ${amount.toLocaleString()} ชิ้นไป ${target?.name} แล้ว`);
      onDone?.(item.id);
      onClose();
    } catch {
      // แสดงผ่าน error ด้านล่าง
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 3 }}>
        {/* รถขับเข้ามาจากซ้าย */}
        <motion.div initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }}>
          <Box sx={{ width: 40, height: 40, borderRadius: "12px", display: "grid", placeItems: "center", color: "#fff", background: "linear-gradient(135deg,#38bdf8,#0369a1)" }}>
            <LocalShippingRoundedIcon fontSize="small" />
          </Box>
        </motion.div>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
            โอนย้ายสินค้า
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {item.name} · คงเหลือ {item.quantity.toLocaleString()}
          </Typography>
        </Box>
      </Stack>

      {targets.length === 0 ? (
        <Alert severity="info">ยังไม่มีคลังอื่น สร้างคลังเพิ่มได้ที่เมนู "คลังสินค้า & แผนที่"</Alert>
      ) : (
        <Stack spacing={2.5}>
          <TextField select label="ไปยังคลัง" value={toWarehouseId} onChange={(e) => setTo(Number(e.target.value))} fullWidth>
            {targets.map((w) => (
              <MenuItem key={w.id} value={w.id}>
                {w.name} (เขต{w.district})
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="จำนวน"
            type="number"
            value={quantity}
            onChange={(e) => {
              setQuantity(e.target.value);
              reset();
            }}
            required
            fullWidth
            error={notEnough}
            helperText={notEnough ? `สต็อกไม่พอ (มี ${item.quantity.toLocaleString()})` : " "}
            slotProps={{ htmlInput: { min: 1 } }}
          />
          <TextField label="หมายเหตุ" value={note} onChange={(e) => setNote(e.target.value)} fullWidth placeholder="เช่น เติมของให้สาขา" />
        </Stack>
      )}

      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            <Alert severity="error" sx={{ mt: 2 }}>
              {getErrorMessage(error)}
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>

      <Stack direction="row" spacing={1.5} sx={{ mt: 3, justifyContent: "flex-end" }}>
        <Button color="inherit" onClick={onClose}>
          ยกเลิก
        </Button>
        <ShineButton type="submit" disabled={isLoading || notEnough || amount < 1 || targets.length === 0} sx={{ px: 3, flex: "none" }}>
          {isLoading ? "กำลังโอน..." : "ยืนยันโอนย้าย"}
        </ShineButton>
      </Stack>
    </Box>
  );
}
