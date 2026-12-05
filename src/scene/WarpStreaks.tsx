"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, type Group, ShaderMaterial } from "three";
import { seededRandom } from "@/lib/random";
import { runtime } from "@/lib/runtime";

const COUNT = 700;

/**
 * Hyperspace streaks. A tube of line segments locked to the camera; each
 * segment's head races toward the lens and its tail stretches with
 * `uWarp`. When warp is 0 the whole thing is invisible and skipped.
 */
const VERTEX = /* glsl */ `
uniform float uTime;
uniform float uWarp;
attribute vec3 aSeed;
attribute float aEnd;
varying float vAlpha;
void main() {
  float angle = aSeed.x * 6.2831853;
  float radius = mix(2.5, 26.0, sqrt(aSeed.y));
  float range = 320.0;
  float head = -range + mod(aSeed.z * range + uTime * 420.0, range);
  float len = 1.0 + uWarp * 70.0;
  float z = mix(head - len, head, aEnd);
  vec3 p = vec3(cos(angle) * radius, sin(angle) * radius, z);
  vAlpha = uWarp * aEnd * smoothstep(-range, -range * 0.55, head);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
varying float vAlpha;
void main() {
  gl_FragColor = vec4(vec3(0.85, 0.9, 1.0) * vAlpha * 2.2, 1.0);
}
`;

export function WarpStreaks() {
  const group = useRef<Group>(null);
  const camera = useThree((s) => s.camera);
  const assets = useMemo(() => {
    const rand = seededRandom(5);
    const seeds = new Float32Array(COUNT * 2 * 3);
    const ends = new Float32Array(COUNT * 2);
    for (let i = 0; i < COUNT; i++) {
      const s = [rand(), rand(), rand()];
      seeds.set(s, i * 6);
      seeds.set(s, i * 6 + 3);
      ends[i * 2] = 0;
      ends[i * 2 + 1] = 1;
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(COUNT * 2 * 3), 3));
    geometry.setAttribute("aSeed", new BufferAttribute(seeds, 3));
    geometry.setAttribute("aEnd", new BufferAttribute(ends, 1));
    const material = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { uTime: { value: 0 }, uWarp: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    return { geometry, material };
  }, []);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const w = runtime.warp.amount;
    g.visible = w > 0.002;
    if (!g.visible) return;
    g.position.copy(camera.position);
    g.quaternion.copy(camera.quaternion);
    assets.material.uniforms.uTime.value = state.clock.elapsedTime;
    assets.material.uniforms.uWarp.value = w;
  });

  return (
    <group ref={group}>
      <lineSegments geometry={assets.geometry} material={assets.material} frustumCulled={false} />
    </group>
  );
}
