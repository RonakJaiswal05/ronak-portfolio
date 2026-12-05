"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, type Points, ShaderMaterial } from "three";
import { seededRandom } from "@/lib/random";
import { runtime } from "@/lib/runtime";
import { STAR_FRAGMENT, STAR_VERTEX } from "./shaders/space";

/** Rough blackbody tints from cool red dwarfs to hot blue giants. */
const STAR_TINTS = ["#ffb38a", "#ffd2a1", "#fff1e0", "#ffffff", "#dfe8ff", "#b9ccff"].map(
  (c) => new Color(c),
);

function buildStars(count: number, minR: number, maxR: number, seed: number, sizeScale: number) {
  const rand = seededRandom(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    // Uniform direction on a sphere, biased slightly toward the galactic band.
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    let y = u;
    if (rand() < 0.45) y *= 0.25;
    const s = Math.sqrt(1 - y * y);
    const r = minR + (maxR - minR) * rand();
    positions.set([Math.cos(theta) * s * r, y * r, Math.sin(theta) * s * r], i * 3);
    // Most stars are faint; a few are bright. Cubing the random value skews the distribution.
    const brightness = Math.pow(rand(), 3);
    const tint = STAR_TINTS[Math.floor(rand() * STAR_TINTS.length)];
    const intensity = 0.35 + brightness * 1.6;
    colors.set([tint.r * intensity, tint.g * intensity, tint.b * intensity], i * 3);
    sizes[i] = (1.2 + brightness * 5.5) * sizeScale;
    phases[i] = rand();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new BufferAttribute(phases, 1));
  return geometry;
}

function starMaterial(brightness: number) {
  return new ShaderMaterial({
    vertexShader: STAR_VERTEX,
    fragmentShader: STAR_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uWarp: { value: 0 },
      uBrightness: { value: brightness },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}

/**
 * Two layers of stars. The far layer travels with the camera, so it behaves as
 * if infinitely distant. The near layer stays put, so flying produces a gentle
 * parallax that sells the depth of the scene.
 */
export function Starfield({ count = 6000 }: { count?: number }) {
  const far = useRef<Points>(null);
  const camera = useThree((s) => s.camera);
  const dpr = useThree((s) => s.viewport.dpr);

  const layers = useMemo(
    () => ({
      farGeometry: buildStars(Math.floor(count * 0.7), 900, 1100, 7, 1),
      nearGeometry: buildStars(Math.floor(count * 0.3), 420, 700, 21, 0.9),
      farMaterial: starMaterial(1),
      nearMaterial: starMaterial(0.9),
    }),
    [count],
  );

  useFrame((state) => {
    far.current?.position.copy(camera.position);
    for (const m of [layers.farMaterial, layers.nearMaterial]) {
      m.uniforms.uTime.value = state.clock.elapsedTime;
      m.uniforms.uPixelRatio.value = dpr;
      m.uniforms.uWarp.value = runtime.warp.amount;
    }
  });

  return (
    <group>
      <points ref={far} geometry={layers.farGeometry} material={layers.farMaterial} frustumCulled={false} />
      <points geometry={layers.nearGeometry} material={layers.nearMaterial} frustumCulled={false} />
    </group>
  );
}
