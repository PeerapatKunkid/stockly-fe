import { api } from "../../services/api";
import type { TermsDocument, User } from "../../types/auth";

export const termsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // เนื้อหาข้อกำหนดเวอร์ชันล่าสุด
    getTerms: builder.query<TermsDocument, void>({
      query: () => "/terms",
    }),
    // ส่งเวอร์ชันที่ผู้ใช้อ่านไปด้วย ถ้าระหว่างนั้นมีเวอร์ชันใหม่ หลังบ้านจะตอบ 409
    acceptTerms: builder.mutation<User, number>({
      query: (version) => ({ url: "/auth/accept-terms", method: "POST", body: { version } }),
    }),
  }),
});

export const { useGetTermsQuery, useAcceptTermsMutation } = termsApi;
