import type { Variants } from "motion/react";

// ชุด animation ที่ใช้ซ้ำ
// ใส่ stagger ที่ตัวแม่ -> ลูกแต่ละตัวจะโผล่ทีละตัวไล่กันลงมา
export const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 24 } },
};
