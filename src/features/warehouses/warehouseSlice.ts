import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export const ACTIVE_WAREHOUSE_KEY = "stockly.activeWarehouseId";

type WarehouseState = {
  activeId: number | null; // null = ยังไม่ได้เลือก (ใช้คลังแรกไปก่อน)
};

function loadActiveId(): number | null {
  const saved = Number(globalThis.localStorage?.getItem(ACTIVE_WAREHOUSE_KEY));
  return Number.isInteger(saved) && saved > 0 ? saved : null;
}

const warehouseSlice = createSlice({
  name: "warehouse",
  initialState: (): WarehouseState => ({ activeId: loadActiveId() }),
  reducers: {
    warehouseSelected(state, action: PayloadAction<number>) {
      state.activeId = action.payload;
    },
  },
});

export const { warehouseSelected } = warehouseSlice.actions;
export default warehouseSlice.reducer;
