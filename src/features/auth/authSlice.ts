import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthResponse, User } from "../../types/auth";
import { refreshAccessToken } from "../../services/refreshAccessToken";

// สถานะ login
// - "checking"      เพิ่งเปิดเว็บ กำลังเช็คว่ายัง login ค้างอยู่ไหม (มี refresh cookie หรือเปล่า)
// - "authenticated" login แล้ว
// - "guest"         ยังไม่ login
type AuthStatus = "checking" | "authenticated" | "guest";

type AuthState = {
  // access token เก็บใน memory (Redux) เท่านั้น ไม่เก็บใน localStorage
  // เพราะ localStorage โดน script แปลกปลอม (XSS) อ่านได้ ส่วน memory หายเมื่อปิดแท็บ
  // กด refresh หน้าแล้ว token หาย ไม่เป็นไร เดี๋ยว restoreSession ขอใบใหม่จาก refresh cookie ให้
  accessToken: string | null;
  user: User | null;
  status: AuthStatus;
};

const initialState: AuthState = {
  accessToken: null,
  user: null,
  status: "checking",
};

// เรียกตอนเปิดเว็บ: ลองใช้ refresh cookie ขอ access token ใหม่
// สำเร็จ = ยัง login ค้างอยู่, ไม่สำเร็จ = ต้อง login ใหม่
export const restoreSession = createAsyncThunk("auth/restoreSession", () => refreshAccessToken());

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // ได้ token มาใหม่ (จาก login หรือ refresh)
    credentialsReceived(state, action: PayloadAction<AuthResponse>) {
      state.accessToken = action.payload.accessToken;
      state.user = action.payload.user;
      state.status = "authenticated";
    },
    // อัปเดตข้อมูลผู้ใช้ (เช่น หลังกดยอมรับข้อกำหนด termsAccepted จะเป็น true)
    userUpdated(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    // หลังบ้านตอบ 403 "terms not accepted" (เช่น มีข้อกำหนดเวอร์ชันใหม่) -> พาไปหน้าข้อกำหนด
    termsRequired(state) {
      if (state.user) state.user.termsAccepted = false;
    },
    // ออกจากระบบ / token ใช้ไม่ได้แล้ว
    loggedOut(state) {
      state.accessToken = null;
      state.user = null;
      state.status = "guest";
    },
  },
  extraReducers: (builder) => {
    builder.addCase(restoreSession.fulfilled, (state, action) => {
      if (action.payload) {
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
        state.status = "authenticated";
      } else {
        state.status = "guest";
      }
    });
  },
});

export const { credentialsReceived, userUpdated, termsRequired, loggedOut } = authSlice.actions;
export default authSlice.reducer;
