// ต้องตรงกับ struct User ใน stockly-be/auth.go
export type User = {
  id: number;
  username: string;
  name: string;
  termsAccepted: boolean; // ยอมรับข้อกำหนดเวอร์ชันล่าสุดแล้วหรือยัง
};

// body ที่ส่งไป POST /api/auth/login
export type LoginRequest = {
  username: string;
  password: string;
};

// สิ่งที่ได้กลับมาจาก login และ refresh
// (refresh token ไม่อยู่ในนี้ เพราะ server ใส่ไว้ใน httpOnly cookie ซึ่ง JS มองไม่เห็น)
export type AuthResponse = {
  accessToken: string;
  user: User;
};

// เนื้อหาข้อกำหนด (GET /api/terms)
export type TermsDocument = {
  version: number;
  updatedAt: string;
  sections: { title: string; body: string }[];
};
