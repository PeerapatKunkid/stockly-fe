import { Box, Stack, Tooltip, Typography } from "@mui/material";
import { motion } from "motion/react";
import type { Dashboard } from "../../types/warehouse";

const IN_COLOR = "#22c55e";
const OUT_COLOR = "#f97316";

// กราฟแท่งเข้า/ออก 7 วัน (วาดเองด้วย div ไม่ต้องลง library กราฟ)
export default function DailyChart({ daily }: { daily: Dashboard["daily"] }) {
  const max = Math.max(1, ...daily.flatMap((d) => [d.in, d.out]));
  return (
    <Box>
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        {[
          { label: "เข้า", color: IN_COLOR },
          { label: "ออก", color: OUT_COLOR },
        ].map((l) => (
          <Stack key={l.label} direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
            <Box sx={{ width: 10, height: 10, borderRadius: "3px", bgcolor: l.color }} />
            <Typography variant="body2" color="text.secondary">
              {l.label}
            </Typography>
          </Stack>
        ))}
      </Stack>

      <Stack direction="row" sx={{ height: 180, alignItems: "flex-end", gap: { xs: 0.75, sm: 1.5 } }} role="img" aria-label="กราฟสินค้าเข้าออก 7 วันล่าสุด">
        {daily.map((d, i) => {
          const date = new Date(`${d.date}T00:00:00`);
          return (
            <Stack key={d.date} sx={{ flex: 1, height: "100%", alignItems: "center" }}>
              <Tooltip title={`${date.toLocaleDateString("th-TH", { day: "numeric", month: "short" })} · เข้า ${d.in.toLocaleString()} / ออก ${d.out.toLocaleString()}`}>
                <Stack direction="row" sx={{ flex: 1, width: "100%", alignItems: "flex-end", justifyContent: "center", gap: "3px", cursor: "default" }}>
                  {[
                    { value: d.in, color: IN_COLOR },
                    { value: d.out, color: OUT_COLOR },
                  ].map((bar, j) => (
                    // แท่งโตขึ้นจากพื้นทีละวัน
                    <motion.div
                      key={j}
                      initial={{ height: 0 }}
                      animate={{ height: `${(bar.value / max) * 100}%` }}
                      transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.1 + i * 0.06 + j * 0.03 }}
                      style={{ width: "40%", maxWidth: 18, minHeight: bar.value > 0 ? 3 : 0, borderRadius: "5px 5px 2px 2px", background: bar.color }}
                    />
                  ))}
                </Stack>
              </Tooltip>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75, whiteSpace: "nowrap" }}>
                {date.toLocaleDateString("th-TH", { weekday: "short" })}
              </Typography>
            </Stack>
          );
        })}
      </Stack>
    </Box>
  );
}
