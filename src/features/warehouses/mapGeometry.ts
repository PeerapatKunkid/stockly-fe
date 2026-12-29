// แปลงพิกัดลองจิจูด/ละติจูดของเขตต่างๆ เป็นพิกัด x/y บนฉาก 3D (ไม่มี three.js ในไฟล์นี้ -> unit test ง่าย)

export type Ring = [number, number][]; // [lon, lat][]
export type DistrictFeature = {
  type: "Feature";
  properties: { name: string; nameEn: string };
  geometry: { type: "Polygon"; coordinates: Ring[] };
};
export type DistrictCollection = { type: "FeatureCollection"; attribution: string; features: DistrictFeature[] };

export type ProjectedDistrict = {
  name: string;
  nameEn: string;
  rings: [number, number][][]; // วงแรก = ขอบนอก, ที่เหลือ = รู
  centroid: [number, number];
};

// ขอบเขตรวมของทุกเขต
export function bounds(features: DistrictFeature[]) {
  let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
  for (const f of features)
    for (const ring of f.geometry.coordinates)
      for (const [lon, lat] of ring) {
        minLon = Math.min(minLon, lon);
        maxLon = Math.max(maxLon, lon);
        minLat = Math.min(minLat, lat);
        maxLat = Math.max(maxLat, lat);
      }
  return { minLon, maxLon, minLat, maxLat };
}

// จุดศูนย์ถ่วงของรูปหลายเหลี่ยม (สูตร shoelace) ใช้วางหมุดตรงกลางเขต
export function polygonCentroid(ring: [number, number][]): [number, number] {
  let area = 0, cx = 0, cy = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x0, y0] = ring[j];
    const [x1, y1] = ring[i];
    const cross = x0 * y1 - x1 * y0;
    area += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }
  if (area === 0) return ring[0] ?? [0, 0];
  return [cx / (3 * area), cy / (3 * area)];
}

// ฉายพิกัดแบบง่าย (equirectangular): กรุงเทพฯ เล็กมาก ใช้แค่นี้ก็พอ ไม่ต้องใช้ library แผนที่
// - ย้ายจุดกึ่งกลางกรุงเทพฯ มาไว้ที่ (0,0)
// - ลองจิจูดคูณ cos(ละติจูด) ให้สัดส่วนกว้าง/สูงไม่เพี้ยน
// - ย่อให้ด้านที่กว้างที่สุดยาว size หน่วย
export function projectDistricts(features: DistrictFeature[], size = 10): ProjectedDistrict[] {
  const b = bounds(features);
  const midLon = (b.minLon + b.maxLon) / 2;
  const midLat = (b.minLat + b.maxLat) / 2;
  const kx = Math.cos((midLat * Math.PI) / 180);
  const scale = size / Math.max((b.maxLon - b.minLon) * kx, b.maxLat - b.minLat);
  const project = ([lon, lat]: [number, number]): [number, number] => [(lon - midLon) * kx * scale, (lat - midLat) * scale];

  return features.map((f) => {
    const rings = f.geometry.coordinates.map((ring) => ring.map(project));
    return { name: f.properties.name, nameEn: f.properties.nameEn, rings, centroid: polygonCentroid(rings[0]) };
  });
}

// นับจำนวนคลังในแต่ละเขต
export function countByDistrict(warehouses: { district: string }[]) {
  const counts = new Map<string, number>();
  for (const w of warehouses) counts.set(w.district, (counts.get(w.district) ?? 0) + 1);
  return counts;
}
