import { useState, type FormEvent } from "react";
import { Alert, Box, Button, Chip, Dialog, IconButton, Stack, TextField, Typography } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import MoveToInboxRoundedIcon from "@mui/icons-material/MoveToInboxRounded";
import OutboxRoundedIcon from "@mui/icons-material/OutboxRounded";
import EastRoundedIcon from "@mui/icons-material/EastRounded";
import type { Item } from "../../../types/item";
import { getErrorMessage } from "../../../services/api";
import { useCreateMovementMutation } from "../itemsApi";
import { useToast } from "../../../components/toast/ToastProvider";
import CountUp from "../../../components/motion/CountUp";
import { getStockLevel, stockLevelMeta } from "../stockLevel";

type MoveType = "in" | "out";

type Props = {
  item: Item | null; // null = ปิด dialog
  defaultType?: MoveType;
  onClose: () => void;
  onDone?: (itemId: number) => void;
};

// สีและไอคอนของแต่ละประเภท
const typeMeta = {
  in: { label: "รับเข้า", icon: <MoveToInboxRoundedIcon fontSize="small" />, gradient: "linear-gradient(135deg,#22c55e,#15803d)", shadow: "rgba(22,163,74,0.6)" },
  out: { label: "เบิกออก", icon: <OutboxRoundedIcon fontSize="small" />, gradient: "linear-gradient(135deg,#fb923c,#ea580c)", shadow: "rgba(234,88,12,0.55)" },
};

// dialog รับเข้า / เบิกออก
// key={item.id} จากตัวแม่ -> เปิดสินค้าใหม่เมื่อไร state ในฟอร์มเริ่มใหม่หมด
export default function StockDialog({ item, defaultType = "in", onClose, onDone }: Props) {
  // จำสินค้าตัวล่าสุดไว้ ตอน item เป็น null (กำลังปิด) dialog จะได้ไม่ว่างเปล่าระหว่าง animation ปิด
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
      {shown && <StockForm key={shown.id} item={shown} defaultType={defaultType} onClose={onClose} onDone={onDone} />}
    </Dialog>
  );
}

