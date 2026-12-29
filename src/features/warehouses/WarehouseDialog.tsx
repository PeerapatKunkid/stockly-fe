import { useState, type FormEvent } from "react";
import { Alert, Autocomplete, Box, Button, Dialog, Stack, TextField, Typography } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import AddBusinessRoundedIcon from "@mui/icons-material/AddBusinessRounded";
import type { Warehouse } from "../../types/warehouse";
import { getErrorMessage } from "../../services/api";
import { useCreateWarehouseMutation, useUpdateWarehouseMutation } from "./warehousesApi";
import { useToast } from "../../components/toast/ToastProvider";
import ShineButton from "../../components/ShineButton";

export type WarehouseDialogState =
  | { mode: "create"; district?: string } // district = เลือกมาจากการคลิกแผนที่
  | { mode: "edit"; warehouse: Warehouse }
  | null;

type Props = {
  state: WarehouseDialogState;
  districts: string[]; // ชื่อเขตทั้ง 50 เขต
  onClose: () => void;
  onSaved?: (warehouse: Warehouse) => void; // เรียกเฉพาะตอนสร้างใหม่
};

// dialog สร้าง / แก้ไขคลัง
export default function WarehouseDialog({ state, districts, onClose, onSaved }: Props) {
  const [shown, setShown] = useState(state);
  if (state && state !== shown) setShown(state);
  const formKey = shown?.mode === "edit" ? `edit-${shown.warehouse.id}` : `create-${shown?.district ?? ""}`;

  return (
    <Dialog
      open={state !== null}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { sx: { borderRadius: "20px", bgcolor: "rgba(255,255,255,0.94)", backdropFilter: "blur(16px)" } } }}
    >
      {shown && <WarehouseForm key={formKey} state={shown} districts={districts} onClose={onClose} onSaved={onSaved} />}
    </Dialog>
  );
}

function WarehouseForm({ state, districts, onClose, onSaved }: { state: NonNullable<WarehouseDialogState>; districts: string[]; onClose: () => void; onSaved?: (w: Warehouse) => void }) {
  const editing = state.mode === "edit" ? state.warehouse : null;
  const [name, setName] = useState(editing?.name ?? "");
  const [district, setDistrict] = useState<string | null>(editing?.district ?? (state.mode === "create" ? state.district ?? null : null));
  const [address, setAddress] = useState(editing?.address ?? "");
  const [createWarehouse, createState] = useCreateWarehouseMutation();
  const [updateWarehouse, updateState] = useUpdateWarehouseMutation();
  const { isLoading, error } = editing ? updateState : createState;
  const toast = useToast();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!district) return;
    const body = { name: name.trim(), district, address: address.trim() };
    try {
      const saved = editing ? await updateWarehouse({ id: editing.id, ...body }).unwrap() : await createWarehouse(body).unwrap();
      toast(editing ? `บันทึก "${saved.name}" แล้ว` : `สร้างคลัง "${saved.name}" ที่เขต${saved.district} แล้ว`);
      if (!editing) onSaved?.(saved); // สร้างใหม่ -> สลับไปใช้คลังนั้นเลย
      onClose();
    } catch {
      // แสดงผ่าน error ด้านล่าง
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 3 }}>
        <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}>
          <Box sx={{ width: 40, height: 40, borderRadius: "12px", display: "grid", placeItems: "center", color: "#fff", background: "linear-gradient(135deg,#34d399,#059669)" }}>
            <AddBusinessRoundedIcon fontSize="small" />
          </Box>
        </motion.div>
        <Typography variant="h6">{editing ? "แก้ไขคลังสินค้า" : "สร้างคลังสินค้าใหม่"}</Typography>
      </Stack>

      <Stack spacing={2.5}>
        <TextField label="ชื่อคลัง" value={name} onChange={(e) => setName(e.target.value)} required fullWidth autoFocus placeholder="เช่น คลังสาขาลาดพร้าว" />
        <Autocomplete
          options={districts}
          value={district}
          onChange={(_, value) => setDistrict(value)}
          renderInput={(params) => <TextField {...params} label="เขต (กรุงเทพฯ)" required helperText="หรือคลิกเขตบนแผนที่ก็ได้" />}
        />
        <TextField label="ที่อยู่" value={address} onChange={(e) => setAddress(e.target.value)} fullWidth multiline minRows={2} placeholder="ไม่บังคับ" />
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
        <ShineButton type="submit" disabled={isLoading || !district || !name.trim()} sx={{ px: 3, flex: "none" }}>
          {isLoading ? "กำลังบันทึก..." : editing ? "บันทึก" : "สร้างคลัง"}
        </ShineButton>
      </Stack>
    </Box>
  );
}
