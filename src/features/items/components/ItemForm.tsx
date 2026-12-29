import { useRef, useState, type FormEvent } from "react";
import { Alert, Autocomplete, Card, CardContent, Stack, TextField, Typography } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { getErrorMessage } from "../../../services/api";
import { useCreateItemMutation } from "../itemsApi";
import ShineButton from "../../../components/ShineButton";
import { useToast } from "../../../components/toast/ToastProvider";

type Props = {
  warehouseId: number; // เพิ่มเข้าคลังไหน
  categories?: string[]; // หมวดหมู่ที่มีอยู่แล้ว (ให้เลือกได้ หรือพิมพ์ใหม่ก็ได้)
  onCreated?: (id: number) => void;
};

// ยิงพลุสีเขียวออกจากตำแหน่งของ element ที่ส่งมา
function celebrate(from: HTMLElement | null) {
  const rect = from?.getBoundingClientRect();
  const origin = rect
    ? { x: (rect.left + rect.width / 2) / window.innerWidth, y: (rect.top + rect.height / 2) / window.innerHeight }
    : { x: 0.5, y: 0.5 };
  confetti({
    particleCount: 90,
    spread: 75,
    startVelocity: 38,
    origin,
    colors: ["#22c55e", "#16a34a", "#a3e635", "#10b981", "#fbbf24"],
    disableForReducedMotion: true, // เคารพการตั้งค่า "ลดการเคลื่อนไหว"
  });
}

// ฟอร์มเพิ่มสินค้า
export default function ItemForm({ warehouseId, categories = [], onCreated }: Props) {
  // state ของ input ในฟอร์มยังใช้ useState ปกติ (เป็น state เฉพาะของฟอร์มนี้)
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [minStock, setMinStock] = useState("20"); // จุดสั่งซื้อ
  const buttonRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();

  // mutation hook: createItem() ใช้ยิง POST, isLoading บอกว่ากำลังส่งอยู่ไหม
  const [createItem, { isLoading, error, reset }] = useCreateItemMutation();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault(); // กันไม่ให้ form reload หน้า
    try {
      // unwrap() ทำให้ throw error ได้ถ้า server ตอบ error กลับมา
      const created = await createItem({
        warehouseId,
        name: name.trim(),
        sku: sku.trim(),
        category: category.trim(),
        quantity: Number(quantity),
        minStock: Number(minStock),
      }).unwrap();
      // สำเร็จ -> พลุ + แจ้งเตือน + ล้างฟอร์ม (ตารางจะ refetch เองเพราะ invalidatesTags)
      celebrate(buttonRef.current);
      toast(`เพิ่ม "${created.name}" แล้ว`);
      onCreated?.(created.id);
      setName("");
      setSku("");
      setQuantity("1");
      setMinStock("20");
    } catch {
      // error ถูกเก็บไว้ใน `error` ของ hook แล้ว แสดงผลด้านล่าง
    }
  }

  return (
    <Card sx={{ bgcolor: "rgba(255,255,255,0.8)", backdropFilter: "blur(12px)" }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          เพิ่มสินค้า
        </Typography>

        {/* จอเล็ก: เรียงลงมาทีละช่อง / จอใหญ่: 2 แถว */}
        <Stack component="form" onSubmit={handleSubmit} spacing={1.5}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <TextField
            label="ชื่อสินค้า"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              reset(); // พิมพ์ใหม่ -> ซ่อน error เดิม
            }}
            required
            fullWidth
            size="small"
          />
          <TextField
            label="รหัส SKU"
            value={sku}
            onChange={(e) => {
              setSku(e.target.value.toUpperCase()); // หลังบ้านเก็บเป็นตัวพิมพ์ใหญ่อยู่แล้ว โชว์ให้ตรงกัน
              reset();
            }}
            size="small"
            placeholder="เช่น PKG-BOX-02"
            sx={{ width: { sm: 200 }, flexShrink: 0 }}
          />
          {/* freeSolo = พิมพ์หมวดใหม่ได้ ไม่จำเป็นต้องเลือกจากรายการ */}
          <Autocomplete
            freeSolo
            options={categories}
            inputValue={category}
            onInputChange={(_, value) => setCategory(value)}
            sx={{ width: { sm: 200 }, flexShrink: 0 }}
            renderInput={(params) => <TextField {...params} label="หมวดหมู่" size="small" />}
          />
        </Stack>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "flex-end" }}>
          <TextField
            label="จำนวน"
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
            size="small"
            sx={{ width: { sm: 120 }, flexShrink: 0 }}
            slotProps={{ htmlInput: { min: 0 } }}
          />
          <TextField
            label="จุดสั่งซื้อ"
            type="number"
            value={minStock}
            onChange={(e) => setMinStock(e.target.value)}
            required
            size="small"
            sx={{ width: { sm: 120 }, flexShrink: 0 }}
            slotProps={{ htmlInput: { min: 0, title: "เหลือเท่านี้หรือน้อยกว่า = ใกล้หมด" } }}
          />
          <ShineButton
            ref={buttonRef}
            type="submit"
            disabled={isLoading}
            sx={{ flexShrink: 0, whiteSpace: "nowrap", px: 2.5 }}
            startIcon={
              // hover แล้วเครื่องหมาย + หมุน
              <motion.span whileHover={{ rotate: 90 }} style={{ display: "flex" }}>
                <AddRoundedIcon />
              </motion.span>
            }
          >
            {isLoading ? "กำลังเพิ่ม..." : "เพิ่มสินค้า"}
          </ShineButton>
        </Stack>
        </Stack>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 16 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
            >
              <Alert severity="error">{getErrorMessage(error)}</Alert>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
