import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { MotionConfig } from "motion/react";
import { store } from "./app/store";
import { theme } from "./theme";
import { ToastProvider } from "./components/toast/ToastProvider";
import App from "./App";
import "./styles/fonts.css";
import "./styles/animations.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* Provider: ให้ทุก component เข้าถึง Redux store ได้ */}
    <Provider store={store}>
      {/* ThemeProvider: ส่งธีมให้ทุก component ของ MUI */}
      <ThemeProvider theme={theme}>
        {/* CssBaseline: reset CSS พื้นฐานให้เหมือนกันทุก browser */}
        <CssBaseline />
        {/* reducedMotion="user": ถ้าผู้ใช้ตั้งค่า "ลดการเคลื่อนไหว" ใน OS จะปิด animation ให้เอง */}
        <MotionConfig reducedMotion="user">
          <ToastProvider>
            <App />
          </ToastProvider>
        </MotionConfig>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
