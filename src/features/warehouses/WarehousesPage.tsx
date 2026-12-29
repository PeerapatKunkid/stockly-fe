import { Component, lazy, Suspense, useState, type ReactNode } from "react";
import { Alert, Box, Button, Card, Chip, CircularProgress, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import PlaceRoundedIcon from "@mui/icons-material/PlaceRounded";
import { useAppDispatch } from "../../app/hooks";
import { getErrorMessage } from "../../services/api";
import { useToast } from "../../components/toast/ToastProvider";
import PageHeader from "../../components/PageHeader";
import ShineButton from "../../components/ShineButton";
import { fadeUp, staggerContainer } from "../../components/motion/variants";
import type { Warehouse } from "../../types/warehouse";
import { useDeleteWarehouseMutation } from "./warehousesApi";
import { useActiveWarehouse } from "./useActiveWarehouse";
import { warehouseSelected } from "./warehouseSlice";
import WarehouseDialog, { type WarehouseDialogState } from "./WarehouseDialog";
import data from "./data/bangkok-districts.json";

// แผนที่ 3D ใช้ three.js (ใหญ่) -> โหลดแยกตอนเปิดหน้านี้
const BangkokMap3D = lazy(() => import("./BangkokMap3D"));

const districtNames = data.features.map((f) => f.properties.name);

// เครื่องไม่รองรับ WebGL -> แสดงข้อความแทน ไม่ให้ทั้งหน้าพัง
class MapErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <Typography color="text.secondary" sx={{ p: 4, textAlign: "center" }}>
          เบราว์เซอร์นี้แสดงแผนที่ 3D ไม่ได้ (ไม่รองรับ WebGL)
        </Typography>
      );
    return this.props.children;
  }
}

