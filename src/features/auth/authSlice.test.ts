import { describe, expect, it } from "vitest";
import reducer, { credentialsReceived, loggedOut, restoreSession, termsRequired, userUpdated } from "./authSlice";
import { testUser } from "../../test/utils";

const initial = reducer(undefined, { type: "init" });

describe("authSlice", () => {
  it("เริ่มต้น = กำลังเช็ค session", () => {
    expect(initial).toEqual({ accessToken: null, user: null, status: "checking" });
  });

  it("ได้ token -> login แล้ว", () => {
    const state = reducer(initial, credentialsReceived({ accessToken: "abc", user: testUser }));
    expect(state.status).toBe("authenticated");
    expect(state.accessToken).toBe("abc");
    expect(state.user?.username).toBe("admin");
  });

  it("logout -> ล้าง token และผู้ใช้", () => {
    const loggedIn = reducer(initial, credentialsReceived({ accessToken: "abc", user: testUser }));
    expect(reducer(loggedIn, loggedOut())).toEqual({ accessToken: null, user: null, status: "guest" });
  });

  it("หลังบ้านตอบ 403 terms -> termsAccepted เป็น false", () => {
    const loggedIn = reducer(initial, credentialsReceived({ accessToken: "abc", user: testUser }));
    expect(reducer(loggedIn, termsRequired()).user?.termsAccepted).toBe(false);
    // ยังไม่ login ก็ไม่พัง
    expect(reducer(initial, termsRequired()).user).toBeNull();
  });

  it("อัปเดตข้อมูลผู้ใช้", () => {
    const loggedIn = reducer(initial, credentialsReceived({ accessToken: "abc", user: { ...testUser, termsAccepted: false } }));
    expect(reducer(loggedIn, userUpdated(testUser)).user?.termsAccepted).toBe(true);
  });

  it("restoreSession: มี refresh cookie -> login, ไม่มี -> guest", () => {
    const ok = reducer(initial, { type: restoreSession.fulfilled.type, payload: { accessToken: "new", user: testUser } });
    expect(ok.status).toBe("authenticated");
    const none = reducer(initial, { type: restoreSession.fulfilled.type, payload: null });
    expect(none.status).toBe("guest");
  });
});
