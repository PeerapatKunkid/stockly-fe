import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import type { RootState } from "../app/store";
import { credentialsReceived, loggedOut, termsRequired } from "../features/auth/authSlice";
import { refreshAccessToken } from "./refreshAccessToken";

// ตัวยิง request พื้นฐาน: ทุก request ขึ้นต้นด้วย /api (Vite proxy ส่งต่อไป Go :8080)
const rawBaseQuery = fetchBaseQuery({
  baseUrl: "/api",
  // แนบ access token ไปกับทุก request อัตโนมัติ
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

// ห่อ rawBaseQuery อีกชั้น เพื่อจัดการตอน access token หมดอายุ
//
//   1. ยิง request ปกติ
//   2. ถ้าได้ 401 (token หมดอายุ) -> ไปขอ token ใหม่ที่ /api/auth/refresh
//   3. ได้ token ใหม่ -> เก็บลง store แล้วยิง request เดิมซ้ำ (ผู้ใช้ไม่รู้ตัวเลย)
//   4. ขอไม่ได้ (refresh token หมดอายุด้วย) -> logout -> เด้งไปหน้า login
//   5. ได้ 403 "terms not accepted" -> ยังไม่ได้ยอมรับข้อกำหนด -> RouteGuards พาไปหน้า /terms
export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  // ไม่ต้อง refresh ให้เส้น /auth/* เอง (เช่น login รหัสผิดก็ได้ 401 แต่ไม่ใช่เพราะ token หมดอายุ)
  const url = typeof args === "string" ? args : args.url;
  if (result.error?.status === 401 && !url.startsWith("/auth/")) {
    const auth = await refreshAccessToken();
    if (auth) {
      api.dispatch(credentialsReceived(auth));
      result = await rawBaseQuery(args, api, extraOptions); // ลองใหม่ด้วย token ใบใหม่
    } else {
      api.dispatch(loggedOut());
    }
  }

  if (result.error?.status === 403 && (result.error.data as { error?: string } | undefined)?.error === "terms not accepted") {
    api.dispatch(termsRequired());
  }

  return result;
};
