import { useNavigate } from "react-router";
import { useAppDispatch } from "../../app/hooks";
import { api } from "../../services/api";
import { loggedOut } from "./authSlice";
import { useLogoutMutation } from "./authApi";

// hook สำหรับปุ่ม logout
export function useLogout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [logoutRequest, { isLoading }] = useLogoutMutation();

  async function logout() {
    try {
      await logoutRequest().unwrap(); // ให้ server ลบ refresh token + cookie
    } catch {
      // ต่อ server ไม่ได้ก็ยัง logout ฝั่งหน้าเว็บต่อไป
    }
    dispatch(loggedOut()); // ลบ access token ใน memory
    dispatch(api.util.resetApiState()); // ล้าง cache ข้อมูลทั้งหมด (ไม่ให้คนถัดไปเห็นข้อมูลเก่า)
    navigate("/login", { replace: true });
  }

  return { logout, isLoading };
}
