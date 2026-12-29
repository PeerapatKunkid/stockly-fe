import { alpha, createTheme } from "@mui/material/styles";

// ธีมสีเขียว สไตล์ minimal
// แนวคิด: พื้นขาว / เทาอ่อน, ใช้เส้นขอบบางแทนเงา, ใช้สีเขียวเฉพาะจุดที่สำคัญ
const green = "#16a34a";
const border = "#e7ebe8";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: green, dark: "#15803d", light: "#4ade80", contrastText: "#fff" },
    success: { main: green },
    background: { default: "#f7f9f8", paper: "#ffffff" },
    text: { primary: "#111827", secondary: "#6b7280" },
    divider: border,
  },
  shape: { borderRadius: 10 },
  typography: {
    // Supermarket ประกาศไว้ใน src/fonts.css, ถ้าโหลดไม่ได้จะใช้ Noto Sans Thai แทน
    fontFamily: "'Supermarket', 'Noto Sans Thai', system-ui, sans-serif",
    fontSize: 16, // ตัวอักษรไทยต้องใหญ่กว่าอังกฤษนิดหน่อยถึงจะอ่านสบาย (ค่าเริ่มต้นของ MUI = 14)
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 }, // ปุ่มไม่ต้องตัวพิมพ์ใหญ่ทั้งหมด
  },
  // ปรับค่าเริ่มต้นของ component ทั้งแอปที่นี่ที่เดียว
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true }, // ปุ่มแบน ไม่มีเงา
      styleOverrides: { root: { borderRadius: 8, paddingInline: 16 } },
    },
    MuiCard: {
      defaultProps: { variant: "outlined" }, // การ์ดใช้เส้นขอบแทนเงา
      styleOverrides: { root: { borderColor: border, borderRadius: 14 } },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: "inherit" },
      styleOverrides: { root: { backgroundColor: "#fff", borderBottom: `1px solid ${border}` } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 8, backgroundColor: "#fff" },
        notchedOutline: { borderColor: border },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: border },
        // หัวตาราง: ตัวเล็ก สีเทา ตัวพิมพ์ใหญ่
        head: {
          color: "#6b7280",
          fontSize: "0.85rem",
          fontWeight: 600,
          backgroundColor: "#fafbfa",
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          "&:last-child td": { borderBottom: 0 },
          "&.MuiTableRow-hover:hover": { backgroundColor: alpha(green, 0.03) },
        },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 500, borderRadius: 6 } },
    },
  },
});
