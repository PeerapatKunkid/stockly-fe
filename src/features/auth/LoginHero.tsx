import { Box, Stack, Typography } from "@mui/material";
import { motion } from "motion/react";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import NotificationsActiveRoundedIcon from "@mui/icons-material/NotificationsActiveRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import GradientText from "../../components/GradientText";
import { fadeUp, staggerContainer } from "../../components/motion/variants";

const features = [
  { icon: <BoltRoundedIcon />, text: "อัปเดตสต็อกทันทีแบบเรียลไทม์" },
  { icon: <NotificationsActiveRoundedIcon />, text: "เตือนเมื่อสินค้าใกล้หมด" },
  { icon: <ShieldRoundedIcon />, text: "ปลอดภัยด้วย JWT + Refresh token" },
];

// การ์ดเล็กๆ ที่ลอยขึ้นลง (ตกแต่ง)
const floatingCards = [
  { icon: <LocalShippingRoundedIcon />, title: "รับเข้า", value: "+120 ชิ้น", top: "-16%", right: "6%", delay: 0 },
  { icon: <TrendingUpRoundedIcon />, title: "ยอดเดือนนี้", value: "+24%", top: "72%", right: "10%", delay: 1.2 },
];

// ฝั่งซ้ายของหน้า login (แสดงเฉพาะจอใหญ่)
export default function LoginHero() {
  return (
    <Box sx={{ position: "relative", display: { xs: "none", md: "block" }, flex: 1, maxWidth: 520 }}>
      <motion.div variants={staggerContainer} initial="hidden" animate="show">
        <motion.div variants={fadeUp}>
          <Typography sx={{ fontSize: "3.2rem", fontWeight: 700, lineHeight: 1.15 }}>
            จัดการคลังสินค้า
            <br />
            <GradientText>ให้เป็นเรื่องสนุก</GradientText>
          </Typography>
        </motion.div>

        <motion.div variants={fadeUp}>
          <Typography color="text.secondary" sx={{ mt: 2, mb: 4, fontSize: "1.15rem" }}>
            เห็นทุกความเคลื่อนไหวของสต็อกในที่เดียว ใช้ง่าย เร็ว และสวย
          </Typography>
        </motion.div>

        <Stack spacing={2}>
          {features.map((f) => (
            <motion.div key={f.text} variants={fadeUp} whileHover={{ x: 8 }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: "12px",
                    display: "grid",
                    placeItems: "center",
                    color: "primary.main",
                    bgcolor: "rgba(34,197,94,0.12)",
                  }}
                >
                  {f.icon}
                </Box>
                <Typography sx={{ fontWeight: 500, fontSize: "1.05rem" }}>{f.text}</Typography>
              </Stack>
            </motion.div>
          ))}
        </Stack>
      </motion.div>

      {floatingCards.map((c) => (
        <motion.div
          key={c.title}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1, y: [0, -14, 0] }}
          transition={{
            opacity: { delay: 0.8 + c.delay / 2 },
            scale: { delay: 0.8 + c.delay / 2, type: "spring" },
            y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: c.delay },
          }}
          style={{ position: "absolute", top: c.top, right: c.right }}
        >
          <Stack
            direction="row"
            spacing={1.25}
            sx={{
              alignItems: "center",
              px: 1.75,
              py: 1.25,
              borderRadius: "14px",
              bgcolor: "rgba(255,255,255,0.75)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255,255,255,0.8)",
              boxShadow: "0 14px 30px -12px rgba(16,24,40,0.25)",
            }}
          >
            <Box sx={{ color: "primary.main", display: "flex" }}>{c.icon}</Box>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
                {c.title}
              </Typography>
              <Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>{c.value}</Typography>
            </Box>
          </Stack>
        </motion.div>
      ))}
    </Box>
  );
}
