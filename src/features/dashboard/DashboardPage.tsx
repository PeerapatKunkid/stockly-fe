import type { ReactNode } from "react";
import { Link } from "react-router";
import { Alert, Box, Button, Card, LinearProgress, Skeleton, Stack, Typography } from "@mui/material";
import { motion } from "motion/react";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import StackedBarChartRoundedIcon from "@mui/icons-material/StackedBarChartRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import RemoveShoppingCartRoundedIcon from "@mui/icons-material/RemoveShoppingCartRounded";
import { skipToken } from "@reduxjs/toolkit/query";
import { getErrorMessage } from "../../services/api";
import { useGetDashboardQuery } from "../history/historyApi";
import { movementMeta } from "../history/movementMeta";
import { useActiveWarehouse } from "../warehouses/useActiveWarehouse";
import PageHeader from "../../components/PageHeader";
import TiltCard from "../../components/motion/TiltCard";
import CountUp from "../../components/motion/CountUp";
import { fadeUp, staggerContainer } from "../../components/motion/variants";
import DailyChart from "./DailyChart";

function Panel({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <Card sx={{ p: { xs: 2, sm: 2.5 }, height: "100%", bgcolor: "rgba(255,255,255,0.85)", backdropFilter: "blur(12px)" }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h6">{title}</Typography>
        {action}
      </Stack>
      {children}
    </Card>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <Typography color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
      {children}
    </Typography>
  );
}

// แดชบอร์ด: ภาพรวมของคลังที่เลือก (ตัวเลขสรุป + กราฟ 7 วัน + สินค้าเคลื่อนไหวเยอะ + หมวดหมู่ + ล่าสุด)
export default function DashboardPage() {
  const { warehouse } = useActiveWarehouse();
  const { data, isLoading, isError, error, refetch } = useGetDashboardQuery(warehouse?.id ?? skipToken);

  const stats = [
    { label: "รายการสินค้า", value: data?.items ?? 0, icon: <Inventory2RoundedIcon />, gradient: "linear-gradient(135deg,#34d399,#059669)", glow: "16,185,129", to: "/items" },
    { label: "จำนวนชิ้นรวม", value: data?.quantity ?? 0, icon: <StackedBarChartRoundedIcon />, gradient: "linear-gradient(135deg,#38bdf8,#0369a1)", glow: "14,165,233", to: "/items" },
    { label: "ใกล้หมด", value: data?.lowStock ?? 0, icon: <WarningAmberRoundedIcon />, gradient: "linear-gradient(135deg,#fbbf24,#d97706)", glow: "245,158,11", to: "/low-stock" },
    { label: "หมดสต็อก", value: data?.outOfStock ?? 0, icon: <RemoveShoppingCartRoundedIcon />, gradient: "linear-gradient(135deg,#f87171,#b91c1c)", glow: "239,68,68", to: "/low-stock" },
  ];
  const maxMoved = Math.max(1, ...(data?.topItems.map((t) => t.moved) ?? []));
  const maxCategoryQty = Math.max(1, ...(data?.categories.map((c) => c.quantity) ?? []));

  return (
    <Stack component={motion.div} variants={staggerContainer} initial="hidden" animate="show" spacing={3}>
      <motion.div variants={fadeUp}>
        <PageHeader title="แดชบอร์ด" subtitle={warehouse ? `ภาพรวมของ ${warehouse.name} · เขต${warehouse.district}` : "ภาพรวมคลังสินค้า"} />
      </motion.div>

      {isError && (
        <Alert severity="error" action={<Button color="inherit" size="small" onClick={refetch}>ลองใหม่</Button>}>
          {getErrorMessage(error)}
        </Alert>
      )}

      {/* ตัวเลขสรุป 4 ช่อง: มือถือ 2x2, จอใหญ่ 4 ช่องเรียง */}
      <Box component={motion.div} variants={fadeUp} sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" } }}>
        {stats.map((s) => (
          <Box key={s.label} component={Link} to={s.to} sx={{ textDecoration: "none", color: "inherit" }}>
            <TiltCard glowColor={s.glow}>
              <Stack spacing={1.25} sx={{ p: { xs: 1.75, sm: 2.25 } }}>
                <Box sx={{ width: 40, height: 40, borderRadius: "12px", display: "grid", placeItems: "center", color: "#fff", background: s.gradient }}>{s.icon}</Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {s.label}
                  </Typography>
                  {isLoading ? (
                    <Skeleton width={60} height={40} />
                  ) : (
                    <Typography sx={{ fontSize: { xs: "1.6rem", sm: "2rem" }, fontWeight: 700, lineHeight: 1.1 }}>
                      <CountUp value={s.value} />
                    </Typography>
                  )}
                </Box>
              </Stack>
            </TiltCard>
          </Box>
        ))}
      </Box>

      <Box component={motion.div} variants={fadeUp} sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "3fr 2fr" } }}>
        <Panel title="เข้า-ออก 7 วันล่าสุด">{data ? <DailyChart daily={data.daily} /> : <Skeleton variant="rounded" height={200} />}</Panel>

        <Panel title="เคลื่อนไหวเยอะสุด">
          {data && data.topItems.length === 0 && <Empty>7 วันนี้ยังไม่มีการเคลื่อนไหว</Empty>}
          <Stack spacing={1.75}>
            {data?.topItems.map((t, i) => (
              <Box key={t.itemName}>
                <Stack direction="row" sx={{ justifyContent: "space-between", mb: 0.5 }}>
                  <Typography noWrap sx={{ fontWeight: 500 }}>
                    {i + 1}. {t.itemName}
                  </Typography>
                  <Typography color="text.secondary" sx={{ fontVariantNumeric: "tabular-nums" }}>
                    {t.moved.toLocaleString()}
                  </Typography>
                </Stack>
                <LinearProgress variant="determinate" value={(t.moved / maxMoved) * 100} sx={{ height: 6, borderRadius: 3 }} />
              </Box>
            ))}
          </Stack>
        </Panel>
      </Box>

      <Box component={motion.div} variants={fadeUp} sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "2fr 3fr" } }}>
        <Panel title="ตามหมวดหมู่">
          {data && data.categories.length === 0 && <Empty>ยังไม่มีสินค้า</Empty>}
          <Stack spacing={1.5}>
            {data?.categories.map((c) => (
              <Box key={c.category}>
                <Stack direction="row" sx={{ justifyContent: "space-between", mb: 0.5 }}>
                  <Typography noWrap>{c.category || "ไม่ระบุหมวด"}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {c.items} รายการ · {c.quantity.toLocaleString()} ชิ้น
                  </Typography>
                </Stack>
                <LinearProgress variant="determinate" color="info" value={(c.quantity / maxCategoryQty) * 100} sx={{ height: 6, borderRadius: 3 }} />
              </Box>
            ))}
          </Stack>
        </Panel>

        <Panel title="รายการล่าสุด" action={<Button component={Link} to="/history" size="small">ดูทั้งหมด</Button>}>
          {data && data.recent.length === 0 && <Empty>ยังไม่มีประวัติ</Empty>}
          <Stack spacing={1.25}>
            {data?.recent.map((m, i) => {
              const meta = movementMeta[m.type];
              return (
                <Stack
                  key={m.id}
                  component={motion.div}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.06 }}
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: "center" }}
                >
                  <Box sx={{ width: 34, height: 34, borderRadius: "10px", display: "grid", placeItems: "center", color: "#fff", background: meta.gradient, flexShrink: 0 }}>{meta.icon}</Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography noWrap sx={{ fontWeight: 500 }}>
                      {meta.label} · {m.itemName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(m.createdAt).toLocaleString("th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      {m.refWarehouseName && ` · ${m.type === "transfer_out" ? "ไป" : "จาก"} ${m.refWarehouseName}`}
                    </Typography>
                  </Box>
                  <Typography sx={{ fontWeight: 700, color: meta.color, fontVariantNumeric: "tabular-nums" }}>
                    {meta.sign}
                    {m.quantity.toLocaleString()}
                  </Typography>
                </Stack>
              );
            })}
          </Stack>
        </Panel>
      </Box>
    </Stack>
  );
}
