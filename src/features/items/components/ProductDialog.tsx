import { lazy, Suspense, useRef, useState, type ChangeEvent } from "react";
import { Alert, Box, Button, Dialog, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import ViewInArRoundedIcon from "@mui/icons-material/ViewInArRounded";
import AddPhotoAlternateRoundedIcon from "@mui/icons-material/AddPhotoAlternateRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import UploadFileRoundedIcon from "@mui/icons-material/UploadFileRounded";
import ThreeSixtyRoundedIcon from "@mui/icons-material/ThreeSixtyRounded";
import type { Item, ModelShape } from "../../../types/item";
import { getErrorMessage } from "../../../services/api";
import {
  useDeleteImageMutation,
  useDeleteModelMutation,
  useGetItemsQuery,
  useUpdateItemMutation,
  useUploadImageMutation,
  useUploadModelMutation,
} from "../itemsApi";
import { useToast } from "../../../components/toast/ToastProvider";
import { skipToken } from "@reduxjs/toolkit/query";
import { useActiveWarehouse } from "../../warehouses/useActiveWarehouse";
import { itemHue, shapeMeta, shapeOrder } from "../../../components/product/shapes";

// three.js ใหญ่ (~600 KB) -> lazy = โหลดเฉพาะตอนเปิดดู 3D ครั้งแรก หน้าแรกของเว็บจะได้เร็ว
const Product3D = lazy(() => import("../../../components/product/Product3D"));

const MAX_IMAGE_MB = 5;
const MAX_MODEL_MB = 25;

type View = "3d" | "2d";

type Props = {
  itemId: number | null; // null = ปิด
  onClose: () => void;
};

// dialog ดูสินค้า: สลับดูรูปปกติ / 3D + อัปโหลดรูป / โมเดล + เลือกรูปทรง
export default function ProductDialog({ itemId, onClose }: Props) {
  // จำ id ล่าสุดไว้ ให้ dialog ไม่ว่างเปล่าระหว่าง animation ปิด
  const [shownId, setShownId] = useState(itemId);
  if (itemId !== null && itemId !== shownId) setShownId(itemId);

  // ดึงสินค้าจาก cache ของ getItems (selectFromResult)
  // อัปโหลดเสร็จ -> cache อัปเดต -> dialog เห็นรูปใหม่ทันที ไม่ต้องส่ง item ใหม่เข้ามาเอง
  // อ่านจาก cache ของคลังที่เปิดอยู่ (ตารางดึงไว้แล้ว ไม่ยิงซ้ำ)
  const { warehouse } = useActiveWarehouse();
  const { item } = useGetItemsQuery(warehouse?.id ?? skipToken, {
    selectFromResult: ({ data }) => ({ item: data?.find((i) => i.id === shownId) }),
  });

  return (
    <Dialog
      open={itemId !== null && item !== undefined}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { borderRadius: "22px", bgcolor: "rgba(255,255,255,0.94)", backdropFilter: "blur(16px)", overflow: "hidden" } } }}
    >
      {item && <ProductView key={item.id} item={item} onClose={onClose} />}
    </Dialog>
  );
}

