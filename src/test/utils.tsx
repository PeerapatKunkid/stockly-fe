import type { ReactElement, ReactNode } from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { ThemeProvider } from "@mui/material";
import { MotionConfig } from "motion/react";
import { makeStore, type AppStore, type RootState } from "../app/store";
import { theme } from "../theme";
import { ToastProvider } from "../components/toast/ToastProvider";
import type { Item } from "../types/item";
import type { Warehouse } from "../types/warehouse";
import type { User } from "../types/auth";

type Options = {
  preloadedState?: Partial<RootState>;
  store?: AppStore;
  route?: string;
};

// render component พร้อม provider ครบเหมือนในแอปจริง (Redux, ธีม, toast, router)
// แต่ละ test ได้ store ใหม่ของตัวเอง ไม่ปนกัน
export function renderWithProviders(ui: ReactElement, { preloadedState, store = makeStore(preloadedState), route = "/" }: Options = {}) {
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          {/* ปิด animation ใน test: ผลลัพธ์แน่นอน ไม่ต้องรอ */}
          <MotionConfig reducedMotion="always">
            <ToastProvider>
              <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
            </ToastProvider>
          </MotionConfig>
        </ThemeProvider>
      </Provider>
    );
  }
  return { store, ...render(ui, { wrapper: Wrapper }) };
}

// ---------- ข้อมูลตัวอย่าง ----------

export const testUser: User = { id: 1, username: "admin", name: "Admin", termsAccepted: true };

export const authed = (user: User = testUser): Partial<RootState> => ({
  auth: { accessToken: "token", user, status: "authenticated" },
});

export function makeItem(overrides: Partial<Item> = {}): Item {
  return {
    id: 1,
    warehouseId: 1,
    name: "Cardboard box",
    sku: "PKG-BOX-01",
    category: "บรรจุภัณฑ์",
    quantity: 10,
    minStock: 5,
    imageUrl: null,
    modelUrl: null,
    modelShape: "box",
    ...overrides,
  };
}

export function makeWarehouse(overrides: Partial<Warehouse> = {}): Warehouse {
  return {
    id: 1,
    name: "คลังหลัก",
    district: "บางรัก",
    districtEn: "Bang Rak",
    address: "",
    createdAt: "2026-12-01T00:00:00Z",
    itemCount: 3,
    totalQuantity: 100,
    lowStockCount: 0,
    ...overrides,
  };
}
