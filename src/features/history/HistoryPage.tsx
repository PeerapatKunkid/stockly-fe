import { useState } from "react";
import { Alert, Box, Button, Card, Skeleton, Stack, Typography } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import HistoryToggleOffRoundedIcon from "@mui/icons-material/HistoryToggleOffRounded";
import { skipToken } from "@reduxjs/toolkit/query";
import type { MovementType } from "../../types/item";
import { getErrorMessage } from "../../services/api";
import { useGetMovementsQuery } from "./historyApi";
import { useActiveWarehouse } from "../warehouses/useActiveWarehouse";
import { groupByDay, sumInOut } from "./historyUtils";
import { movementMeta as typeMeta } from "./movementMeta";
import PageHeader from "../../components/PageHeader";
import ExportButton from "../../components/ExportButton";
import TiltCard from "../../components/motion/TiltCard";
import CountUp from "../../components/motion/CountUp";
import { fadeUp, staggerContainer } from "../../components/motion/variants";

type Filter = MovementType | "all";

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "ทั้งหมด" },
  { value: "in", label: "รับเข้า" },
  { value: "out", label: "เบิกออก" },
  { value: "transfer_in", label: "โอนเข้า" },
  { value: "transfer_out", label: "โอนออก" },
  { value: "initial", label: "ยอดตั้งต้น" },
];