function ProductView({ item, onClose }: { item: Item; onClose: () => void }) {
  // ทุกสินค้ามี 3D เสมอ เลยเปิดเป็น 3D ก่อน
  const [view, setView] = useState<View>("3d");
  const imageInput = useRef<HTMLInputElement>(null);
  const modelInput = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const [uploadImage, imageState] = useUploadImageMutation();
  const [deleteImage] = useDeleteImageMutation();
  const [uploadModel, modelState] = useUploadModelMutation();
  const [deleteModel] = useDeleteModelMutation();
  const [updateItem] = useUpdateItemMutation();
  const [error, setError] = useState<string | null>(null);

  const hue = itemHue(item.id);

  // เลือกไฟล์แล้ว: เช็คขนาดก่อนส่ง (ไม่ต้องรอ server บอก) แล้วอัปโหลด
  async function handleFile(e: ChangeEvent<HTMLInputElement>, kind: "image" | "model") {
    const file = e.target.files?.[0];
    e.target.value = ""; // ล้างค่า -> เลือกไฟล์เดิมซ้ำได้
    if (!file) return;
    const maxMb = kind === "image" ? MAX_IMAGE_MB : MAX_MODEL_MB;
    if (file.size > maxMb * 1024 * 1024) {
      setError(`ไฟล์ใหญ่เกินไป (ไม่เกิน ${maxMb} MB)`);
      return;
    }
    setError(null);
    try {
      if (kind === "image") {
        await uploadImage({ id: item.id, file }).unwrap();
        toast("อัปโหลดรูปแล้ว");
      } else {
        await uploadModel({ id: item.id, file }).unwrap();
        setView("3d");
        toast("อัปโหลดโมเดล 3D แล้ว");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function run(action: () => Promise<unknown>, message: string) {
    setError(null);
    try {
      await action();
      toast(message, "info");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  function changeShape(shape: ModelShape) {
    if (shape === item.modelShape) return;
    run(() => updateItem({ id: item.id, modelShape: shape }).unwrap(), `เปลี่ยนเป็นรูปทรง${shapeMeta[shape].label}แล้ว`);
  }

  return (
    <Box>
      {/* พื้นที่แสดงผล: พื้นหลังไล่สีตามสีประจำสินค้า */}
      <Box sx={{ position: "relative", background: `radial-gradient(circle at 50% 40%, hsl(${hue} 80% 96%), hsl(${hue} 45% 86%))` }}>
        {/* ปุ่มสลับ 3D / รูปปกติ */}
        <Stack direction="row" role="tablist" aria-label="รูปแบบการแสดงผล" sx={{ position: "absolute", top: 14, left: 14, zIndex: 2, p: 0.5, borderRadius: 99, bgcolor: "rgba(255,255,255,0.75)", backdropFilter: "blur(8px)" }}>
          {(
            [
              { value: "3d", label: "3D", icon: <ViewInArRoundedIcon sx={{ fontSize: 18 }} /> },
              { value: "2d", label: "รูป", icon: <ImageRoundedIcon sx={{ fontSize: 18 }} /> },
            ] as const
          ).map((opt) => {
            const active = view === opt.value;
            return (
              <Box
                key={opt.value}
                component="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(opt.value)}
                sx={{ position: "relative", border: 0, cursor: "pointer", px: 1.75, py: 0.6, borderRadius: 99, bgcolor: "transparent", font: "inherit", fontWeight: 700, color: active ? "#fff" : "text.secondary", transition: "color .25s" }}
              >
                {active && (
                  <motion.span
                    layoutId="product-view-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    style={{ position: "absolute", inset: 0, borderRadius: 99, background: "linear-gradient(135deg,#22c55e,#15803d)" }}
                  />
                )}
                <Stack direction="row" spacing={0.5} sx={{ position: "relative", alignItems: "center" }}>
                  {opt.icon}
                  <span>{opt.label}</span>
                </Stack>
              </Box>
            );
          })}
        </Stack>

        <IconButton onClick={onClose} aria-label="ปิด" sx={{ position: "absolute", top: 12, right: 12, zIndex: 2, bgcolor: "rgba(255,255,255,0.7)", "&:hover": { bgcolor: "#fff" } }}>
          <CloseRoundedIcon />
        </IconButton>

        {/* สลับมุมมองแบบพลิกการ์ด (rotateY) */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={{ opacity: 0, rotateY: view === "3d" ? -70 : 70, scale: 0.9 }}
            animate={{ opacity: 1, rotateY: 0, scale: 1 }}
            exit={{ opacity: 0, rotateY: view === "3d" ? 70 : -70, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            style={{ transformPerspective: 1000 }}
          >
            {view === "3d" ? (
              <Suspense fallback={<Box sx={{ height: 340, display: "grid", placeItems: "center", color: "text.secondary" }}>กำลังโหลด 3D...</Box>}>
                <Product3D item={item} />
              </Suspense>
            ) : (
              <Box sx={{ height: 340, display: "grid", placeItems: "center", p: 3 }}>
                {item.imageUrl ? (
                  <motion.img
                    src={item.imageUrl}
                    alt={item.name}
                    whileHover={{ scale: 1.04 }}
                    style={{ maxWidth: "100%", maxHeight: 290, borderRadius: 16, objectFit: "contain", boxShadow: "0 20px 40px -20px rgba(0,0,0,0.35)" }}
                  />
                ) : (
                  <Stack spacing={1.5} sx={{ alignItems: "center", color: "text.secondary" }}>
                    <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}>
                      <Typography sx={{ fontSize: 72, lineHeight: 1 }}>{shapeMeta[item.modelShape].emoji}</Typography>
                    </motion.div>
                    <Typography>ยังไม่มีรูปสินค้า</Typography>
                    <Button variant="outlined" startIcon={<AddPhotoAlternateRoundedIcon />} onClick={() => imageInput.current?.click()} sx={{ borderRadius: 99 }}>
                      อัปโหลดรูป
                    </Button>
                  </Stack>
                )}
              </Box>
            )}
          </motion.div>
        </AnimatePresence>

        {view === "3d" && (
          <Stack direction="row" spacing={0.5} sx={{ position: "absolute", bottom: 10, left: 0, right: 0, justifyContent: "center", alignItems: "center", color: "text.secondary", pointerEvents: "none" }}>
            <ThreeSixtyRoundedIcon sx={{ fontSize: 16 }} />
            <Typography variant="caption">ลากเพื่อหมุน · scroll เพื่อซูม</Typography>
          </Stack>
        )}
      </Box>

      <Box sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
          {item.name}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          {item.modelUrl ? "แสดง 3D จากไฟล์โมเดลที่อัปโหลด" : item.imageUrl ? "แสดง 3D จากรูปทรง + แปะรูปสินค้าเป็นฉลาก" : "แสดง 3D จากรูปทรง (อัปโหลดรูปเพื่อแปะเป็นฉลากได้)"}
        </Typography>

        {/* เลือกรูปทรง (ใช้ตอนไม่มีไฟล์โมเดล) */}
        <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>
          รูปทรง 3D
        </Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 1, mb: 2.5, opacity: item.modelUrl ? 0.45 : 1 }}>
          {shapeOrder.map((shape) => {
            const active = item.modelShape === shape;
            return (
              <Tooltip key={shape} title={item.modelUrl ? "ลบโมเดลที่อัปโหลดก่อน ถึงจะเห็นรูปทรงนี้" : shapeMeta[shape].label}>
                <Box
                  component={motion.button}
                  type="button"
                  aria-pressed={active}
                  aria-label={`รูปทรง${shapeMeta[shape].label}`}
                  onClick={() => changeShape(shape)}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.9 }}
                  sx={{
                    border: 2,
                    borderColor: active ? "primary.main" : "divider",
                    bgcolor: active ? "rgba(34,197,94,0.08)" : "#fff",
                    borderRadius: "12px",
                    py: 1,
                    cursor: "pointer",
                    font: "inherit",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 0.25,
                  }}
                >
                  <span style={{ fontSize: 22 }}>{shapeMeta[shape].emoji}</span>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: active ? "primary.dark" : "text.secondary" }}>
                    {shapeMeta[shape].label}
                  </Typography>
                </Box>
              </Tooltip>
            );
          })}
        </Box>

        {/* อัปโหลด / ลบ ไฟล์ */}
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <Stack direction="row" spacing={1} sx={{ flex: 1 }}>
            <Button fullWidth variant="outlined" startIcon={<AddPhotoAlternateRoundedIcon />} onClick={() => imageInput.current?.click()} disabled={imageState.isLoading}>
              {imageState.isLoading ? "กำลังอัปโหลด..." : item.imageUrl ? "เปลี่ยนรูป" : "อัปโหลดรูป"}
            </Button>
            {item.imageUrl && (
              <Tooltip title="ลบรูป">
                <IconButton onClick={() => run(() => deleteImage(item.id).unwrap(), "ลบรูปแล้ว")} aria-label="ลบรูป" sx={{ border: 1, borderColor: "divider", borderRadius: "10px" }}>
                  <DeleteOutlineRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
          <Stack direction="row" spacing={1} sx={{ flex: 1 }}>
            <Button fullWidth variant="outlined" startIcon={<UploadFileRoundedIcon />} onClick={() => modelInput.current?.click()} disabled={modelState.isLoading}>
              {modelState.isLoading ? "กำลังอัปโหลด..." : item.modelUrl ? "เปลี่ยนโมเดล .glb" : "อัปโหลดโมเดล .glb"}
            </Button>
            {item.modelUrl && (
              <Tooltip title="ลบโมเดล (กลับไปใช้รูปทรง)">
                <IconButton onClick={() => run(() => deleteModel(item.id).unwrap(), "ลบโมเดลแล้ว")} aria-label="ลบโมเดล" sx={{ border: 1, borderColor: "divider", borderRadius: "10px" }}>
                  <DeleteOutlineRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Stack>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
          รูป: PNG / JPEG / WebP ไม่เกิน {MAX_IMAGE_MB} MB · โมเดล: .glb ไม่เกิน {MAX_MODEL_MB} MB
        </Typography>

        <input ref={imageInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => handleFile(e, "image")} />
        <input ref={modelInput} type="file" accept=".glb,model/gltf-binary" hidden onChange={(e) => handleFile(e, "model")} />

        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError(null)}>
                {error}
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
    </Box>
  );
}
