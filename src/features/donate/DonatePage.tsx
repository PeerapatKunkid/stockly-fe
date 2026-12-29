import { useEffect, useState } from "react";
import { Alert, Box, Button, Card, InputAdornment, Stack, TextField, Typography } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import QRCode from "qrcode";
import confetti from "canvas-confetti";
import PageHeader from "../../components/PageHeader";
import { fadeUp, staggerContainer } from "../../components/motion/variants";
import { isValidPromptPayId, maskPromptPayId, promptPayPayload } from "./promptpay";

export const presetAmounts = [29, 59, 99, 199];

type Props = {
  // ค่าเริ่มต้นอ่านจาก .env.local (unit test ส่งค่าเองได้)
  promptPayId?: string;
  displayName?: string;
};

// หน้าสนับสนุนผู้พัฒนา: เลือกยอด -> สร้าง QR พร้อมเพย์ให้สแกนจ่ายด้วยแอปธนาคาร
// ไม่ผ่าน server เลย (QR สร้างในเบราว์เซอร์ เงินโอนตรงเข้าบัญชีพร้อมเพย์)
export default function DonatePage({ promptPayId = import.meta.env.VITE_PROMPTPAY_ID ?? "", displayName = import.meta.env.VITE_PROMPTPAY_NAME ?? "" }: Props) {
  const [amount, setAmount] = useState<number>(59);
  const [custom, setCustom] = useState("");
  const [qr, setQr] = useState<string | null>(null);
  const configured = isValidPromptPayId(promptPayId);
  const finalAmount = custom ? Math.max(0, Number(custom) || 0) : amount;

  // ยอดเปลี่ยน -> สร้างรูป QR ใหม่ (เป็น data URL ใส่ <img> ได้เลย)
  useEffect(() => {
    if (!configured) return;
    let cancelled = false;
    QRCode.toDataURL(promptPayPayload(promptPayId, finalAmount), { width: 520, margin: 1, color: { dark: "#0f3d2e" } })
      .then((url) => !cancelled && setQr(url))
      .catch(() => !cancelled && setQr(null));
    return () => {
      cancelled = true; // ยอดเปลี่ยนเร็วๆ -> ทิ้งผลของรอบเก่า
    };
  }, [configured, promptPayId, finalAmount]);

  function thank() {
    confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 }, colors: ["#f472b6", "#e11d48", "#22c55e", "#fbbf24"], disableForReducedMotion: true });
  }

  return (
    <Stack component={motion.div} variants={staggerContainer} initial="hidden" animate="show" spacing={3}>
      <motion.div variants={fadeUp}>
        <PageHeader title="สนับสนุนผู้พัฒนา" subtitle="ถ้า Stockly ช่วยให้งานง่ายขึ้น เลี้ยงกาแฟผู้พัฒนาสักแก้วได้นะ ☕" />
      </motion.div>

      <Box component={motion.div} variants={fadeUp} sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, alignItems: "start" }}>
        {/* เลือกยอด */}
        <Card sx={{ p: { xs: 2.5, sm: 3 }, bgcolor: "rgba(255,255,255,0.88)" }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 2.5 }}>
            <Box sx={{ width: 44, height: 44, borderRadius: "14px", display: "grid", placeItems: "center", color: "#fff", background: "linear-gradient(135deg,#f472b6,#e11d48)", animation: "heartbeat 1.6s ease-in-out infinite" }}>
              <FavoriteRoundedIcon />
            </Box>
            <Typography variant="h6">เลือกจำนวนเงิน</Typography>
          </Stack>

          <Box role="radiogroup" aria-label="จำนวนเงิน" sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1 }}>
            {presetAmounts.map((value) => {
              const active = !custom && amount === value;
              return (
                <Box
                  key={value}
                  component={motion.button}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    setAmount(value);
                    setCustom("");
                  }}
                  sx={{
                    position: "relative",
                    py: 1.5,
                    border: "1.5px solid",
                    borderColor: active ? "transparent" : "divider",
                    borderRadius: "14px",
                    cursor: "pointer",
                    font: "inherit",
                    fontWeight: 700,
                    fontSize: "1.1rem",
                    color: active ? "#fff" : "text.primary",
                    bgcolor: "#fff",
                    overflow: "hidden",
                  }}
                >
                  {active && (
                    <motion.span layoutId="donate-pill" transition={{ type: "spring", stiffness: 400, damping: 30 }} style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#f472b6,#e11d48)" }} />
                  )}
                  <span style={{ position: "relative" }}>฿{value}</span>
                </Box>
              );
            })}
          </Box>

          <TextField
            label="หรือระบุจำนวนเอง"
            type="number"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            fullWidth
            sx={{ mt: 2 }}
            slotProps={{ input: { startAdornment: <InputAdornment position="start">฿</InputAdornment> }, htmlInput: { min: 1, step: "any" } }}
          />

          <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5, lineHeight: 1.8 }}>
            1. เปิดแอปธนาคารแล้วเลือก "สแกนจ่าย"
            <br />
            2. สแกน QR ด้านข้าง (ยอดเงินกรอกให้อัตโนมัติ)
            <br />
            3. ตรวจชื่อผู้รับแล้วยืนยัน ขอบคุณมากครับ 💚
          </Typography>
        </Card>

        {/* QR */}
        <Card sx={{ p: { xs: 2.5, sm: 3 }, textAlign: "center", bgcolor: "rgba(255,255,255,0.92)" }}>
          {!configured ? (
            <Alert severity="info" sx={{ textAlign: "left" }}>
              ยังไม่ได้ตั้งค่าหมายเลขพร้อมเพย์ — สร้างไฟล์ <b>.env.local</b> ใน stockly-fe แล้วใส่ <code>VITE_PROMPTPAY_ID=เบอร์หรือเลขบัตร</code> จากนั้นรัน <code>npm run dev</code> ใหม่
            </Alert>
          ) : (
            <>
              <Box sx={{ display: "inline-block", px: 2, py: 0.5, borderRadius: "8px", bgcolor: "#0f3d2e", color: "#fff", fontWeight: 700, letterSpacing: 1, mb: 2 }}>PromptPay</Box>
              <AnimatePresence mode="wait">
                {qr && (
                  <motion.img
                    key={qr}
                    src={qr}
                    alt={`QR พร้อมเพย์ ${finalAmount > 0 ? `ยอด ${finalAmount} บาท` : "ไม่ระบุยอด"}`}
                    initial={{ opacity: 0, scale: 0.9, rotate: -3 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    style={{ width: "100%", maxWidth: 260, display: "block", margin: "0 auto", borderRadius: 12 }}
                  />
                )}
              </AnimatePresence>
              <Typography sx={{ mt: 2, fontSize: "1.8rem", fontWeight: 700, color: "#e11d48" }}>
                {finalAmount > 0 ? `฿${finalAmount.toLocaleString("th-TH", { maximumFractionDigits: 2 })}` : "ไม่ระบุยอด"}
              </Typography>
              <Typography color="text.secondary">
                {displayName && `${displayName} · `}
                {maskPromptPayId(promptPayId)}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 2, justifyContent: "center" }}>
                <Button component="a" href={qr ?? undefined} download="stockly-promptpay.png" variant="outlined" startIcon={<DownloadRoundedIcon />} sx={{ borderRadius: "12px" }}>
                  บันทึก QR
                </Button>
                <Button onClick={thank} variant="contained" color="error" startIcon={<FavoriteRoundedIcon />} sx={{ borderRadius: "12px" }}>
                  โอนแล้ว!
                </Button>
              </Stack>
            </>
          )}
        </Card>
      </Box>
    </Stack>
  );
}
