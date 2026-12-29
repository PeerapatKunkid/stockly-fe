import { describe, expect, it } from "vitest";
import type { StockMovement } from "../../types/item";
import { dayLabel, groupByDay, isOutgoing, sumInOut } from "./historyUtils";

function movement(overrides: Partial<StockMovement>): StockMovement {
  return {
    id: 1,
    warehouseId: 1,
    itemId: 1,
    itemName: "Box",
    type: "in",
    quantity: 1,
    balanceAfter: 1,
    note: "",
    userName: "Admin",
    refWarehouseName: null,
    createdAt: "2026-12-29T10:00:00",
    ...overrides,
  };
}

const now = new Date("2026-12-29T12:00:00");

describe("isOutgoing / sumInOut", () => {
  it("เบิกออกและโอนออก = ของออก ที่เหลือ = ของเข้า", () => {
    expect(isOutgoing("out")).toBe(true);
    expect(isOutgoing("transfer_out")).toBe(true);
    expect(isOutgoing("transfer_in")).toBe(false);
    expect(isOutgoing("initial")).toBe(false);
  });

  it("รวมยอดเข้า/ออกถูกต้อง", () => {
    const list = [
      movement({ type: "initial", quantity: 100 }),
      movement({ type: "in", quantity: 20 }),
      movement({ type: "transfer_in", quantity: 5 }),
      movement({ type: "out", quantity: 7 }),
      movement({ type: "transfer_out", quantity: 3 }),
    ];
    expect(sumInOut(list)).toEqual({ totalIn: 125, totalOut: 10 });
    expect(sumInOut([])).toEqual({ totalIn: 0, totalOut: 0 });
  });
});

describe("dayLabel", () => {
  it("วันนี้ / เมื่อวาน / วันที่", () => {
    expect(dayLabel(new Date("2026-12-29T01:00:00"), now)).toBe("วันนี้");
    expect(dayLabel(new Date("2026-12-28T23:59:00"), now)).toBe("เมื่อวาน");
    expect(dayLabel(new Date("2026-12-20T10:00:00"), now)).toContain("ธันวาคม");
  });
});

describe("groupByDay", () => {
  it("จัดกลุ่มรายการที่อยู่วันเดียวกันไว้ด้วยกัน ตามลำดับเดิม", () => {
    const groups = groupByDay(
      [
        movement({ id: 3, createdAt: "2026-12-29T11:00:00" }),
        movement({ id: 2, createdAt: "2026-12-29T09:00:00" }),
        movement({ id: 1, createdAt: "2026-12-28T09:00:00" }),
      ],
      now,
    );
    expect(groups.map((g) => g.label)).toEqual(["วันนี้", "เมื่อวาน"]);
    expect(groups[0].items.map((m) => m.id)).toEqual([3, 2]);
    expect(groups[1].items.map((m) => m.id)).toEqual([1]);
  });
});