// หน้า "ประวัติ": ทุกครั้งที่จำนวนสินค้าเปลี่ยน (audit log จากตาราง stock_movements)
export default function HistoryPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const { warehouse } = useActiveWarehouse();
  // filter/คลัง เปลี่ยน = argument เปลี่ยน -> RTK Query ยิงใหม่และ cache แยกให้เอง
  const { data: movements = [], isLoading, isFetching, isError, error, refetch } = useGetMovementsQuery(
    warehouse ? { warehouseId: warehouse.id, type: filter } : skipToken,
  );

  const { totalIn, totalOut } = sumInOut(movements);
  const groups = groupByDay(movements);

  return (
    <Stack component={motion.div} variants={staggerContainer} initial="hidden" animate="show" spacing={3}>
      <motion.div variants={fadeUp}>
        <PageHeader
          title="ประวัติการเคลื่อนไหว"
          subtitle="ทุกการรับเข้า เบิกออก และโอนย้าย ใครทำ เมื่อไร เหลือเท่าไร (แก้ไขหรือลบไม่ได้)"
          action={<ExportButton kind="movements" warehouseId={warehouse?.id} />}
        />
      </motion.div>

      {/* สรุปยอด */}
      <motion.div variants={fadeUp}>
        <Stack direction="row" spacing={2}>
          {[
            { label: "เข้ารวม", value: totalIn, color: "34,197,94", meta: typeMeta.in },
            { label: "ออกรวม", value: totalOut, color: "234,88,12", meta: typeMeta.out },
          ].map((stat) => (
            <Box key={stat.label} sx={{ flex: 1 }}>
              <TiltCard glowColor={stat.color}>
                <Stack direction="row" spacing={1.5} sx={{ p: 2, alignItems: "center" }}>
                  <Box sx={{ width: 40, height: 40, borderRadius: "12px", display: "grid", placeItems: "center", color: "#fff", background: stat.meta.gradient, flexShrink: 0 }}>
                    {stat.meta.icon}
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {stat.label}
                    </Typography>
                    <Typography sx={{ fontSize: "1.6rem", fontWeight: 700, lineHeight: 1.1, color: stat.meta.color }}>
                      {stat.meta.sign}
                      <CountUp value={stat.value} />
                    </Typography>
                  </Box>
                </Stack>
              </TiltCard>
            </Box>
          ))}
        </Stack>
      </motion.div>

      {/* ตัวกรอง: แคปซูลเลื่อนตามตัวที่เลือก */}
      <motion.div variants={fadeUp}>
        <Stack direction="row" role="tablist" aria-label="กรองประเภท" sx={{ gap: 0.5, flexWrap: "wrap" }}>
          {filters.map((f) => {
            const active = filter === f.value;
            return (
              <Box
                key={f.value}
                component="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.value)}
                sx={{
                  position: "relative",
                  border: 0,
                  cursor: "pointer",
                  px: 2,
                  py: 0.75,
                  borderRadius: 99,
                  font: "inherit",
                  fontWeight: 600,
                  bgcolor: active ? "transparent" : "rgba(255,255,255,0.7)",
                  color: active ? "#fff" : "text.secondary",
                  transition: "color .25s",
                  "&:hover": { color: active ? "#fff" : "primary.dark" },
                }}
              >
                {active && (
                  <motion.span
                    layoutId="history-filter-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    style={{ position: "absolute", inset: 0, borderRadius: 99, background: "linear-gradient(135deg,#22c55e,#15803d)" }}
                  />
                )}
                <span style={{ position: "relative" }}>{f.label}</span>
              </Box>
            );
          })}
        </Stack>
      </motion.div>

      {isError && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={refetch}>
              ลองใหม่
            </Button>
          }
        >
          {getErrorMessage(error)}
        </Alert>
      )}

      <motion.div variants={fadeUp}>
        <Card sx={{ p: { xs: 2, sm: 3 }, bgcolor: "rgba(255,255,255,0.85)", backdropFilter: "blur(12px)", opacity: isFetching && !isLoading ? 0.6 : 1, transition: "opacity .2s" }}>
          {isLoading &&
            [0, 1, 2, 3].map((i) => (
              <Stack key={i} direction="row" spacing={2} sx={{ py: 1.5, alignItems: "center" }}>
                <Skeleton variant="circular" width={40} height={40} animation="wave" />
                <Box sx={{ flex: 1 }}>
                  <Skeleton width="50%" animation="wave" />
                  <Skeleton width="30%" animation="wave" />
                </Box>
              </Stack>
            ))}

          {!isLoading && movements.length === 0 && (
            <Stack spacing={1.5} sx={{ py: 6, alignItems: "center", color: "text.secondary" }}>
              <motion.div animate={{ rotate: [0, -20, 20, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}>
                <HistoryToggleOffRoundedIcon sx={{ fontSize: 56, color: "primary.light" }} />
              </motion.div>
              <Typography>ยังไม่มีประวัติ ลองรับเข้าหรือเบิกออกสินค้าดูสิ</Typography>
            </Stack>
          )}

          {/* timeline: key = filter -> เปลี่ยนตัวกรองแล้วรายการไหลเข้ามาใหม่ทั้งชุด */}
          <AnimatePresence mode="wait">
            <motion.div key={filter} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              {groups.map((group) => (
                <Box key={group.label} sx={{ "&:not(:first-of-type)": { mt: 3 } }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: "text.secondary", mb: 1.5, position: "sticky", top: 0 }}>
                    {group.label}
                  </Typography>

                  <Box sx={{ position: "relative" }}>
                    {/* เส้นแนวตั้งของ timeline: ค่อยๆ ยืดลงมา */}
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      style={{ position: "absolute", left: 19, top: 20, bottom: 20, width: 2, background: "linear-gradient(#bbf7d0,#e5e7eb)", transformOrigin: "top" }}
                    />

                    {group.items.map((m, i) => {
                      const meta = typeMeta[m.type];
                      const time = new Date(m.createdAt).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
                      return (
                        <motion.div
                          key={m.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ type: "spring", stiffness: 260, damping: 24, delay: Math.min(i * 0.05, 0.6) }}
                        >
                          <Stack direction="row" spacing={2} sx={{ py: 1.25, alignItems: "flex-start", position: "relative" }}>
                            {/* จุด timeline: เด้งเข้ามา */}
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring", stiffness: 400, damping: 14, delay: 0.1 + Math.min(i * 0.05, 0.6) }}
                            >
                              <Box sx={{ width: 40, height: 40, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: meta.gradient, boxShadow: "0 0 0 4px #fff" }}>
                                {meta.icon}
                              </Box>
                            </motion.div>

                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Stack direction="row" sx={{ justifyContent: "space-between", gap: 1 }}>
                                <Typography sx={{ fontWeight: 600 }} noWrap>
                                  {meta.label} · {m.itemName}
                                  {m.itemId === null && (
                                    <Typography component="span" variant="body2" color="text.disabled">
                                      {" "}
                                      (ถูกลบแล้ว)
                                    </Typography>
                                  )}
                                </Typography>
                                <Typography sx={{ fontWeight: 700, color: meta.color, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
                                  {meta.sign}
                                  {m.quantity.toLocaleString()}
                                </Typography>
                              </Stack>
                              <Typography variant="body2" color="text.secondary">
                                {time} น. · โดย {m.userName ?? "-"} · คงเหลือ {m.balanceAfter.toLocaleString()}
                              </Typography>
                              {m.refWarehouseName && (
                                <Typography variant="body2" sx={{ color: meta.color, fontWeight: 500 }}>
                                  {m.type === "transfer_out" ? "ไปยัง" : "จาก"} {m.refWarehouseName}
                                </Typography>
                              )}
                              {m.note && (
                                <Typography variant="body2" sx={{ mt: 0.5, px: 1, py: 0.25, borderRadius: "6px", bgcolor: "rgba(0,0,0,0.04)", display: "inline-block" }}>
                                  📝 {m.note}
                                </Typography>
                              )}
                            </Box>
                          </Stack>
                        </motion.div>
                      );
                    })}
                  </Box>
                </Box>
              ))}
            </motion.div>
          </AnimatePresence>
        </Card>
      </motion.div>
    </Stack>
  );
}
