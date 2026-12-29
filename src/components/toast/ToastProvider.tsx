import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { Paper, Stack, Typography } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ErrorRoundedIcon from "@mui/icons-material/ErrorRounded";
import InfoRoundedIcon from "@mui/icons-material/InfoRounded";

type Severity = "success" | "error" | "info";
type Toast = { id: number; message: string; severity: Severity };

const DURATION = 3500; // แสดงกี่ ms

const icons = {
  success: <CheckCircleRoundedIcon color="success" />,
  error: <ErrorRoundedIcon color="error" />,
  info: <InfoRoundedIcon color="info" />,
};

const barColors = { success: "#22c55e", error: "#ef4444", info: "#0ea5e9" };

const ToastContext = createContext<(message: string, severity?: Severity) => void>(() => {});

// ใช้ใน component: const toast = useToast(); toast("บันทึกแล้ว");
export const useToast = () => useContext(ToastContext);

// แจ้งเตือนมุมขวาล่าง เด้งเข้าแบบ spring + มีแถบนับถอยหลัง
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((message: string, severity: Severity = "success") => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, message, severity }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), DURATION);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}

      <Stack
        spacing={1.5}
        sx={{
          position: "fixed",
          right: { xs: 12, sm: 24 },
          bottom: { xs: 12, sm: 24 },
          zIndex: 2000,
          alignItems: "flex-end",
          pointerEvents: "none",
        }}
      >
        {/* AnimatePresence = ให้ตัวที่ถูกลบออกเล่น exit animation ก่อนหายไป */}
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout // ตัวอื่นเลื่อนตำแหน่งแบบนุ่มๆ ตอนมีตัวหายไป
              initial={{ opacity: 0, x: 120, scale: 0.85 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 120, scale: 0.85 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            >
              <Paper
                elevation={0}
                sx={{
                  position: "relative",
                  overflow: "hidden",
                  minWidth: 260,
                  px: 2,
                  py: 1.5,
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "rgba(255,255,255,0.85)",
                  backdropFilter: "blur(12px)",
                  boxShadow: "0 12px 32px -8px rgba(16,24,40,0.18)",
                }}
              >
                <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                  {icons[t.severity]}
                  <Typography sx={{ fontWeight: 500 }}>{t.message}</Typography>
                </Stack>
                {/* แถบนับถอยหลัง: หดจากเต็มเหลือ 0 */}
                <motion.div
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: DURATION / 1000, ease: "linear" }}
                  style={{
                    position: "absolute",
                    left: 0,
                    bottom: 0,
                    height: 3,
                    width: "100%",
                    originX: 0,
                    background: barColors[t.severity],
                  }}
                />
              </Paper>
            </motion.div>
          ))}
        </AnimatePresence>
      </Stack>
    </ToastContext.Provider>
  );
}
