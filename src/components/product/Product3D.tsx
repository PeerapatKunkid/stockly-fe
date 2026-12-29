import { Component, Suspense, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, type ThreeElements } from "@react-three/fiber";
import {
  Center,
  ContactShadows,
  Environment,
  Float,
  Html,
  Lightformer,
  OrbitControls,
  RoundedBox,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import * as THREE from "three";
import type { Item } from "../../types/item";
import { itemHue } from "./shapes";

// ตัวแสดงสินค้าแบบ 3D (หมุนได้ด้วยเมาส์/นิ้ว, ซูมด้วย scroll)
//
// - มีไฟล์ .glb (item.modelUrl) -> โหลดโมเดลนั้นมาแสดง
// - ไม่มี -> "สร้าง" โมเดลจากรูปทรง (item.modelShape) แล้วเอารูปสินค้ามาแปะเป็นฉลาก
//   ทุกสินค้าเลยมี 3D เสมอ ไม่ต้องหาไฟล์โมเดลมาเอง
//
// three.js = library วาด 3D บน <canvas> ด้วย WebGL
// @react-three/fiber = เขียน three.js แบบ JSX (<mesh> แทน new THREE.Mesh())
// @react-three/drei = ชุด component สำเร็จรูป (กล้องหมุน, เงา, โหลดโมเดล)

type Props = { item: Item; height?: number | string };

// ---------- ตัวช่วย ----------

// ขนาดฉลากแบบ "contain": รูปไม่ยืดเบี้ยว และไม่เกินพื้นที่ maxW x maxH
function fitContain(texture: THREE.Texture, maxW: number, maxH: number): [number, number] {
  const img = texture.image as { width: number; height: number } | undefined;
  const aspect = img ? img.width / img.height : 1;
  return aspect > maxW / maxH ? [maxW, maxW / aspect] : [maxH * aspect, maxH];
}

// ฉลากโค้งรอบทรงกระบอก: คำนวณมุมให้รูปไม่ยืด (ความยาวส่วนโค้ง = ความสูง x อัตราส่วนรูป)
function wrapAngle(texture: THREE.Texture, radius: number, height: number) {
  const img = texture.image as { width: number; height: number } | undefined;
  const aspect = img ? img.width / img.height : 1;
  return Math.min(Math.PI * 2, (height * aspect) / radius);
}

const hsl = (h: number, s: number, l: number) => new THREE.Color().setHSL(h / 360, s / 100, l / 100);

// ฉลากแบน: มีรูป = แปะรูป, ไม่มีรูป = สติกเกอร์ขาวคาดเขียว
function FlatLabel({ texture, maxW, maxH, ...props }: { texture: THREE.Texture | null; maxW: number; maxH: number } & ThreeElements["group"]) {
  if (!texture) {
    return (
      <group {...props}>
        <mesh>
          <planeGeometry args={[maxW * 0.75, maxH * 0.55]} />
          <meshStandardMaterial color="#ffffff" roughness={0.6} />
        </mesh>
        <mesh position={[0, maxH * 0.12, 0.001]}>
          <planeGeometry args={[maxW * 0.75, maxH * 0.12]} />
          <meshStandardMaterial color="#16a34a" roughness={0.5} />
        </mesh>
      </group>
    );
  }
  const [w, h] = fitContain(texture, maxW, maxH);
  return (
    <group {...props}>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={texture} roughness={0.45} />
      </mesh>
    </group>
  );
}

// ฉลากโค้ง (ใช้กับ ม้วน / ขวด / กระป๋อง)
function WrapLabel({ texture, radius, height, y = 0, fallback }: { texture: THREE.Texture | null; radius: number; height: number; y?: number; fallback: THREE.Color }) {
  const theta = texture ? wrapAngle(texture, radius, height) : Math.PI * 2;
  return (
    <mesh position={[0, y, 0]}>
      {/* thetaStart = -theta/2 -> ตรงกลางฉลากหันมาทางกล้อง (แกน +z) */}
      <cylinderGeometry args={[radius, radius, height, 64, 1, true, -theta / 2, theta]} />
      {texture ? <meshStandardMaterial map={texture} roughness={0.4} side={THREE.DoubleSide} /> : <meshStandardMaterial color={fallback} roughness={0.5} />}
    </mesh>
  );
}

// ---------- รูปทรงต่างๆ (หน่วยประมาณ 1 = ความกว้างของสินค้า) ----------

type ShapeProps = { texture: THREE.Texture | null; hue: number };

// กล่องลัง + เทปปิดฝา
function BoxShape({ texture }: ShapeProps) {
  return (
    <group>
      <RoundedBox args={[1.5, 1.1, 1.1]} radius={0.05} smoothness={4} castShadow>
        <meshStandardMaterial color="#c8955c" roughness={0.85} />
      </RoundedBox>
      <mesh position={[0, 0.552, 0]}>
        <boxGeometry args={[1.52, 0.008, 0.28]} />
        <meshStandardMaterial color="#e8cc9a" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.43, 0.552]}>
        <boxGeometry args={[0.28, 0.25, 0.008]} />
        <meshStandardMaterial color="#e8cc9a" roughness={0.3} />
      </mesh>
      <FlatLabel texture={texture} maxW={1.05} maxH={0.62} position={[0, -0.08, 0.553]} />
    </group>
  );
}

