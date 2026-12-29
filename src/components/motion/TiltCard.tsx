import type { ReactNode, PointerEvent } from "react";
import { Card } from "@mui/material";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";

type Props = {
  children: ReactNode;
  glowColor?: string;
};

// การ์ดที่เอียงแบบ 3D ตามเมาส์ + มีแสงส่องตรงตำแหน่งเมาส์
export default function TiltCard({ children, glowColor = "34,197,94" }: Props) {
  // ตำแหน่งเมาส์ในการ์ด 0..1 (0.5 = ตรงกลาง)
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  // แปลงตำแหน่งเมาส์เป็นองศาที่เอียง แล้วใส่ spring ให้นุ่ม
  const rotateX = useSpring(useTransform(py, [0, 1], [10, -10]), { stiffness: 250, damping: 20 });
  const rotateY = useSpring(useTransform(px, [0, 1], [-10, 10]), { stiffness: 250, damping: 20 });

  const glowX = useTransform(px, (v) => `${v * 100}%`);
  const glowY = useTransform(py, (v) => `${v * 100}%`);
  const glow = useMotionTemplate`radial-gradient(220px circle at ${glowX} ${glowY}, rgba(${glowColor},0.22), transparent 70%)`;

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  }

  function handleLeave() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <motion.div
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      initial="rest"
      animate="rest"
      whileHover="hover"
      variants={{ rest: { y: 0 }, hover: { y: -6 } }}
      style={{ rotateX, rotateY, transformPerspective: 900, height: "100%" }}
    >
      <Card sx={{ position: "relative", height: "100%", overflow: "hidden" }}>
        {/* แสงส่อง: โผล่เฉพาะตอน hover */}
        <motion.div
          variants={{ rest: { opacity: 0 }, hover: { opacity: 1 } }}
          style={{ position: "absolute", inset: 0, background: glow, pointerEvents: "none" }}
        />
        {children}
      </Card>
    </motion.div>
  );
}
