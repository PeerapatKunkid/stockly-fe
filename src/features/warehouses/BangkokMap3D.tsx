import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Edges, Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { Warehouse } from "../../types/warehouse";
import data from "./data/bangkok-districts.json";
import { countByDistrict, projectDistricts, type DistrictCollection, type ProjectedDistrict } from "./mapGeometry";

// แผนที่กรุงเทพฯ แบบ 3D มินิมอล
// - แต่ละเขต = รูปหลายเหลี่ยมยกตัวขึ้นมาเป็นแผ่นหนา (extrude)
// - เขตที่มีคลัง = สีเขียว ยกสูงขึ้นตามจำนวนคลัง + มีหมุดลอยอยู่ด้านบน
// - hover = ชื่อเขต, คลิก = เลือกเขต (ใช้ตอนสร้าง/แก้คลัง)
// ไฟล์นี้ถูก lazy load (three.js ใหญ่) หน้าอื่นจะไม่ต้องโหลด

const districts = projectDistricts((data as DistrictCollection).features);

const BASE = 0.12; // ความหนาของเขตที่ไม่มีคลัง
const COLORS = {
  base: "#eef2ef",
  baseHover: "#dcfce7",
  has: "#4ade80",
  hasHover: "#86efac",
  active: "#16a34a", // คลังที่กำลังใช้งาน
  selected: "#fbbf24", // เขตที่เลือกในฟอร์ม
  edge: "#ffffff",
};

type Props = {
  warehouses: Warehouse[];
  activeWarehouseId?: number;
  selectedDistrict?: string; // เขตที่เลือกในฟอร์ม (ไฮไลต์สีเหลือง)
  onSelectDistrict?: (name: string) => void;
  height?: number | string;
};

// สร้าง shape ของ three.js จากพิกัด (วงแรก = ขอบ, ที่เหลือ = รู)
function toShape(d: ProjectedDistrict) {
  const [outer, ...holes] = d.rings;
  const shape = new THREE.Shape(outer.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) shape.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  return shape;
}

function District({
  d,
  count,
  isActive,
  isSelected,
  hovered,
  onHover,
  onSelect,
}: {
  d: ProjectedDistrict;
  count: number;
  isActive: boolean;
  isSelected: boolean;
  hovered: boolean;
  onHover: (name: string | null) => void;
  onSelect?: (name: string) => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  // geometry สร้างครั้งเดียว ความสูงจริงปรับผ่าน scale.z (จะได้ animate ได้ลื่นๆ)
  const geometry = useMemo(() => new THREE.ExtrudeGeometry(toShape(d), { depth: 1, bevelEnabled: false }), [d]);
  const target = BASE + (count > 0 ? 0.3 + Math.min(count, 5) * 0.18 : 0) + (hovered ? 0.08 : 0);

  // ทุกเฟรม: ค่อยๆ ยืดความสูงเข้าหาค่าเป้าหมาย (เขตงอกขึ้นมาตอนเปิดแผนที่ / ตอนเพิ่มคลัง)
  useFrame((_, delta) => {
    const mesh = ref.current;
    if (mesh) mesh.scale.z = THREE.MathUtils.damp(mesh.scale.z, target, 6, delta);
  });

  const color = isSelected ? COLORS.selected : isActive ? COLORS.active : count > 0 ? (hovered ? COLORS.hasHover : COLORS.has) : hovered ? COLORS.baseHover : COLORS.base;

  return (
    <mesh
      ref={ref}
      geometry={geometry}
      scale={[1, 1, 0.001]}
      castShadow
      receiveShadow
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation(); // ไม่ให้เขตที่อยู่ข้างหลังรับ event ด้วย
        onHover(d.name);
        document.body.style.cursor = onSelect ? "pointer" : "default";
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = "";
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect?.(d.name);
      }}
    >
      <meshStandardMaterial color={color} roughness={0.85} metalness={0} />
      {/* เส้นขอบสีขาวบางๆ ให้เห็นแนวเขต */}
      <Edges threshold={20} color={COLORS.edge} />
    </mesh>
  );
}

