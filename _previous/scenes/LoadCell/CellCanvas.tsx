import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { plan } from "./plan";

/* A single-point beam load cell, built in code. Units are arbitrary; the shape is generic, not a product. */
const L = 3, H = 0.72, D = 0.66, HOLE = 0.5, AT = 0.95, SAG = 0.36;
const ease = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
/** One end is bolted down, so the free end drops while staying level: an S-bend across the two thin parts. */
const sag = (x: number) => -SAG * ease((x + 1.45) / 2.9);

function bodyGeometry() {
  const s = new THREE.Shape();
  const n = 60;
  for (let i = 0; i <= n; i++) s[i ? "lineTo" : "moveTo"](-L + (i / n) * 2 * L, -H);
  for (let i = 0; i <= n; i++) s.lineTo(L - (i / n) * 2 * L, H);
  const hole = new THREE.Path();
  const slot = 0.16, a = Math.asin(slot / HOLE);
  for (let i = 0; i <= 40; i++) { const t = a + (i / 40) * (2 * Math.PI - 2 * a); hole[i ? "lineTo" : "moveTo"](-AT + Math.cos(t) * HOLE, Math.sin(t) * HOLE); }
  for (let i = 0; i <= 40; i++) { const t = Math.PI + a + (i / 40) * (2 * Math.PI - 2 * a); hole.lineTo(AT + Math.cos(t) * HOLE, Math.sin(t) * HOLE); }
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: D * 2, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -D);
  g.setAttribute("rest", g.attributes.position!.clone());
  return g;
}

function gaugeTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 192;
  const x = c.getContext("2d")!;
  x.fillStyle = "#d8e2ea"; x.fillRect(0, 0, 256, 192);
  x.strokeStyle = "#2f5486"; x.lineWidth = 7; x.lineJoin = "round"; x.beginPath();
  for (let i = 0; i < 8; i++) { const y = 30 + i * 18; x.lineTo(i % 2 ? 190 : 34, y); x.lineTo(i % 2 ? 34 : 190, y); }
  x.stroke();
  x.fillStyle = "#2f5486"; x.fillRect(190, 24, 48, 34); x.fillRect(190, 134, 48, 34);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!, g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, "rgba(19,33,31,.5)"); g.addColorStop(0.5, "rgba(19,33,31,.2)"); g.addColorStop(1, "rgba(19,33,31,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

type Props = { progress: RefObject<number>; wake: RefObject<() => void>; labels: RefObject<HTMLDivElement | null> };

function Cell({ progress, wake, labels }: Props) {
  const { gl, scene, camera, size, invalidate } = useThree();
  const kit = useMemo(() => {
    const body = bodyGeometry(), gauge = gaugeTexture(), shade = shadowTexture();
    const metal = new THREE.MeshStandardMaterial({ color: "#c3cbd0", metalness: 0.82, roughness: 0.36 });
    const strain = { value: 0 };
    // The thin parts over each hole do the stretching: tint them as they work.
    metal.onBeforeCompile = (sh) => {
      sh.uniforms.strain = strain;
      sh.vertexShader = `attribute vec3 rest; varying vec3 vRest;\n${sh.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = rest;");
      sh.fragmentShader = `uniform float strain; varying vec3 vRest;\n${sh.fragmentShader}`.replace("#include <color_fragment>", `#include <color_fragment>
        float thin = smoothstep(.62, .0, abs(abs(vRest.x) - ${AT.toFixed(2)})) * smoothstep(.3, .68, abs(vRest.y));
        diffuseColor.rgb *= mix(vec3(1.), vec3(.3, .55, 1.), thin * strain);`);
    };
    const dark = new THREE.MeshStandardMaterial({ color: "#2c3a42", metalness: 0.5, roughness: 0.5 });
    const steel = new THREE.MeshStandardMaterial({ color: "#aab4ba", metalness: 0.95, roughness: 0.24 });
    const plate = new THREE.MeshStandardMaterial({ color: "#5f7f9f", metalness: 0.65, roughness: 0.4 });
    const foil = new THREE.MeshStandardMaterial({ map: gauge, roughness: 0.55, metalness: 0.05 });
    const rubber = new THREE.MeshStandardMaterial({ color: "#171d1f", roughness: 0.75 });
    const shadow = new THREE.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false });
    return { strain, body, gauge, shade, metal, dark, steel, plate, foil, rubber, shadow };
  }, []);
  useEffect(() => () => Object.values(kit).forEach((k) => { if ("dispose" in k) k.dispose(); }), [kit]);
  const cable = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [-0.7, 0, 0], [-1.4, -0.3, 0.2], [-2, -1.05, 0.5], [-3.4, -1.18, 0.7]].map((v) => new THREE.Vector3(...(v as [number, number, number])))), 48, 0.13, 12), []);
  useEffect(() => () => cable.dispose(), [cable]);

  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl), room = new RoomEnvironment();
    const env = pm.fromScene(room, 0.03);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.85;
    invalidate();
    return () => { scene.environment = null; env.dispose(); pm.dispose(); room.dispose(); };
  }, [gl, scene, invalidate]);
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = 24;
    const t = 2 * Math.tan((12 * Math.PI) / 180), wide = window.innerWidth >= 768, aspect = (size.width * (wide ? 0.76 : 1)) / size.height;
    const d = Math.max(6.7 / t, (aspect < 0.9 ? 7.7 : 9.6) / t / aspect);
    cam.position.set(0.34, 0.36, 1).normalize().multiplyScalar(d).add(new THREE.Vector3(0, 0.62, 0));
    cam.lookAt(0, 0.62, 0);
    // On wide screens the words take the left; the cell sits right of centre.
    if (wide) cam.setViewOffset(size.width, size.height, -size.width * 0.12, 0, size.width, size.height); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  useEffect(() => { wake.current = invalidate; }, [wake, invalidate]);

  const cover = useRef<THREE.Mesh>(null), top = useRef<THREE.Group>(null), low = useRef<THREE.Group>(null), lead = useRef<THREE.Group>(null), load = useRef<THREE.Group>(null), pad = useRef<THREE.Mesh>(null), body = useRef<THREE.Mesh>(null);
  const last = useRef(-9);
  const point = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const { open, fall, bend, away } = plan(progress.current);
    if (Math.abs(bend - last.current) > 1e-4) {
      last.current = bend;
      const at = kit.body.attributes.position!, rest = kit.body.attributes.rest!;
      for (let i = 0; i < at.count; i++) at.setY(i, rest.getY(i) + sag(rest.getX(i)) * bend);
      at.needsUpdate = true;
      kit.strain.value = Math.min(1, Math.max(0, bend));
    }
    top.current!.children.forEach((g, i) => { const x = i ? AT : -AT; g.position.set(x, H + 0.012 + open * 0.75 + sag(x) * bend, 0); g.rotation.set(-Math.PI / 2, 0, 0); g.scale.x = 1 + (i ? -1 : 1) * bend * 0.12; });
    low.current!.children.forEach((g, i) => { const x = i ? AT : -AT; g.position.set(x, -H - 0.012 - open * 0.62 + sag(x) * bend, 0.02); });
    // Once off, the cover stays off, so you can watch the gauges work.
    cover.current!.position.set(0, H + 0.09 + open * 1.95 + away * 6, 0);
    cover.current!.visible = away < 1;
    lead.current!.position.set(-L - open * 0.75, 0, 0);
    pad.current!.position.y = H + 0.13 + sag(L) * bend;
    load.current!.position.y = H + 0.26 + (1 - fall) * 5.2 + sag(L) * bend;
    load.current!.visible = fall > 0;

    const el = labels.current;
    if (el) {
      camera.updateMatrixWorld(); // labels are placed before the frame is drawn, so the camera must be current
      const spots: [number, number, number][] = [[0.95, H + 0.12 + open * 1.95, 0.4], [AT + 0.2, H + open * 0.75, 0.35], [2.1, -H * 0.55, D], [-L - 0.7 - open * 0.6, 0.12, 0]];
      spots.forEach((v, i) => {
        point.set(...v).project(camera);
        const s = el.children[i] as HTMLElement;
        s.style.transform = `translate(${Math.max(9, ((point.x + 1) / 2) * size.width).toFixed(1)}px,${(((1 - point.y) / 2) * size.height).toFixed(1)}px)`;
      });
      el.style.opacity = String(ease((open - 0.75) / 0.25));
    }
  });

  return (
    <>
      <directionalLight position={[4, 7, 5]} intensity={1.5} />
      <mesh position={[-2.3, -H - 0.36, 0]} material={kit.dark}><boxGeometry args={[1.35, 0.7, 1.5]} /></mesh>
      <mesh position={[0.1, -H - 0.8, 0]} material={kit.steel}><boxGeometry args={[7.2, 0.2, 2.3]} /></mesh>
      <mesh position={[0, -H - 0.93, 0.1]} rotation-x={-Math.PI / 2} material={kit.shadow}><planeGeometry args={[9.6, 4.4]} /></mesh>
      <mesh ref={body} geometry={kit.body} material={kit.metal} />
      {[-2.6, -2].map((x) => <mesh key={x} position={[x, H + 0.06, 0]} material={kit.steel}><cylinderGeometry args={[0.2, 0.2, 0.14, 6]} /></mesh>)}
      <group ref={top}>{[0, 1].map((i) => <mesh key={i} material={kit.foil}><planeGeometry args={[0.86, 0.66]} /></mesh>)}</group>
      <group ref={low}>{[0, 1].map((i) => <mesh key={i} material={kit.foil}><boxGeometry args={[0.86, 0.03, 0.8]} /></mesh>)}</group>
      <mesh ref={cover} material={kit.plate}><boxGeometry args={[3.1, 0.1, 1.24]} /></mesh>
      <group ref={lead}>
        <mesh rotation-z={Math.PI / 2} position={[-0.14, 0, 0]} material={kit.steel}><cylinderGeometry args={[0.24, 0.24, 0.3, 6]} /></mesh>
        <mesh geometry={cable} position={[-0.2, 0, 0]} material={kit.rubber} />
      </group>
      <mesh ref={pad} position={[2.35, H, 0]} material={kit.dark}><boxGeometry args={[1.1, 0.26, 1.2]} /></mesh>
      <group ref={load} position={[2.35, 6, 0]}>
        <mesh position={[0, 0.72, 0]} material={kit.steel}><cylinderGeometry args={[0.92, 0.96, 1.44, 64]} /></mesh>
        <mesh position={[0, 1.5, 0]} material={kit.steel}><cylinderGeometry args={[0.26, 0.5, 0.2, 40]} /></mesh>
        <mesh position={[0, 1.78, 0]} scale-y={0.72} material={kit.steel}><sphereGeometry args={[0.42, 40, 24]} /></mesh>
      </group>
    </>
  );
}

export default function CellCanvas(p: Props) {
  return (
    <Canvas frameloop="demand" dpr={[1, window.innerWidth < 768 ? 1.5 : 2]} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: import.meta.env.DEV }} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} resize={{ scroll: false }}>
      <Cell {...p} />
    </Canvas>
  );
}
