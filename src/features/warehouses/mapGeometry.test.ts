import { describe, expect, it } from "vitest";
import data from "./data/bangkok-districts.json";
import { countByDistrict, polygonCentroid, projectDistricts, type DistrictCollection } from "./mapGeometry";

describe("polygonCentroid", () => {
  it("จุดศูนย์กลางของสี่เหลี่ยมจัตุรัส", () => {
    expect(polygonCentroid([[0, 0], [2, 0], [2, 2], [0, 2]])).toEqual([1, 1]);
  });
  it("ไม่สนทิศทางการวนของจุด", () => {
    expect(polygonCentroid([[0, 0], [0, 2], [2, 2], [2, 0]])).toEqual([1, 1]);
  });
});

describe("projectDistricts (ข้อมูลจริง 50 เขต)", () => {
  const districts = projectDistricts((data as DistrictCollection).features, 10);

  it("มีครบ 50 เขต และชื่อไม่ซ้ำ", () => {
    expect(districts).toHaveLength(50);
    expect(new Set(districts.map((d) => d.name)).size).toBe(50);
  });

  it("ทุกจุดอยู่ในกรอบขนาด 10 หน่วย รอบจุด (0,0)", () => {
    for (const d of districts)
      for (const ring of d.rings)
        for (const [x, y] of ring) {
          expect(Math.abs(x)).toBeLessThanOrEqual(5.0001);
          expect(Math.abs(y)).toBeLessThanOrEqual(5.0001);
        }
  });

  it("เขตตะวันออก (ลาดกระบัง) อยู่ขวาของเขตตะวันตก (ทวีวัฒนา)", () => {
    const east = districts.find((d) => d.name === "ลาดกระบัง")!;
    const west = districts.find((d) => d.name === "ทวีวัฒนา")!;
    expect(east.centroid[0]).toBeGreaterThan(west.centroid[0]);
  });

  it("มีเครดิต OpenStreetMap ติดมากับข้อมูล", () => {
    expect((data as DistrictCollection).attribution).toContain("OpenStreetMap");
  });
});

describe("countByDistrict", () => {
  it("นับจำนวนคลังต่อเขต", () => {
    const counts = countByDistrict([{ district: "บางรัก" }, { district: "บางรัก" }, { district: "จตุจักร" }]);
    expect(counts.get("บางรัก")).toBe(2);
    expect(counts.get("จตุจักร")).toBe(1);
    expect(counts.get("ดินแดง")).toBeUndefined();
  });
});