// หมุดลอยขึ้นลงเหนือเขตที่มีคลัง
function Pin({ d, count, isActive }: { d: ProjectedDistrict; count: number; isActive: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const top = BASE + 0.3 + Math.min(count, 5) * 0.18;
  const phase = useMemo(() => d.centroid[0] * 3, [d]); // แต่ละหมุดเด้งไม่พร้อมกัน
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.z = top + 0.45 + Math.sin(clock.elapsedTime * 2 + phase) * 0.08;
  });
  const color = isActive ? "#15803d" : "#22c55e";
  return (
    <group ref={ref} position={[d.centroid[0], d.centroid[1], top + 0.45]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.18]} castShadow>
        <coneGeometry args={[0.09, 0.28, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh castShadow>
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      {count > 1 && (
        <Html center position={[0, 0, 0.3]} style={{ pointerEvents: "none" }}>
          <div style={{ background: "#fff", color: "#15803d", borderRadius: 99, padding: "0 6px", fontSize: 11, fontWeight: 700, boxShadow: "0 2px 6px rgba(0,0,0,.15)" }}>{count}</div>
        </Html>
      )}
    </group>
  );
}

export default function BangkokMap3D({ warehouses, activeWarehouseId, selectedDistrict, onSelectDistrict, height = 420 }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const counts = useMemo(() => countByDistrict(warehouses), [warehouses]);
  const activeDistrict = warehouses.find((w) => w.id === activeWarehouseId)?.district;
  const hoveredDistrict = districts.find((d) => d.name === hovered);
  const hoveredWarehouses = warehouses.filter((w) => w.district === hovered);

  return (
    <div style={{ position: "relative", height, width: "100%" }}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, -6, 7], fov: 38, up: [0, 0, 1] }}
        onPointerMissed={() => setHovered(null)}
        aria-label="แผนที่ 3 มิติ กรุงเทพมหานคร"
      >
        <ambientLight intensity={1.6} />
        <directionalLight position={[-4, -6, 10]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[6, 4, 5]} intensity={0.6} />

        {districts.map((d) => (
          <District
            key={d.name}
            d={d}
            count={counts.get(d.name) ?? 0}
            isActive={d.name === activeDistrict}
            isSelected={d.name === selectedDistrict}
            hovered={hovered === d.name}
            onHover={setHovered}
            onSelect={onSelectDistrict}
          />
        ))}
        {districts
          .filter((d) => counts.has(d.name))
          .map((d) => (
            <Pin key={d.name} d={d} count={counts.get(d.name)!} isActive={d.name === activeDistrict} />
          ))}

        {/* พื้นรับเงา */}
        <mesh position={[0, 0, -0.01]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <shadowMaterial opacity={0.08} />
        </mesh>

        {/* ป้ายชื่อเขตตอน hover */}
        {hoveredDistrict && (
          <Html position={[hoveredDistrict.centroid[0], hoveredDistrict.centroid[1], 1.6]} center style={{ pointerEvents: "none" }}>
            <div
              style={{
                whiteSpace: "nowrap",
                background: "rgba(17,24,39,0.88)",
                color: "#fff",
                padding: "6px 10px",
                borderRadius: 10,
                fontSize: 13,
                lineHeight: 1.35,
                boxShadow: "0 6px 16px rgba(0,0,0,.2)",
              }}
            >
              <div style={{ fontWeight: 700 }}>เขต{hoveredDistrict.name}</div>
              <div style={{ opacity: 0.7, fontSize: 11 }}>{hoveredDistrict.nameEn}</div>
              {hoveredWarehouses.map((w) => (
                <div key={w.id} style={{ color: "#86efac" }}>
                  ● {w.name}
                </div>
              ))}
            </div>
          </Html>
        )}

        {/* หมุน/ซูมได้ แต่จำกัดมุมไม่ให้มองใต้แผนที่ และไม่ให้ลากแผนที่หลุดจอ */}
        <OrbitControls enablePan={false} minDistance={4} maxDistance={16} minPolarAngle={0.2} maxPolarAngle={1.2} enableDamping />
      </Canvas>
    </div>
  );
}
