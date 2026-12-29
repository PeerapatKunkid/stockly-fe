import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { api } from "../services/api";
import authReducer from "../features/auth/authSlice";
import warehouseReducer, { ACTIVE_WAREHOUSE_KEY } from "../features/warehouses/warehouseSlice";

const rootReducer = combineReducers({
  auth: authReducer, // สถานะ login: token + user
  warehouse: warehouseReducer, // คลังที่กำลังเลือกอยู่
  [api.reducerPath]: api.reducer, // cache ของ RTK Query
});

export type RootState = ReturnType<typeof rootReducer>;

// makeStore = สร้าง store ใหม่ (ใช้ใน unit test ได้ ทุก test จะได้ store สะอาดของตัวเอง)
export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    // middleware ของ RTK Query ทำหน้าที่ยิง request, cache, refetch
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
  });
}

// Redux store กลางของทั้งแอป
export const store = makeStore();

// จำคลังที่เลือกไว้ใน localStorage (เปิดเว็บครั้งหน้าจะได้อยู่คลังเดิม)
// ทำตรงนี้ ไม่ทำใน reducer เพราะ reducer ต้องเป็น pure function (ห้ามมี side effect)
let lastActiveId = store.getState().warehouse.activeId;
store.subscribe(() => {
  const { activeId } = store.getState().warehouse;
  if (activeId !== lastActiveId) {
    lastActiveId = activeId;
    if (activeId === null) localStorage.removeItem(ACTIVE_WAREHOUSE_KEY);
    else localStorage.setItem(ACTIVE_WAREHOUSE_KEY, String(activeId));
  }
});

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
