"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  CanvasTexture,
  Color,
  type Group,
  type Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";
import { runtime } from "@/lib/runtime";
import { BODY_BY_ID, bodyPosition } from "@/lib/world";
import { Label } from "./Label";

/** Solar-cell texture drawn on a canvas: dark cells, thin silver bus lines. */
function solarPanelTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#0b1430";
  ctx.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 16; x++) {
    for (let y = 0; y < 4; y++) {
      const shade = 18 + ((x * 7 + y * 13) % 9);
      ctx.fillStyle = `rgb(${shade}, ${shade + 14}, ${shade + 52})`;
      ctx.fillRect(x * 16 + 1, y * 16 + 1, 14, 14);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  return texture;
}

const station = BODY_BY_ID.get("station")!;

/**
 * The contact page: a station built entirely from primitives. A rotating
 * habitat ring on spokes, a central hub with a docking port, two solar wings
 * and blinking navigation lights.
 */
export function Station() {
  const root = useRef<Group>(null);
  const ring = useRef<Group>(null);
  const beacons = useRef<Mesh[]>([]);

  const materials = useMemo(
    () => ({
      hull: new MeshStandardMaterial({ color: "#c9c3b8", roughness: 0.42, metalness: 0.65 }),
      dark: new MeshStandardMaterial({ color: "#3a3d44", roughness: 0.6, metalness: 0.5 }),
      panel: new MeshStandardMaterial({
        map: solarPanelTexture(),
        roughness: 0.25,
        metalness: 0.8,
        emissive: new Color("#0a1840"),
      }),
      windows: new MeshBasicMaterial({ color: new Color("#ffcf8a").multiplyScalar(2.2), toneMapped: false }),
      red: new MeshBasicMaterial({ color: new Color("#ff3b2f").multiplyScalar(4), toneMapped: false }),
      green: new MeshBasicMaterial({ color: new Color("#3bff8a").multiplyScalar(4), toneMapped: false }),
      amber: new MeshBasicMaterial({ color: new Color("#ffb35c").multiplyScalar(5), toneMapped: false }),
    }),
    [],
  );

  useFrame((state) => {
    if (!root.current) return;
    bodyPosition(station, runtime.time, root.current.position);
    root.current.rotation.y = runtime.time * 0.02;
    if (ring.current) ring.current.rotation.z = runtime.time * 0.12;
    const t = state.clock.elapsedTime;
    beacons.current.forEach((b, i) => {
      // Short strobe, offset per light, like real aircraft nav lights.
      const on = (t * 0.8 + i * 0.37) % 1 < 0.12;
      b.visible = on;
    });
  });

  const windowAngles = Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2);

  return (
    <group ref={root}>
      <group rotation={[0.35, 0, 0.12]}>
        {/* Hub */}
        <mesh material={materials.hull} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.9, 0.9, 4.2, 24]} />
        </mesh>
        <mesh material={materials.dark} position={[0, 0, 2.4]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.55, 0.8, 0.6, 24]} />
        </mesh>
        <mesh material={materials.amber} position={[0, 0, 2.75]}>
          <sphereGeometry args={[0.16, 12, 12]} />
        </mesh>

        {/* Rotating habitat ring with spokes and lit windows */}
        <group ref={ring}>
          <mesh material={materials.hull}>
            <torusGeometry args={[4.6, 0.42, 16, 96]} />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} material={materials.dark} rotation={[0, 0, (i * Math.PI) / 2]}>
              <boxGeometry args={[9.2, 0.18, 0.18]} />
            </mesh>
          ))}
          {windowAngles.map((a, i) => (
            <mesh
              key={i}
              material={materials.windows}
              position={[Math.cos(a) * 4.6, Math.sin(a) * 4.6, 0.43]}
              rotation={[0, 0, a]}
            >
              <boxGeometry args={[0.08, 0.32, 0.02]} />
            </mesh>
          ))}
        </group>

        {/* Truss and solar wings */}
        <mesh material={materials.dark} rotation={[0, 0, Math.PI / 2]} position={[0, 0, -1.2]}>
          <cylinderGeometry args={[0.12, 0.12, 15, 8]} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 5.6, 0, -1.2]}>
            {[-0.8, 0.8].map((offset) => (
              <mesh key={offset} material={materials.panel} position={[0, offset, 0]} rotation={[0.2, 0, 0]}>
                <boxGeometry args={[3.6, 1.3, 0.05]} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Navigation strobes: red port, green starboard, white top */}
        {[
          { position: [-7.5, 0, -1.2] as const, material: materials.red },
          { position: [7.5, 0, -1.2] as const, material: materials.green },
          { position: [0, 5.1, 0] as const, material: materials.amber },
        ].map(({ position, material }, i) => (
          <mesh
            key={i}
            ref={(el) => {
              if (el) beacons.current[i] = el;
            }}
            material={material}
            position={[...position]}
          >
            <sphereGeometry args={[0.14, 10, 10]} />
          </mesh>
        ))}
      </group>
      <Label
        title={station.label}
        caption={station.caption}
        accent="#ffb35c"
        size={1.6}
        offset={[7, 4, 0]}
        near={60}
        far={110}
        visibility={() => 1 - runtime.landing.progress}
      />
    </group>
  );
}
