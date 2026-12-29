import { describe, expect, it } from "vitest";
import { makeStore } from "../../app/store";
import reducer, { ACTIVE_WAREHOUSE_KEY, warehouseSelected } from "./warehouseSlice";

describe("warehouseSlice", () => {
  it("ยังไม่เคยเลือก -> null", () => {
    expect(reducer(undefined, { type: "init" }).activeId).toBeNull();
  });

  it("อ่านค่าที่เคยเลือกไว้จาก localStorage", () => {
    localStorage.setItem(ACTIVE_WAREHOUSE_KEY, "7");
    expect(reducer(undefined, { type: "init" }).activeId).toBe(7);
  });

  it("ค่าใน localStorage เพี้ยน -> ไม่ใช้", () => {
    localStorage.setItem(ACTIVE_WAREHOUSE_KEY, "abc");
    expect(reducer(undefined, { type: "init" }).activeId).toBeNull();
  });

  it("เลือกคลัง -> เปลี่ยน activeId", () => {
    expect(reducer({ activeId: 1 }, warehouseSelected(3)).activeId).toBe(3);
  });

  it("store ใหม่ใช้ค่าเริ่มต้นจาก localStorage", () => {
    localStorage.setItem(ACTIVE_WAREHOUSE_KEY, "2");
    expect(makeStore().getState().warehouse.activeId).toBe(2);
  });
});

describe("บันทึกคลังที่เลือกลง localStorage", () => {
  it("store หลักของแอปจำค่าที่เลือกล่าสุดไว้", async () => {
    const { store } = await import("../../app/store");
    store.dispatch(warehouseSelected(5));
    expect(localStorage.getItem(ACTIVE_WAREHOUSE_KEY)).toBe("5");
  });
});