// ม้วนเทป: วงแหวน (LatheGeometry = หมุนรูปตัดรอบแกน เหมือนปั้นดินบนแป้นหมุน)
function RollShape({ texture, hue }: ShapeProps) {
  const tape = useMemo(
    () => new THREE.LatheGeometry([new THREE.Vector2(0.42, -0.22), new THREE.Vector2(0.72, -0.22), new THREE.Vector2(0.72, 0.22), new THREE.Vector2(0.42, 0.22), new THREE.Vector2(0.42, -0.22)], 72),
    [],
  );
  const core = useMemo(
    () => new THREE.LatheGeometry([new THREE.Vector2(0.35, -0.23), new THREE.Vector2(0.42, -0.23), new THREE.Vector2(0.42, 0.23), new THREE.Vector2(0.35, 0.23), new THREE.Vector2(0.35, -0.23)], 72),
    [],
  );
  return (
    <group rotation={[0.25, 0, 0]}>
      <mesh geometry={tape} castShadow>
        <meshPhysicalMaterial color={hsl(hue, 70, 62)} roughness={0.25} clearcoat={1} clearcoatRoughness={0.15} />
      </mesh>
      <mesh geometry={core}>
        <meshStandardMaterial color="#b5844f" roughness={0.9} />
      </mesh>
      {texture && <WrapLabel texture={texture} radius={0.722} height={0.36} fallback={hsl(hue, 70, 62)} />}
    </group>
  );
}

// แผ่นบับเบิล: แผ่นใส + เม็ดฟองเรียงเป็นตาราง (instancedMesh = วาดเม็ดเดียวซ้ำหลายร้อยครั้งในรอบเดียว เร็วมาก)
function SheetShape({ texture }: ShapeProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const cols = 11;
  const rows = 8;
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        m.makeTranslation(-0.75 + c * 0.15, -0.53 + r * 0.15, 0);
        ref.current?.setMatrixAt(i++, m);
      }
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group rotation={[-0.75, 0, 0.12]}>
      <mesh castShadow>
        <boxGeometry args={[1.7, 1.25, 0.01]} />
        <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.55} roughness={0.1} clearcoat={1} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, cols * rows]} scale={[1, 1, 0.55]}>
        <sphereGeometry args={[0.062, 16, 12]} />
        <meshPhysicalMaterial color="#f0f9ff" transparent opacity={0.7} roughness={0.05} clearcoat={1} />
      </instancedMesh>
      <FlatLabel texture={texture} maxW={0.62} maxH={0.46} position={[0.42, 0.3, 0.05]} />
    </group>
  );
}

