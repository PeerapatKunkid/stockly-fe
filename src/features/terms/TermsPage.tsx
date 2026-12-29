import { useEffect, useRef, useState } from "react";
import { Alert, Box, Button, Checkbox, Chip, FormControlLabel, Skeleton, Stack, Typography } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import PolicyRoundedIcon from "@mui/icons-material/PolicyRounded";
import KeyboardDoubleArrowDownRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowDownRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { getErrorMessage } from "../../services/api";
import { userUpdated } from "../auth/authSlice";
import { useLogout } from "../auth/useLogout";
import { useAcceptTermsMutation, useGetTermsQuery } from "./termsApi";
import Logo from "../../components/Logo";
import ShineButton from "../../components/ShineButton";
import GradientText from "../../components/GradientText";
import AnimatedBackground from "../../components/motion/AnimatedBackground";
import GlowBorderCard from "../../components/motion/GlowBorderCard";
import PageTransition from "../../components/motion/PageTransition";
import { fadeUp, staggerContainer } from "../../components/motion/variants";

// พลุ 2 ฝั่งจากมุมจอ
function celebrate() {
  const colors = ["#22c55e", "#16a34a", "#a3e635", "#10b981", "#fbbf24"];
  const shared = { particleCount: 70, spread: 70, startVelocity: 55, colors, disableForReducedMotion: true };
  confetti({ ...shared, angle: 60, origin: { x: 0, y: 0.75 } });
  confetti({ ...shared, angle: 120, origin: { x: 1, y: 0.75 } });
}

