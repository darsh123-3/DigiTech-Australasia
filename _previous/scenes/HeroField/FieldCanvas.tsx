import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { seeded } from "~/lib/random";
import { field } from "./field-bus";
import { fragment, vertex } from "./shaders";
import { stalkGeometry } from "./stalk";

const EYE = 1.24; // metres above the ground
const FOV = 40;
const CANOPY = 0.86;
const TIPS = 0.98; // tallest ears
const NEAR = 1.12;
const GRAMS = 2480;

type Props = {
  active: boolean;
  hero: RefObject<HTMLElement | null>;
  readout: RefObject<HTMLSpanElement | null>;
  onReady: () => void;
};

/** The canvas covers only what is below the horizon: its top edge is the horizon line. */
function plantOut(aspect: number, full: number, crop: number, feet: number) {
  const rand = seeded(7);
  const unit = full / 2 / Math.tan((FOV * Math.PI) / 360); // pixels per metre, one metre away
  // The far edge of the wheat is where the letters stand, so the ears just cover their feet.
  const FAR = Math.min(13, Math.max(5, ((EYE - TIPS) * unit) / Math.max(14, feet)));
  const width = crop * aspect;
  const half = (z: number) => ((width / unit) * z) / 2 + 0.35;
  const near: number[][] = [], far: number[][] = [];
  // Evenly by eye rather than by ground: closer rows are thinner on the ground, never bald.
  for (let z = NEAR; z < FAR; ) {
    const step = 0.075 + z * 0.0085;
    const w = half(z);
    const gap = 0.062 + z * 0.0052;
    for (let x = -w; x < w; x += gap) {
      const px = x + (rand() - 0.5) * gap * 1.5, pz = z + (rand() - 0.5) * step * 1.4;
      const row = [px, -pz, 0.8 + rand() * 0.2, rand() * 6.283, (rand() - 0.5) * 0.17, (rand() - 0.5) * 0.17, rand(), rand()];
      (pz < 3.4 ? near : far).push(row);
    }
    z += step;
  }
  return { near, far, unit, FAR };
}

function instanced(base: THREE.BufferGeometry, rows: number[][]) {
  const g = new THREE.InstancedBufferGeometry();
  for (const k of ["position", "normal", "part"]) g.setAttribute(k, base.getAttribute(k));
  const place = new Float32Array(rows.length * 4), grow = new Float32Array(rows.length * 4);
  rows.forEach((r, i) => { place.set(r.slice(0, 4), i * 4); grow.set(r.slice(4), i * 4); });
  g.setAttribute("place", new THREE.InstancedBufferAttribute(place, 4));
  g.setAttribute("grow", new THREE.InstancedBufferAttribute(grow, 4));
  g.instanceCount = rows.length;
  return g;
}

