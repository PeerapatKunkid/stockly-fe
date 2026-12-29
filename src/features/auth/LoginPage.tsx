import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { Alert, Box, IconButton, InputAdornment, Stack, TextField, Typography } from "@mui/material";
import { AnimatePresence, motion, useAnimate } from "motion/react";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import { useAppDispatch } from "../../app/hooks";
import { getErrorMessage } from "../../services/api";
import { useLoginMutation } from "./authApi";
import { credentialsReceived } from "./authSlice";
import Logo from "../../components/Logo";
import ShineButton from "../../components/ShineButton";
import AnimatedBackground from "../../components/motion/AnimatedBackground";
import GlowBorderCard from "../../components/motion/GlowBorderCard";
import PageTransition from "../../components/motion/PageTransition";
import { fadeUp, staggerContainer } from "../../components/motion/variants";
import LoginHero from "./LoginHero";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [login, { isLoading, error, reset }] = useLoginMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  // หน้าที่ผู้ใช้พยายามเข้าก่อนโดนส่งมา login (RequireAuth จำไว้ให้)
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  // useAnimate = สั่ง animation เองตอนไหนก็ได้ (ใช้สั่นการ์ดตอนรหัสผิด)
  const [cardRef, animate] = useAnimate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      // 1. ยิง POST /api/auth/login -> ได้ access token กลับมา (refresh token อยู่ใน cookie แล้ว)
      const auth = await login({ username: username.trim(), password }).unwrap();
      // 2. เก็บ token + user ลง Redux
      dispatch(credentialsReceived(auth));
      // 3. ไปหน้าที่ตั้งใจจะเข้า
      navigate(from, { replace: true });
    } catch {
      // รหัสผิด -> สั่นการ์ดซ้ายขวา
      animate(cardRef.current, { x: [0, -14, 14, -10, 10, -5, 5, 0] }, { duration: 0.5 });
    }
  }

  return (
    <>
      <AnimatedBackground variant="vivid" />
      <PageTransition>
        <Stack
          direction="row"
          sx={{
            position: "relative",
            zIndex: 1,
            minHeight: "100vh",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            px: 3,
          }}
        >
          <LoginHero />

          <Box ref={cardRef} sx={{ width: "100%", maxWidth: 420 }}>
            {/* การ์ดกระจก + ขอบเรืองแสงหมุนรอบ */}
            <GlowBorderCard>
              {/* ลูกๆ โผล่ทีละตัวไล่ลงมา */}
              <motion.div variants={staggerContainer} initial="hidden" animate="show">
                <motion.div variants={fadeUp}>
                  <Box sx={{ mb: 3 }}>
                    <Logo size="lg" />
                  </Box>
                </motion.div>

                <motion.div variants={fadeUp}>
                  <Typography variant="h4">เข้าสู่ระบบ 👋</Typography>
                  <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3.5 }}>
                    ยินดีต้อนรับกลับมา กรอกข้อมูลเพื่อเข้าใช้งาน
                  </Typography>
                </motion.div>

                <Stack component="form" spacing={2.5} onSubmit={handleSubmit}>
                  <motion.div variants={fadeUp}>
                    <TextField
                      label="ชื่อผู้ใช้"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        reset();
                      }}
                      autoComplete="username"
                      autoFocus
                      required
                      fullWidth
                    />
                  </motion.div>

                  <motion.div variants={fadeUp}>
                    <TextField
                      label="รหัสผ่าน"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        reset();
                      }}
                      autoComplete="current-password"
                      required
                      fullWidth
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => setShowPassword((v) => !v)}
                                edge="end"
                                size="small"
                                aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                              >
                                {/* ไอคอนตาหมุนสลับ */}
                                <AnimatePresence mode="wait" initial={false}>
                                  <motion.span
                                    key={showPassword ? "off" : "on"}
                                    initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                                    exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                                    transition={{ duration: 0.18 }}
                                    style={{ display: "flex" }}
                                  >
                                    {showPassword ? (
                                      <VisibilityOffRoundedIcon fontSize="small" />
                                    ) : (
                                      <VisibilityRoundedIcon fontSize="small" />
                                    )}
                                  </motion.span>
                                </AnimatePresence>
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  </motion.div>

                  {/* error ค่อยๆ กางออก แทนที่จะโผล่ปุ๊บ */}
                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                      >
                        <Alert severity="error">{getErrorMessage(error)}</Alert>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.div variants={fadeUp}>
                    <ShineButton type="submit" size="large" disabled={isLoading} fullWidth sx={{ py: 1.4 }}>
                      {isLoading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
                    </ShineButton>
                  </motion.div>
                </Stack>

                {/* บัญชีทดลอง (ตรงกับที่ seed ไว้ใน stockly-be/db.go) */}
                <motion.div variants={fadeUp}>
                  <Typography color="text.secondary" sx={{ textAlign: "center", mt: 3 }}>
                    บัญชีทดลอง: <b>admin</b> / <b>admin123</b>
                  </Typography>
                </motion.div>
              </motion.div>
            </GlowBorderCard>
          </Box>
        </Stack>
      </PageTransition>
    </>
  );
}
