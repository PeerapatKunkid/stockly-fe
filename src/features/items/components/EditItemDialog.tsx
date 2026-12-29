import { useState, type FormEvent } from "react";
import { Alert, Box, Button, Dialog, Stack, TextField, Typography } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import type { Item, ItemUpdate } from "../../../types/item";
import { getErrorMessage } from "../../../services/api";
import { useUpdateItemMutation } from "../itemsApi";
import { useToast } from "../../../components/toast/ToastProvider";
import ShineButton from "../../../components/ShineButton";

type Props = {
  item: Item | null; // null = ปิด dialog
  onClose: () => void;
  onDone?: (itemId: number) => void;
};

// dialog แก้ไขชื่อ / SKU / หมวดหมู่ / จุดสั่งซื้อ
export default function EditItemDialog({ item, onClose, onDone }: Props) {
  // จำสินค้าตัวล่าสุดไว้ให้ dialog ไม่ว่างเปล่าระหว่าง animation ปิด
  const [shown, setShown] = useState(item);
  if (item && item !== shown) setShown(item);

  return (
    <Dialog
      open={item !== null}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: { sx: { borderRadius: "20px", bgcolor: "rgba(255,255,255,0.92)", backdropFilter: "blur(16px)" } },
      }}
    >
      {shown && <EditForm key={shown.id} item={shown} onClose={onClose} onDone={onDone} />}
    </Dialog>
  );
}

function EditForm({ item, onClose, onDone }: { item: Item; onClose: () => void; onDone?: (itemId: number) => void }) {
  const [name, setName] = useState(item.name);
  const [sku, setSku] = useState(item.sku);
  const [category, setCategory] = useState(item.category);
  const [minStock, setMinStock] = useState(String(item.minStock));
  const [updateItem, { isLoading, error, reset }] = useUpdateItemMutation();
  const toast = useToast();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // PATCH ส่งเฉพาะ field ที่เปลี่ยนจริง
    const changes: ItemUpdate = { id: item.id };
    if (name.trim() !== item.name) changes.name = name.trim();
    if (sku.trim() !== item.sku) changes.sku = sku.trim();
    if (category.trim() !== item.category) changes.category = category.trim();
    if (Number(minStock) !== item.minStock) changes.minStock = Number(minStock);
    if (Object.keys(changes).length === 1) {
      onClose(); // ไม่ได้แก้อะไร ไม่ต้องยิง API
      return;
    }
    try {
      await updateItem(changes).unwrap();
      toast(`บันทึก "${name.trim()}" แล้ว`);
      onDone?.(item.id);
      onClose();
    } catch {
      // แสดงผ่าน error ด้านล่าง
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 3 }}>
        <motion.div initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}>
          <Box sx={{ width: 40, height: 40, borderRadius: "12px", display: "grid", placeItems: "center", color: "#fff", background: "linear-gradient(135deg,#34d399,#059669)" }}>
            <EditRoundedIcon fontSize="small" />
          </Box>
        </motion.div>
        <Box>
          <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
            แก้ไขสินค้า
          </Typography>
          <Typography variant="body2" color="text.secondary">
            รหัส #{item.id}
          </Typography>
        </Box>
      </Stack>

      <Stack spacing={2.5}>
        <TextField
          label="ชื่อสินค้า"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            reset();
          }}
          required
          fullWidth
          autoFocus
        />
        <Stack direction="row" spacing={1.5}>
          <TextField
            label="รหัส SKU"
            value={sku}
            onChange={(e) => {
              setSku(e.target.value.toUpperCase());
              reset();
            }}
            fullWidth
          />
          <TextField label="หมวดหมู่" value={category} onChange={(e) => setCategory(e.target.value)} fullWidth />
        </Stack>
        <TextField
          label="จุดสั่งซื้อ (แจ้งเตือนเมื่อเหลือไม่เกิน)"
          type="number"
          value={minStock}
          onChange={(e) => {
            setMinStock(e.target.value);
            reset();
          }}
          required
          fullWidth
          helperText="เหลือเท่านี้หรือน้อยกว่า จะขึ้นในแท็บ ใกล้หมด"
          slotProps={{ htmlInput: { min: 0 } }}
        />
        <Typography variant="body2" color="text.secondary" sx={{ bgcolor: "rgba(0,0,0,0.03)", p: 1.5, borderRadius: "10px" }}>
          💡 จำนวนคงเหลือแก้ตรงนี้ไม่ได้ ให้ใช้ปุ่ม "ปรับสต็อก" แทน ระบบจะได้บันทึกประวัติทุกครั้งที่ยอดเปลี่ยน
        </Typography>
      </Stack>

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
        <ShineButton type="submit" disabled={isLoading} sx={{ px: 3, flex: "none" }}>
          {isLoading ? "กำลังบันทึก..." : "บันทึก"}
        </ShineButton>
      </Stack>
    </Box>
  );
}