// ขวด: รูปตัดด้านข้างหมุนรอบแกน
function BottleShape({ texture, hue }: ShapeProps) {
  const body = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          [0, -0.8],
          [0.36, -0.8],
          [0.42, -0.72],
          [0.42, 0.2],
          [0.36, 0.38],
          [0.17, 0.56],
          [0.15, 0.76],
          [0, 0.76],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        64,
      ),
    [],
  );
  return (
    <group>
      <mesh geometry={body} castShadow>
        <meshPhysicalMaterial color={hsl(hue, 55, 42)} transparent opacity={0.88} roughness={0.08} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0.83, 0]}>
        <cylinderGeometry args={[0.165, 0.165, 0.16, 32]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      <WrapLabel texture={texture} radius={0.425} height={0.55} y={-0.25} fallback={new THREE.Color("#ffffff")} />
    </group>
  );
}

// กระป๋อง: ทรงกระบอกโลหะ + ขอบบนล่าง
function CanShape({ texture, hue }: ShapeProps) {
  return (
    <group>
      <mesh castShadow>
        <cylinderGeometry args={[0.45, 0.45, 1.15, 64]} />
        <meshStandardMaterial color={hsl(hue, 70, 48)} metalness={0.85} roughness={0.25} />
      </mesh>
      {[0.585, -0.585].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.43, 0.025, 12, 64]} />
          <meshStandardMaterial color="#cbd5e1" metalness={1} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 0.58, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.43, 48]} />
        <meshStandardMaterial color="#e2e8f0" metalness={1} roughness={0.3} />
      </mesh>
      {texture && <WrapLabel texture={texture} radius={0.452} height={0.8} fallback={hsl(hue, 70, 48)} />}
    </group>
  );
}

// ถุงขนม: กล่องมนแบนๆ ผิวฟอยล์ + รอยหยักบนล่าง
function BagShape({ texture, hue }: ShapeProps) {
  return (
    <group>
      <RoundedBox args={[1.05, 1.4, 0.32]} radius={0.14} smoothness={6} castShadow>
        <meshStandardMaterial color={hsl(hue, 65, 55)} metalness={0.35} roughness={0.3} />
      </RoundedBox>
      {[0.72, -0.72].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[1.08, 0.09, 0.08]} />
          <meshStandardMaterial color={hsl(hue, 65, 70)} metalness={0.4} roughness={0.3} />
        </mesh>
      ))}
      <FlatLabel texture={texture} maxW={0.8} maxH={0.85} position={[0, 0, 0.165]} />
    </group>
  );
}

const shapes = { box: BoxShape, roll: RollShape, sheet: SheetShape, bottle: BottleShape, can: CanShape, bag: BagShape };

// โหลดรูปเป็น texture ก่อน แล้วค่อยส่งให้รูปทรง (hook ต้องเรียกทุกครั้ง เลยแยกเป็น component)
function ShapeWithImage({ item, url }: { item: Item; url: string }) {
  const texture = useTexture(url, (t) => {
    const tex = Array.isArray(t) ? t[0] : t;
    tex.colorSpace = THREE.SRGBColorSpace; // สีตรงกับรูปจริง (ไม่ซีด)
    tex.anisotropy = 8; // คมขึ้นตอนมองเอียงๆ
  });
  const Shape = shapes[item.modelShape];
  return <Shape texture={texture} hue={itemHue(item.id)} />;
}

function ProceduralModel({ item }: { item: Item }) {
  if (item.imageUrl) return <ShapeWithImage item={item} url={item.imageUrl} />;
  const Shape = shapes[item.modelShape];
  return <Shape texture={null} hue={itemHue(item.id)} />;
}

