import { useEffect } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";

type Props = {
  value: number;
};

// ตัวเลขวิ่งจากค่าเดิมไปค่าใหม่ (เปิดหน้าครั้งแรกวิ่งจาก 0)
export default function CountUp({ value }: Props) {
  const count = useMotionValue(0);
  // แปลงตัวเลขทศนิยมระหว่างทางเป็นจำนวนเต็มมีลูกน้ำ
  const text = useTransform(count, (v) => Math.round(v).toLocaleString());

  useEffect(() => {
    const controls = animate(count, value, { duration: 1.4, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [count, value]);

  return <motion.span>{text}</motion.span>;
}
