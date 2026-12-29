import type { ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";
import GradientText from "./GradientText";

type Props = {
  title: string;
  subtitle?: ReactNode;
  action?: ReactNode; // ปุ่มด้านขวา (มือถือจะลงไปอยู่ใต้หัวข้อ)
};

// หัวข้อของแต่ละหน้า ใช้รูปแบบเดียวกันทั้งแอป
export default function PageHeader({ title, subtitle, action }: Props) {
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { sm: "flex-end" }, justifyContent: "space-between" }}>
      <Box>
        <Typography variant="h4" component="h1" sx={{ fontSize: { xs: "2rem", sm: "2.6rem" } }}>
          <GradientText>{title}</GradientText>
        </Typography>
        {subtitle && (
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
    </Stack>
  );
}