// โมเดล .glb ที่อัปโหลด: ย่อ/ขยายให้ด้านที่ยาวที่สุดยาว 1.3 หน่วย ไม่ว่าไฟล์จะทำมาใหญ่หรือเล็กแค่ไหน
// (แต่ละโปรแกรม 3D ใช้หน่วยไม่เท่ากัน บางไฟล์กว้าง 0.01 บางไฟล์กว้าง 500)
function GlbModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const { model, scale } = useMemo(() => {
    const model = scene.clone(true); // clone: เปิดหลายที่พร้อมกันได้
    model.traverse((obj) => {
      // ไฟล์บางไฟล์ไม่มี normal (ทิศของผิว) -> แสงจะแบนเหมือนกระดาษ คำนวณให้
      if (obj instanceof THREE.Mesh && !obj.geometry.attributes.normal) obj.geometry.computeVertexNormals();
      if (obj instanceof THREE.Mesh) obj.castShadow = true;
    });
    const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    return { model, scale: 1.3 / Math.max(size.x, size.y, size.z, 0.0001) };
  }, [scene]);
  return (
    <group scale={scale}>
      {/* Center = เลื่อนโมเดลให้จุดกึ่งกลางอยู่ที่ 0,0,0 (หมุนรอบตัวเอง ไม่แกว่งออกข้าง) */}
      <Center>
        <primitive object={model} />
      </Center>
    </group>
  );
}

// โหลด .glb ไม่สำเร็จ (ไฟล์เสีย) -> กลับไปใช้โมเดลที่สร้างจากรูปทรงแทน
class ModelErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

// ตอนเปิด: โมเดลขยายจาก 0 แบบเด้งๆ, hover: ขยายนิดหน่อย
function PopIn({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    const target = hovered ? 1.08 : 1;
    // lerp = ขยับเข้าหาค่าเป้าหมายทีละนิดทุกเฟรม (ได้ animation นุ่มๆ)
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, target, 1 - Math.pow(0.001, delta)));
  });
  return (
    <group ref={ref} scale={0} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
      {children}
    </group>
  );
}

function Loading() {
  return (
    <Html center>
      <div style={{ width: 36, height: 36, borderRadius: "50%", border: "3px solid #bbf7d0", borderTopColor: "#16a34a", animation: "spin 0.8s linear infinite" }} />
    </Html>
  );
}

export default function Product3D({ item, height = 340 }: Props) {
  const procedural = <ProceduralModel item={item} />;
  return (
    <div style={{ height, cursor: "grab", touchAction: "none" }} aria-label={`โมเดล 3D ของ ${item.name} (ลากเพื่อหมุน)`} role="img">
      <Canvas camera={{ position: [0, 0.7, 3.4], fov: 38 }} dpr={[1, 2]} shadows>
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 5, 4]} intensity={1.5} castShadow />
        {/* แสงสะท้อนบนผิวมันวาว: สร้างจากแผ่นไฟในโค้ด (ไม่ต้องโหลดไฟล์ HDR จากเน็ต) */}
        <Environment resolution={256}>
          <Lightformer intensity={2} position={[0, 4, 2]} scale={[6, 1, 1]} />
          <Lightformer intensity={1.2} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} color="#bbf7d0" />
          <Lightformer intensity={1} position={[4, 0, 2]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
        </Environment>

        <Suspense fallback={<Loading />}>
          <Float speed={2} rotationIntensity={0.35} floatIntensity={0.6}>
            <PopIn>
              {item.modelUrl ? (
                <ModelErrorBoundary key={item.modelUrl} fallback={procedural}>
                  <GlbModel url={item.modelUrl} />
                </ModelErrorBoundary>
              ) : (
                procedural
              )}
            </PopIn>
          </Float>
        </Suspense>

        {/* เงานุ่มๆ ใต้สินค้า */}
        <ContactShadows position={[0, -1.05, 0]} opacity={0.35} blur={2.6} scale={6} far={2.5} />
        {/* ลากหมุน / scroll ซูม / หมุนเองช้าๆ ตอนไม่ได้แตะ */}
        <OrbitControls makeDefault autoRotate autoRotateSpeed={1.4} enablePan={false} minDistance={2.2} maxDistance={6} />
      </Canvas>
    </div>
  );
}
