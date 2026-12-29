import { useState } from "react";
import { Alert, Box, Button, Card, Skeleton, Stack, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { AnimatePresence, motion } from "motion/react";
import MoveToInboxRoundedIcon from "@mui/icons-material/MoveToInboxRounded";
import type { Item } from "../../types/item";
import { getErrorMessage } from "../../services/api";
import { skipToken } from "@reduxjs/toolkit/query";
import { useGetLowStockQuery } from "../items/itemsApi";
import { useActiveWarehouse } from "../warehouses/useActiveWarehouse";
import { getStockLevel, stockLevelMeta } from "../items/stockLevel";
import StockDialog from "../items/components/StockDialog";
import GradientText from "../../components/GradientText";
import CountUp from "../../components/motion/CountUp";
import { fadeUp, staggerContainer } from "../../components/motion/variants";

// วงแหวนแสดงว่าเหลือกี่ % ของจุดสั่งซื้อ (วาดเส้นจาก 0 ไปค่าจริง)
function StockRing({ item }: { item: Item }) {
  const ratio = item.minStock === 0 ? 0 : Math.min(1, item.quantity / item.minStock);
  const level = getStockLevel(item);
  const color = level === "out" ? "#dc2626" : "#f59e0b";
  return (
    <Box sx={{ position: "relative", width: 64, height: 64, flexShrink: 0 }}>
      <svg width="64" height="64" viewBox="0 0 64 64" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(0,0,0,0.07)" strokeWidth="7" />
        <motion.circle
          cx="32"
          cy="32"
          r="26"
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: ratio }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        />
      </svg>
      <Typography sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontWeight: 700, fontSize: "0.95rem" }}>
        {Math.round(ratio * 100)}%
      </Typography>
    </Box>
  );
}

// หน้า "ใกล้หมด": สินค้าที่เหลือ <= จุดสั่งซื้อ (หลังบ้านกรองให้ที่ GET /api/items/low-stock)
export default function LowStockPage() {
  const { warehouse } = useActiveWarehouse();
  const { data: items = [], isLoading, isError, error, refetch } = useGetLowStockQuery(warehouse?.id ?? skipToken);
  const [restockTarget, setRestockTarget] = useState<Item | null>(null);

  return (
    <Stack component={motion.div} variants={staggerContainer} initial="hidden" animate="show" spacing={3}>
      <motion.div variants={fadeUp}>
        <Typography variant="h4" sx={{ fontSize: { xs: "2rem", sm: "2.6rem" } }}>
          <GradientText>สินค้าใกล้หมด</GradientText>
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          รายการที่เหลือถึงจุดสั่งซื้อแล้ว ควรรับของเข้าเพิ่ม
        </Typography>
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

      {isLoading && (
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} variant="rounded" height={150} animation="wave" sx={{ borderRadius: "16px" }} />
          ))}
        </Box>
      )}

      {/* ไม่มีของใกล้หมด: โล่! เครื่องหมายถูกเด้งๆ */}
      {!isLoading && !isError && items.length === 0 && (
        <motion.div variants={fadeUp}>
          <Card sx={{ bgcolor: "rgba(255,255,255,0.85)" }}>
            <Stack spacing={1.5} sx={{ py: 7, alignItems: "center" }}>
              <motion.div animate={{ y: [0, -14, 0], scale: [1, 1.08, 1] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}>
                <Typography sx={{ fontSize: 56, lineHeight: 1 }}>🎉</Typography>
              </motion.div>
              <Typography variant="h6">สต็อกครบทุกรายการ</Typography>
              <Typography color="text.secondary">ยังไม่มีสินค้าไหนถึงจุดสั่งซื้อ</Typography>
            </Stack>
          </Card>
        </motion.div>
      )}

      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
        {/* รับของเข้าจนพ้นจุดสั่งซื้อ -> การ์ดหดหายไป การ์ดอื่นเลื่อนมาแทน (layout) */}
        <AnimatePresence>
          {items.map((item, i) => {
            const level = getStockLevel(item);
            const meta = stockLevelMeta[level];
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6, rotate: -6, transition: { duration: 0.3 } }}
                transition={{ type: "spring", stiffness: 260, damping: 22, delay: Math.min(i * 0.07, 0.5) }}
                whileHover={{ y: -4 }}
              >
                <Card
                  sx={(theme) => ({
                    p: 2.5,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    bgcolor: "rgba(255,255,255,0.88)",
                    backdropFilter: "blur(12px)",
                    borderColor: alpha(theme.palette[meta.color].main, 0.35),
                    // ของหมด: ขอบเรืองแดงเต้นเป็นจังหวะ
                    ...(level === "out" && { animation: "pulse-red 2s ease-in-out infinite" }),
                  })}
                >
                  <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 2 }}>
                    <StockRing item={item} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: "1.15rem" }} noWrap title={item.name}>
                        {item.name}
                      </Typography>
                      <Typography color="text.secondary">
                        เหลือ{" "}
                        <Box component="b" sx={{ color: `${meta.color}.dark` }}>
                          <CountUp value={item.quantity} />
                        </Box>{" "}
                        / จุดสั่งซื้อ {item.minStock.toLocaleString()}
                      </Typography>
                      <Typography variant="body2" sx={{ color: `${meta.color}.dark`, fontWeight: 600 }}>
                        {level === "out" ? "● หมดสต็อก" : "● ใกล้หมด"}
                      </Typography>
                    </Box>
                  </Stack>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<MoveToInboxRoundedIcon />}
                    onClick={() => setRestockTarget(item)}
                    sx={{ mt: "auto", borderRadius: "10px" }}
                  >
                    รับของเข้า
                  </Button>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </Box>

      <StockDialog item={restockTarget} defaultType="in" onClose={() => setRestockTarget(null)} />
    </Stack>
  );
}
