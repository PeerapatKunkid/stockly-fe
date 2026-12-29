import type { ReactNode } from "react";
import { motion } from "motion/react";

// ครอบแต่ละหน้า: เข้ามาแบบเบลอ -> ชัด, ออกไปแบบจาง + ลอยขึ้น
export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -24, scale: 0.98, filter: "blur(8px)" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