function StockForm({ item, defaultType, onClose, onDone }: { item: Item; defaultType: MoveType; onClose: () => void; onDone?: (itemId: number) => void }) {
  const [type, setType] = useState<MoveType>(defaultType);
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");
  const [createMovement, { isLoading, error, reset }] = useCreateMovementMutation();
  const toast = useToast();

  const amount = Math.max(0, Math.floor(Number(quantity) || 0));
  const after = type === "in" ? item.quantity + amount : item.quantity - amount;
  const notEnough = after < 0; // เช็คก่อนส่งเพื่อ UX ดีขึ้น (หลังบ้านเช็คซ้ำอีกรอบเสมอ)
  const afterLevel = stockLevelMeta[getStockLevel({ quantity: Math.max(after, 0), minStock: item.minStock })];
  const meta = typeMeta[type];

  function step(delta: number) {
    setQuantity(String(Math.max(1, amount + delta)));
    reset();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await createMovement({ itemId: item.id, type, quantity: amount, note: note.trim() }).unwrap();
      toast(`${meta.label} "${item.name}" ${amount.toLocaleString()} ชิ้นแล้ว`);
      onDone?.(item.id);
      onClose();
    } catch {
      // แสดงผ่าน error ด้านล่าง
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
      <Typography variant="h6">ปรับสต็อก</Typography>
      <Typography color="text.secondary" sx={{ mb: 2.5 }}>
        {item.name}
      </Typography>

      {/* ตัวเลือก รับเข้า / เบิกออก: แคปซูลสีเลื่อนตามตัวที่เลือก (layoutId) */}
      <Stack direction="row" role="radiogroup" aria-label="ประเภทรายการ" sx={{ p: 0.5, borderRadius: 99, bgcolor: "rgba(0,0,0,0.04)", mb: 3 }}>
        {(["in", "out"] as const).map((t) => {
          const active = type === t;
          return (
            <Box
              key={t}
              component="button"
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setType(t);
                reset();
              }}
              sx={{
                position: "relative",
                flex: 1,
                border: 0,
                cursor: "pointer",
                py: 1,
                borderRadius: 99,
                bgcolor: "transparent",
                font: "inherit",
                fontWeight: 600,
                color: active ? "#fff" : "text.secondary",
                transition: "color .25s",
              }}
            >
              {active && (
                <motion.span
                  layoutId="stock-type-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  style={{ position: "absolute", inset: 0, borderRadius: 99, background: typeMeta[t].gradient, boxShadow: `0 8px 18px -8px ${typeMeta[t].shadow}` }}
                />
              )}
              <Stack direction="row" spacing={0.75} sx={{ position: "relative", justifyContent: "center", alignItems: "center" }}>
                {typeMeta[t].icon}
                <span>{typeMeta[t].label}</span>
              </Stack>
            </Box>
          );
        })}
      </Stack>

      {/* จำนวน: ปุ่ม - / + และปุ่มลัด */}
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <motion.div whileTap={{ scale: 0.85 }}>
          <IconButton aria-label="ลดจำนวน" onClick={() => step(-1)} sx={{ border: 1, borderColor: "divider" }}>
            <RemoveRoundedIcon />
          </IconButton>
        </motion.div>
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
          slotProps={{ htmlInput: { min: 1, style: { textAlign: "center", fontSize: "1.4rem", fontWeight: 700 } } }}
        />
        <motion.div whileTap={{ scale: 0.85 }}>
          <IconButton aria-label="เพิ่มจำนวน" onClick={() => step(1)} sx={{ border: 1, borderColor: "divider" }}>
            <AddRoundedIcon />
          </IconButton>
        </motion.div>
      </Stack>
      <Stack direction="row" spacing={1} sx={{ mt: 1.5, justifyContent: "center" }}>
        {[5, 10, 50].map((n) => (
          <motion.div key={n} whileHover={{ y: -2 }} whileTap={{ scale: 0.9 }}>
            <Chip label={`+${n}`} size="small" onClick={() => step(n)} variant="outlined" />
          </motion.div>
        ))}
      </Stack>

      {/* ตัวอย่างผลลัพธ์: คงเหลือเดิม -> คงเหลือใหม่ (ตัวเลขวิ่ง) */}
      <Stack
        direction="row"
        sx={{
          mt: 3,
          p: 2,
          borderRadius: "14px",
          bgcolor: notEnough ? "rgba(239,68,68,0.07)" : "rgba(34,197,94,0.06)",
          alignItems: "center",
          justifyContent: "space-around",
          transition: "background-color .3s",
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            คงเหลือตอนนี้
          </Typography>
          <Typography sx={{ fontSize: "1.6rem", fontWeight: 700 }}>{item.quantity.toLocaleString()}</Typography>
        </Box>
        <motion.div key={type} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
          <EastRoundedIcon sx={{ color: "text.disabled" }} />
        </motion.div>
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            หลังทำรายการ
          </Typography>
          <Typography sx={{ fontSize: "1.6rem", fontWeight: 700, color: notEnough ? "error.main" : `${afterLevel.color}.dark` }}>
            {notEnough ? "ไม่พอ" : <CountUp value={after} />}
          </Typography>
        </Box>
      </Stack>
      <AnimatePresence>
        {!notEnough && after <= item.minStock && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            <Typography variant="body2" sx={{ mt: 1, color: "warning.dark", textAlign: "center" }}>
              ⚠ ยอดจะต่ำกว่าจุดสั่งซื้อ ({item.minStock.toLocaleString()} ชิ้น)
            </Typography>
          </motion.div>
        )}
      </AnimatePresence>

      <TextField
        label="หมายเหตุ (ไม่บังคับ)"
        placeholder="เช่น เลขที่ใบสั่งซื้อ / ชื่อลูกค้า"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        fullWidth
        size="small"
        sx={{ mt: 2.5 }}
        slotProps={{ htmlInput: { maxLength: 200 } }}
      />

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
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
          <Button
            type="submit"
            variant="contained"
            disabled={isLoading || amount < 1 || notEnough}
            startIcon={meta.icon}
            sx={{ px: 3, background: meta.gradient, boxShadow: `0 10px 22px -10px ${meta.shadow}`, transition: "background .3s" }}
          >
            {isLoading ? "กำลังบันทึก..." : `ยืนยัน${meta.label}`}
          </Button>
        </motion.div>
      </Stack>
    </Box>
  );
}