// หน้าข้อกำหนดและเงื่อนไข: โผล่ครั้งแรกที่ login (หรือเมื่อมีเวอร์ชันใหม่)
// ต้องเลื่อนอ่านจนจบ -> ติ๊กยอมรับได้ -> กดปุ่มยอมรับ -> หลังบ้านบันทึก -> เข้าใช้งานได้
export default function TermsPage() {
  const dispatch = useAppDispatch();
  const userName = useAppSelector((state) => state.auth.user?.name);
  const { data: terms, isLoading, isError, error, refetch } = useGetTermsQuery();
  const [acceptTerms, { isLoading: isAccepting, error: acceptError }] = useAcceptTermsMutation();
  const { logout, isLoading: isLoggingOut } = useLogout();

  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0); // อ่านไปแล้วกี่ส่วน (0 - 1)
  const [agreed, setAgreed] = useState(false);
  const [done, setDone] = useState(false); // กดยอมรับสำเร็จ -> เล่น animation ก่อนเข้าระบบ
  const readAll = progress >= 0.98;

  // คำนวณว่าเลื่อนไปกี่ % แล้ว (เก็บค่ามากสุดไว้ เลื่อนกลับขึ้นไปก็ไม่ลด)
  function updateProgress() {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const current = max <= 4 ? 1 : el.scrollTop / max; // เนื้อหาสั้นกว่ากล่อง = ถือว่าอ่านครบ
    setProgress((prev) => Math.max(prev, Math.min(1, current)));
  }

  // โหลดเนื้อหาเสร็จ -> เช็คทันที เผื่อจอใหญ่จนไม่ต้องเลื่อน
  useEffect(updateProgress, [terms]);

  function scrollDown() {
    scrollRef.current?.scrollBy({ top: 220, behavior: "smooth" });
  }

  async function handleAccept() {
    if (!terms) return;
    try {
      const user = await acceptTerms(terms.version).unwrap();
      setDone(true);
      celebrate();
      // รอให้เห็น animation ก่อน แล้วค่อยอัปเดต store -> RouteGuards พาเข้าหน้าหลักเอง
      setTimeout(() => dispatch(userUpdated(user)), 1600);
    } catch {
      // error แสดงจาก acceptError ด้านล่าง
    }
  }

  return (
    <>
      <AnimatedBackground variant="vivid" />
      <PageTransition>
        <Stack sx={{ position: "relative", zIndex: 1, minHeight: "100vh", alignItems: "center", justifyContent: "center", px: 2, py: 4 }}>
          <Box sx={{ width: "100%", maxWidth: 680 }}>
            <GlowBorderCard>
              <motion.div variants={staggerContainer} initial="hidden" animate="show">
                {/* หัวการ์ด */}
                <motion.div variants={fadeUp}>
                  <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                    <Logo />
                    {terms && (
                      <Chip
                        size="small"
                        label={`เวอร์ชัน ${terms.version} · อัปเดต ${new Date(terms.updatedAt).toLocaleDateString("th-TH", { dateStyle: "medium" })}`}
                        sx={{ bgcolor: "rgba(34,197,94,0.1)", color: "primary.dark" }}
                      />
                    )}
                  </Stack>
                </motion.div>

                <motion.div variants={fadeUp}>
                  <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 2.5 }}>
                    {/* ไอคอนหมุนเข้ามา แล้วแกว่งเบาๆ */}
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: [0, -8, 8, 0] }}
                      transition={{
                        scale: { type: "spring", stiffness: 260, damping: 16, delay: 0.2 },
                        rotate: { duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.8 },
                      }}
                    >
                      <Box
                        sx={{
                          width: 52,
                          height: 52,
                          borderRadius: "16px",
                          display: "grid",
                          placeItems: "center",
                          color: "#fff",
                          background: "linear-gradient(135deg,#22c55e,#15803d)",
                          boxShadow: "0 12px 24px -10px rgba(21,128,61,0.8)",
                        }}
                      >
                        <PolicyRoundedIcon />
                      </Box>
                    </motion.div>
                    <Box>
                      <Typography variant="h5" sx={{ fontSize: { xs: "1.5rem", sm: "1.9rem" }, lineHeight: 1.2 }}>
                        <GradientText>ข้อกำหนดและเงื่อนไขการใช้งาน</GradientText>
                      </Typography>
                      <Typography color="text.secondary">
                        สวัสดี {userName} กรุณาอ่านให้จบก่อนเริ่มใช้งานครั้งแรก
                      </Typography>
                    </Box>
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

                {/* กล่องเนื้อหา + แถบความคืบหน้าการอ่านด้านบน */}
                <motion.div variants={fadeUp}>
                  <Box sx={{ position: "relative", borderRadius: "16px", border: 1, borderColor: "divider", bgcolor: "rgba(255,255,255,0.7)", overflow: "hidden" }}>
                    <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, bgcolor: "rgba(0,0,0,0.05)", zIndex: 2 }}>
                      <motion.div
                        animate={{ scaleX: progress }}
                        transition={{ type: "spring", stiffness: 120, damping: 20 }}
                        style={{
                          height: "100%",
                          transformOrigin: "left",
                          background: "linear-gradient(90deg,#a3e635,#22c55e,#15803d)",
                        }}
                      />
                    </Box>

                    <Box
                      ref={scrollRef}
                      onScroll={updateProgress}
                      tabIndex={0} // กดปุ่มลูกศรเลื่อนด้วยคีย์บอร์ดได้
                      aria-label="เนื้อหาข้อกำหนด"
                      sx={{ maxHeight: { xs: "46vh", sm: "42vh" }, overflowY: "auto", px: { xs: 2, sm: 3 }, py: 3, outline: "none" }}
                    >
                      {isLoading &&
                        [0, 1, 2, 3].map((i) => (
                          <Box key={i} sx={{ mb: 2.5 }}>
                            <Skeleton animation="wave" width="40%" height={28} />
                            <Skeleton animation="wave" />
                            <Skeleton animation="wave" width="85%" />
                          </Box>
                        ))}

                      <Stack spacing={2.5}>
                        {terms?.sections.map((section) => (
                          // แต่ละหัวข้อค่อยๆ ไถลเข้ามาตอนเลื่อนถึง (whileInView + root = กล่องที่เลื่อน)
                          <motion.div
                            key={section.title}
                            initial={{ opacity: 0, x: -24 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ root: scrollRef, once: true, amount: 0.3 }}
                            transition={{ type: "spring", stiffness: 220, damping: 24 }}
                          >
                            <Typography sx={{ fontWeight: 700, fontSize: "1.1rem", color: "primary.dark", mb: 0.5 }}>
                              {section.title}
                            </Typography>
                            <Typography color="text.secondary" sx={{ lineHeight: 1.75 }}>
                              {section.body}
                            </Typography>
                          </motion.div>
                        ))}
                      </Stack>
                    </Box>

                    {/* ยังอ่านไม่จบ: ปุ่มลูกศรเด้งๆ ชวนให้เลื่อนลง */}
                    <AnimatePresence>
                      {terms && !readAll && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0, y: 10 }}
                          style={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            bottom: 0,
                            display: "flex",
                            justifyContent: "center",
                            padding: "28px 0 10px",
                            background: "linear-gradient(transparent, rgba(255,255,255,0.95) 60%)",
                            pointerEvents: "none",
                          }}
                        >
                          <Button
                            size="small"
                            onClick={scrollDown}
                            sx={{ pointerEvents: "auto", borderRadius: 99, bgcolor: "rgba(34,197,94,0.1)" }}
                            startIcon={
                              <motion.span animate={{ y: [0, 4, 0] }} transition={{ duration: 1, repeat: Infinity }} style={{ display: "flex" }}>
                                <KeyboardDoubleArrowDownRoundedIcon />
                              </motion.span>
                            }
                          >
                            เลื่อนอ่านให้จบ ({Math.round(progress * 100)}%)
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Box>
                </motion.div>

                {/* ติ๊กยอมรับ: เปิดให้ติ๊กได้เมื่ออ่านจบแล้ว */}
                <motion.div variants={fadeUp}>
                  <motion.div
                    // อ่านจบปุ๊บ กล่องเด้งดึ๋งหนึ่งที ให้รู้ว่าติ๊กได้แล้ว
                    animate={readAll ? { scale: [1, 1.04, 1] } : {}}
                    transition={{ duration: 0.45 }}
                  >
                    <FormControlLabel
                      sx={{ mt: 2, mx: 0, px: 1.5, py: 0.5, borderRadius: "12px", width: "100%", transition: "background-color .3s", bgcolor: agreed ? "rgba(34,197,94,0.08)" : "transparent" }}
                      control={<Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} disabled={!readAll || done} />}
                      label={
                        <Typography color={readAll ? "text.primary" : "text.disabled"}>
                          ฉันได้อ่านและยอมรับข้อกำหนดและเงื่อนไขการใช้งานทั้งหมด
                        </Typography>
                      }
                    />
                  </motion.div>
                </motion.div>

                <AnimatePresence>
                  {acceptError && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                      <Alert severity="error" sx={{ mt: 1.5 }}>
                        {getErrorMessage(acceptError)}
                      </Alert>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.div variants={fadeUp}>
                  <Stack direction={{ xs: "column-reverse", sm: "row" }} spacing={1.5} sx={{ mt: 2.5, justifyContent: "flex-end" }}>
                    <Button color="inherit" onClick={logout} disabled={isLoggingOut || done} sx={{ color: "text.secondary" }}>
                      ไม่ยอมรับ และออกจากระบบ
                    </Button>
                    <ShineButton size="large" onClick={handleAccept} disabled={!agreed || isAccepting || done} sx={{ px: 3 }}>
                      {isAccepting ? "กำลังบันทึก..." : "ยอมรับและเริ่มใช้งาน"}
                    </ShineButton>
                  </Stack>
                </motion.div>
              </motion.div>

              {/* ยอมรับสำเร็จ: ม่านขาวคลุมการ์ด + เครื่องหมายถูกวาดตัวเอง */}
              <AnimatePresence>
                {done && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 21,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 12,
                      background: "rgba(255,255,255,0.92)",
                      backdropFilter: "blur(6px)",
                      zIndex: 5,
                    }}
                  >
                    <motion.svg width="110" height="110" viewBox="0 0 52 52" initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12 }}>
                      <motion.circle
                        cx="26"
                        cy="26"
                        r="24"
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth="3"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                      />
                      <motion.path
                        d="M15 27 l7 7 l15 -16"
                        fill="none"
                        stroke="#16a34a"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.4, delay: 0.5, ease: "easeOut" }}
                      />
                    </motion.svg>
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
                      <Stack spacing={0.5} sx={{ alignItems: "center" }}>
                        <Typography variant="h5">
                          <GradientText>ยินดีต้อนรับ {userName}!</GradientText>
                        </Typography>
                        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", color: "text.secondary" }}>
                          <CheckCircleRoundedIcon sx={{ fontSize: 18, color: "success.main" }} />
                          <Typography>บันทึกการยอมรับแล้ว กำลังพาเข้าสู่ระบบ...</Typography>
                        </Stack>
                      </Stack>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </GlowBorderCard>
          </Box>
        </Stack>
      </PageTransition>
    </>
  );
}
