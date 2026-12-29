import { useEffect, useMemo } from "react";
import { Box } from "@mui/material";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";

type Props = {
  // vivid = หน้า login (จัดเต็ม), subtle = หน้าในแอป (เบาๆ ไม่แย่งความสนใจ)
  variant?: "vivid" | "subtle";
};

// ก้อนสีเบลอที่ลอยไปมา (เหมือน "aurora")
const blobs = [
  { color: "#22c55e", size: 560, top: "-15%", left: "-10%", x: [0, 120, -40, 0], y: [0, 80, 140, 0], duration: 22 },
  { color: "#10b981", size: 480, top: "35%", left: "65%", x: [0, -140, 40, 0], y: [0, -60, 80, 0], duration: 26 },
  { color: "#a3e635", size: 400, top: "65%", left: "0%", x: [0, 100, 160, 0], y: [0, -120, -20, 0], duration: 30 },
];

// พื้นหลังเคลื่อนไหว: ก้อนสี + ตาราง + กล่องลอย + แสงตามเมาส์
export default function AnimatedBackground({ variant = "vivid" }: Props) {
  const vivid = variant === "vivid";

  // กล่องลอยขึ้น: สุ่มตำแหน่ง/ขนาด/ความเร็วครั้งเดียว (useMemo กันสุ่มใหม่ทุก render)
  const boxes = useMemo(
    () =>
      Array.from({ length: vivid ? 18 : 8 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 10 + Math.random() * 22,
        duration: 14 + Math.random() * 16,
        delay: -Math.random() * 30, // ติดลบ = เริ่มกลางทาง ไม่ต้องรอให้ลอยขึ้นมาก่อน
        rotate: Math.random() > 0.5 ? 360 : -360,
      })),
    [vivid],
  );

  // แสงตามเมาส์: เก็บตำแหน่งเมาส์ใน motion value (ไม่ทำให้ React re-render)
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);
  // spring = ตามไปแบบนุ่มๆ มีหน่วง ไม่กระตุก
  const smoothX = useSpring(mouseX, { stiffness: 80, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 80, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(500px circle at ${smoothX}px ${smoothY}px, rgba(34,197,94,0.16), transparent 70%)`;

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [mouseX, mouseY]);

  return (
    <Box
      aria-hidden
      sx={{ position: "fixed", inset: 0, zIndex: 0, overflow: "hidden", pointerEvents: "none" }}
    >
      {/* ก้อนสี */}
      {blobs.map((b) => (
        <motion.div
          key={b.color}
          animate={{ x: b.x, y: b.y, scale: [1, 1.15, 0.95, 1] }}
          transition={{ duration: b.duration, repeat: Infinity, ease: "easeInOut" }}
          style={{
            position: "absolute",
            top: b.top,
            left: b.left,
            width: b.size,
            height: b.size,
            borderRadius: "50%",
            background: b.color,
            filter: "blur(90px)",
            opacity: vivid ? 0.35 : 0.12,
          }}
        />
      ))}

      {/* ตารางเส้นบางๆ จางลงที่ขอบ */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(22,163,74,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(22,163,74,0.07) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          opacity: vivid ? 1 : 0.5,
        }}
      />

      {/* กล่องสินค้าลอยขึ้น */}
      {boxes.map((box) => (
        <motion.div
          key={box.id}
          initial={{ y: "110vh", rotate: 0 }}
          animate={{ y: "-10vh", rotate: box.rotate }}
          transition={{ duration: box.duration, delay: box.delay, repeat: Infinity, ease: "linear" }}
          style={{
            position: "absolute",
            left: `${box.left}%`,
            width: box.size,
            height: box.size,
            borderRadius: box.size / 5,
            border: "1.5px solid rgba(22,163,74,0.35)",
            background: "rgba(255,255,255,0.35)",
            backdropFilter: "blur(2px)",
            opacity: vivid ? 0.8 : 0.4,
          }}
        />
      ))}

      {/* แสงตามเมาส์ */}
      <motion.div style={{ position: "absolute", inset: 0, background: spotlight }} />
    </Box>
  );
}