// หน้าคลังสินค้า: แผนที่ กทม. 3D + รายการคลังทั้งหมด (1 คนมีได้หลายคลัง)
export default function WarehousesPage() {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { warehouse: active, warehouses, isLoading, isError } = useActiveWarehouse();
  const [deleteWarehouse] = useDeleteWarehouseMutation();
  const [dialog, setDialog] = useState<WarehouseDialogState>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const districtCount = new Set(warehouses.map((w) => w.district)).size;

  async function handleDelete(w: Warehouse) {
    // กดครั้งแรก = ถามยืนยัน, กดซ้ำ = ลบจริง
    if (confirmDelete !== w.id) {
      setConfirmDelete(w.id);
      return;
    }
    // ลบคลังที่ใช้งานอยู่ -> สลับไปคลังอื่นก่อน (ไม่งั้นหน้าอื่นจะยิง API ของคลังที่ถูกลบไปแล้ว ได้ 404)
    const fallback = warehouses.find((other) => other.id !== w.id);
    if (w.id === active?.id && fallback) dispatch(warehouseSelected(fallback.id));
    try {
      await deleteWarehouse(w.id).unwrap();
      toast(`ลบคลัง "${w.name}" แล้ว`, "info");
    } catch (e) {
      toast(getErrorMessage(e), "error");
    }
    setConfirmDelete(null);
  }

  return (
    <Stack component={motion.div} variants={staggerContainer} initial="hidden" animate="show" spacing={3}>
      <motion.div variants={fadeUp}>
        <PageHeader
          title="คลังสินค้า & แผนที่"
          subtitle={`มีทั้งหมด ${warehouses.length} คลัง ใน ${districtCount} เขตของกรุงเทพฯ`}
          action={
            <ShineButton onClick={() => setDialog({ mode: "create" })} startIcon={<AddRoundedIcon />} sx={{ px: 2.5 }}>
              สร้างคลังใหม่
            </ShineButton>
          }
        />
      </motion.div>

      {isError && <Alert severity="error">โหลดรายการคลังไม่สำเร็จ</Alert>}

      <motion.div variants={fadeUp}>
        <Card sx={{ position: "relative", overflow: "hidden", background: "linear-gradient(180deg,#f8fafc,#f0fdf4)" }}>
          <MapErrorBoundary>
            <Suspense
              fallback={
                <Stack sx={{ height: { xs: 340, md: 460 }, alignItems: "center", justifyContent: "center" }}>
                  <CircularProgress size={28} />
                </Stack>
              }
            >
              <Box sx={{ height: { xs: 340, md: 460 } }}>
                <BangkokMap3D
                  warehouses={warehouses}
                  activeWarehouseId={active?.id}
                  height="100%"
                  onSelectDistrict={(district) => setDialog({ mode: "create", district })}
                />
              </Box>
            </Suspense>
          </MapErrorBoundary>

          {/* คำอธิบายสี */}
          <Stack direction="row" spacing={1.5} sx={{ position: "absolute", left: 16, top: 14, flexWrap: "wrap", pointerEvents: "none" }}>
            {[
              { color: "#16a34a", label: "คลังที่ใช้งานอยู่" },
              { color: "#4ade80", label: "มีคลัง" },
              { color: "#e5e7eb", label: "ยังไม่มี" },
            ].map((l) => (
              <Stack key={l.label} direction="row" spacing={0.5} sx={{ alignItems: "center", bgcolor: "rgba(255,255,255,0.8)", px: 1, py: 0.25, borderRadius: 99 }}>
                <Box sx={{ width: 10, height: 10, borderRadius: "3px", bgcolor: l.color }} />
                <Typography variant="caption">{l.label}</Typography>
              </Stack>
            ))}
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ position: "absolute", left: 16, bottom: 10, pointerEvents: "none", display: { xs: "none", sm: "block" } }}>
            ลากเพื่อหมุน · เลื่อน/จีบนิ้วเพื่อซูม · คลิกเขตเพื่อสร้างคลัง
          </Typography>
          {/* ข้อมูลขอบเขตมาจาก OpenStreetMap (สัญญาอนุญาต ODbL ต้องให้เครดิต) */}
          <Typography
            variant="caption"
            component="a"
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            sx={{ position: "absolute", right: 12, bottom: 10, color: "text.secondary", fontSize: 11 }}
          >
            © OpenStreetMap contributors
          </Typography>
        </Card>
      </motion.div>

      {/* รายการคลัง */}
      <Box component={motion.div} variants={fadeUp} sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "repeat(3, 1fr)" } }}>
        {isLoading && <CircularProgress size={24} />}
        <AnimatePresence>
          {warehouses.map((w, i) => {
            const isActive = w.id === active?.id;
            return (
              <motion.div
                key={w.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 260, damping: 24, delay: Math.min(i * 0.05, 0.3) }}
              >
                <Card
                  sx={{
                    p: 2.25,
                    height: "100%",
                    border: "2px solid",
                    borderColor: isActive ? "primary.main" : "transparent",
                    bgcolor: "rgba(255,255,255,0.88)",
                    transition: "border-color .25s, transform .25s",
                    "&:hover": { transform: "translateY(-3px)" },
                  }}
                >
                  <Stack direction="row" sx={{ alignItems: "flex-start", gap: 1 }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="h6" noWrap>
                        {w.name}
                      </Typography>
                      <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", color: "text.secondary" }}>
                        <PlaceRoundedIcon sx={{ fontSize: 16 }} />
                        <Typography variant="body2">
                          เขต{w.district} · {w.districtEn}
                        </Typography>
                      </Stack>
                      {w.address && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }} noWrap title={w.address}>
                          {w.address}
                        </Typography>
                      )}
                    </Box>
                    {isActive && <Chip size="small" color="primary" icon={<CheckCircleRoundedIcon />} label="ใช้งานอยู่" />}
                  </Stack>

                  <Stack direction="row" spacing={2} sx={{ my: 2 }}>
                    {[
                      { label: "รายการ", value: w.itemCount },
                      { label: "ชิ้นรวม", value: w.totalQuantity },
                      { label: "ใกล้หมด", value: w.lowStockCount, warn: w.lowStockCount > 0 },
                    ].map((s) => (
                      <Box key={s.label}>
                        <Typography sx={{ fontWeight: 700, fontSize: "1.3rem", color: s.warn ? "warning.dark" : "text.primary" }}>{s.value.toLocaleString()}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {s.label}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>

                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <Button size="small" variant={isActive ? "outlined" : "contained"} disabled={isActive} onClick={() => dispatch(warehouseSelected(w.id))} sx={{ borderRadius: "10px" }}>
                      {isActive ? "กำลังใช้งาน" : "ใช้คลังนี้"}
                    </Button>
                    <Box sx={{ flex: 1 }} />
                    <Tooltip title="แก้ไข">
                      <IconButton size="small" aria-label={`แก้ไข ${w.name}`} onClick={() => setDialog({ mode: "edit", warehouse: w })}>
                        <EditRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={confirmDelete === w.id ? "กดอีกครั้งเพื่อยืนยัน (สินค้าในคลังจะถูกลบด้วย)" : "ลบ"}>
                      <IconButton
                        size="small"
                        aria-label={`ลบ ${w.name}`}
                        onClick={() => handleDelete(w)}
                        onBlur={() => setConfirmDelete(null)}
                        sx={confirmDelete === w.id ? { color: "#fff", bgcolor: "error.main", "&:hover": { bgcolor: "error.dark" } } : { "&:hover": { color: "error.main" } }}
                      >
                        <DeleteOutlineRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </Box>

      <WarehouseDialog state={dialog} districts={districtNames} onClose={() => setDialog(null)} onSaved={(w) => dispatch(warehouseSelected(w.id))} />
    </Stack>
  );
}
