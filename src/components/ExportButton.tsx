import { Button } from "@mui/material";
import FileDownloadRoundedIcon from "@mui/icons-material/FileDownloadRounded";
import { getErrorMessage } from "../services/api";
import { useExportCsvMutation } from "../features/items/itemsApi";
import { useToast } from "./toast/ToastProvider";

type Props = {
  kind: "items" | "movements";
  warehouseId?: number;
};

// ปุ่มดาวน์โหลด CSV (เปิดด้วย Excel ได้ ภาษาไทยไม่เพี้ยนเพราะหลังบ้านใส่ BOM ให้)
export default function ExportButton({ kind, warehouseId }: Props) {
  const [exportCsv, { isLoading }] = useExportCsvMutation();
  const toast = useToast();

  async function handleClick() {
    if (!warehouseId) return;
    try {
      await exportCsv({ kind, warehouseId }).unwrap();
      toast("ดาวน์โหลดไฟล์ CSV แล้ว", "info");
    } catch (e) {
      toast(getErrorMessage(e), "error");
    }
  }

  return (
    <Button
      variant="outlined"
      onClick={handleClick}
      disabled={isLoading || !warehouseId}
      startIcon={<FileDownloadRoundedIcon />}
      sx={{ borderRadius: "12px", bgcolor: "rgba(255,255,255,0.7)", "&:hover svg": { animation: "bounce-down .6s ease" } }}
    >
      {isLoading ? "กำลังสร้างไฟล์..." : "Export CSV"}
    </Button>
  );
}
