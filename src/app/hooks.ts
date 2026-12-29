import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";

// ใช้ 2 ตัวนี้แทน useDispatch / useSelector จะได้มี type ครบ ไม่ต้องใส่เองทุกครั้ง
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