function Wheat({ hero, readout, onReady }: Omit<Props, "active">) {
  const { size, camera, gl } = useThree();
  const full = hero.current?.clientHeight ?? size.height * 2.7;
  const plan = useMemo(() => {
    const row = hero.current?.querySelector<HTMLElement>("[data-row]");
    const feet = row ? row.getBoundingClientRect().top - gl.domElement.getBoundingClientRect().top - parseFloat(getComputedStyle(row).fontSize) * 0.05 : 40;
    return plantOut(size.width / size.height, full, size.height, feet);
  }, [size.width, size.height, full, hero, gl]);
  const parts = useMemo(() => {
    const a = stalkGeometry("near"), b = stalkGeometry("far");
    return { a, b, near: instanced(a, plan.near), far: instanced(b, plan.far) };
  }, [plan]);
  useEffect(() => () => { parts.near.dispose(); parts.far.dispose(); parts.a.dispose(); parts.b.dispose(); }, [parts]);

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uLoad: { value: new THREE.Vector4(0, -5, 0, 0.8) }, uRipple: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 99, 0)) } }),
    [],
  );
  const material = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, side: THREE.DoubleSide }), [uniforms]);
  useEffect(() => () => material.dispose(), [material]);

  // Level camera; the view is cropped so the horizon is the top edge.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = FOV;
    cam.near = 0.3;
    cam.far = 40;
    cam.position.set(0, EYE, 0);
    cam.rotation.set(0, 0, 0);
    cam.aspect = size.width / full;
    cam.setViewOffset(size.width, full, 0, full / 2, size.width, size.height);
    cam.updateProjectionMatrix();
  }, [camera, size, full]);

  const pointer = useRef({ x: 0, z: -5, want: 0 });
  const load = useRef({ x: 0, z: -5, vx: 0, vz: 0, v: 0, amount: 0, shown: "" });
  useEffect(() => {
    const el = hero.current;
    if (!el) return;
    const unit = plan.unit;
    const move = (e: PointerEvent) => {
      const r = gl.domElement.getBoundingClientRect();
      const down = e.clientY - r.top;
      const p = pointer.current;
      if (down < -90) { p.want = 0; return; }
      const z = Math.min(plan.FAR * 0.8, Math.max(NEAR + 0.4, ((EYE - CANOPY) * unit) / Math.max(12, down)));
      p.z = -z;
      p.x = ((e.clientX - r.left - r.width / 2) / unit) * z;
      p.want = e.pressure > 0.5 || e.buttons ? 1.35 : 1;
    };
    const leave = () => { pointer.current.want = 0; };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    window.addEventListener("pointercancel", leave);
    const lift = (e: PointerEvent) => { if (e.pointerType !== "mouse") leave(); else pointer.current.want = Math.min(1, pointer.current.want); };
    window.addEventListener("pointerup", lift);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointercancel", leave);
      window.removeEventListener("pointerup", lift);
    };
  }, [hero, gl, plan]);

  useEffect(() => {
    let next = 0;
    return field.listen(({ x, strength }) => {
      const z = plan.FAR * 0.8;
      uniforms.uRipple.value[next++ % 3]!.set((((x - 0.5) * size.width) / plan.unit) * z, -z, 0, strength);
    });
  }, [uniforms, size.width, plan]);

  const drawn = useRef(0);
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 24);
    uniforms.uTime.value += dt;
    for (const r of uniforms.uRipple.value) r.z += dt;

    // Heavy: slow to start, a small overshoot, then still.
    const l = load.current, p = pointer.current;
    const pull = 38, drag = 9.5;
    l.vx += ((p.x - l.x) * pull - l.vx * drag) * dt; l.x += l.vx * dt;
    l.vz += ((p.z - l.z) * pull - l.vz * drag) * dt; l.z += l.vz * dt;
    l.v += ((p.want - l.amount) * 46 - l.v * 7.2) * dt; l.amount += l.v * dt;
    uniforms.uLoad.value.set(l.x, l.z, Math.max(0, l.amount), 0.34 + Math.abs(l.z) * 0.085);

    const grams = Math.max(0, Math.round((l.amount * GRAMS) / 2) * 2);
    const text = String(Math.min(9999, grams)).padStart(4, "0");
    if (text !== l.shown && readout.current) {
      l.shown = text;
      readout.current.querySelectorAll(".slot").forEach((s, i) => { s.textContent = text[i]!; });
    }
    if (++drawn.current === 2) onReady();
  });

  return (
    <>
      <mesh geometry={parts.far} material={material} frustumCulled={false} />
      <mesh geometry={parts.near} material={material} frustumCulled={false} />
      {/* What you see between the stems. */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.3, -plan.FAR / 2 - 0.1]}>
        <planeGeometry args={[60, plan.FAR]} />
        <shaderMaterial
          vertexShader={`varying float d; void main(){ vec4 v = modelViewMatrix*vec4(position,1.); d=-v.z; gl_Position = projectionMatrix*v; }`}
          fragmentShader={`varying float d; void main(){ gl_FragColor = vec4(mix(vec3(.40,.30,.15), vec3(.86,.78,.58), smoothstep(2., 12., d)), 1.); }`}
        />
      </mesh>
    </>
  );
}

export default function FieldCanvas({ active, ...rest }: Props) {
  const [visible, setVisible] = useState(true);
  const small = typeof window !== "undefined" && window.innerWidth < 768;
  const top = small ? 1.5 : 2;
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, top));
  useEffect(() => {
    const read = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, []);
  return (
    <Canvas
      flat
      linear
      dpr={dpr}
      frameloop={active && visible ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: import.meta.env.DEV }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      resize={{ scroll: false }}
    >
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.5))} flipflops={2} onFallback={() => setDpr(1)} />
      <Wheat {...rest} />
    </Canvas>
  );
}
