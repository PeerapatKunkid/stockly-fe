import { api } from "../../services/api";
import type { AuthResponse, LoginRequest } from "../../types/auth";

// endpoint เกี่ยวกับ login (เพิ่มเข้าไปใน api กลาง)
export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
    logout: builder.mutation<void, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
    }),
  }),
});

export const { useLoginMutation, useLogoutMutation } = authApi;
