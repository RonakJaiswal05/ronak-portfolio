"use client";

import { Billboard } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  type Group,
  MeshStandardMaterial,
  ShaderMaterial,
  Vector3,
} from "three";
import { seededRandom } from "@/lib/random";
import { runtime } from "@/lib/runtime";
import { BODY_BY_ID, bodyPosition } from "@/lib/world";
import { Label } from "./Label";
import { makeRockGeometry } from "./rock";

const comet = BODY_BY_ID.get("comet")!;

/**
 * Tail particles are fully GPU-driven. Each particle has a random seed; its
 * age loops with time, and its position is computed along the anti-sun
 * direction (ion tail, straight and blue) or bent back along the orbit (dust
 * tail, curved and warm). No CPU work per particle per frame.
 */
const TAIL_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uLength;
uniform float uPixelRatio;
uniform vec3 uAntiSun;
uniform vec3 uBack;
attribute vec3 aSeed;
varying float vAge;
varying float vIon;
void main() {
  float ion = step(0.62, aSeed.z);
  float age = fract(uTime * mix(0.18, 0.32, ion) + aSeed.x);
  vec3 dir = normalize(mix(uAntiSun + uBack * age * 0.9, uAntiSun, ion));
  // Perpendicular spread grows with age, so the tail fans out.
  vec3 side = normalize(cross(dir, vec3(0.0, 1.0, 0.0)));
  vec3 up = normalize(cross(side, dir));
  float spread = (0.25 + age * mix(4.5, 1.4, ion));
  vec3 offset = side * (aSeed.y - 0.5) * spread + up * (fract(aSeed.y * 7.3) - 0.5) * spread;
  vec3 p = dir * age * uLength * mix(0.75, 1.0, ion) + offset;
  vAge = age;
  vIon = ion;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = mix(2.6, 1.6, ion) * (1.0 - age * 0.6) * uPixelRatio * 160.0 / -mv.z;
}
`;

const TAIL_FRAGMENT = /* glsl */ `
varying float vAge;
varying float vIon;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float a = exp(-dot(c, c) * 18.0) * pow(1.0 - vAge, 1.6);
  vec3 color = mix(vec3(1.0, 0.86, 0.66), vec3(0.45, 0.75, 1.0), vIon);
  gl_FragColor = vec4(color * a * 0.55, 1.0);
}
`;

const COMA_FRAGMENT = /* glsl */ `
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float glow = exp(-d * d * 7.0) * 1.5 + exp(-d * 3.5) * 0.25;
  gl_FragColor = vec4(vec3(0.75, 0.9, 1.0) * glow * (1.0 - smoothstep(0.85, 1.0, d)), 1.0);
}
`;

const COMA_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const prev = new Vector3();

export function Comet({ particles = 2600 }: { particles?: number }) {
  const root = useRef<Group>(null);
  const nucleus = useRef<Group>(null);
  const dpr = useThree((s) => s.viewport.dpr);

  const assets = useMemo(() => {
    const rand = seededRandom(99);
    const seeds = new Float32Array(particles * 3);
    for (let i = 0; i < seeds.length; i++) seeds[i] = rand();
    const geometry = new BufferGeometry();
    geometry.setAttribute("aSeed", new BufferAttribute(seeds, 3));
    // Positions are computed in the shader; three still wants an attribute.
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(particles * 3), 3));
    return {
      geometry,
      tail: new ShaderMaterial({
        vertexShader: TAIL_VERTEX,
        fragmentShader: TAIL_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uLength: { value: 40 },
          uPixelRatio: { value: 1 },
          uAntiSun: { value: new Vector3(1, 0, 0) },
          uBack: { value: new Vector3(0, 0, 1) },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
      coma: new ShaderMaterial({
        vertexShader: COMA_VERTEX,
        fragmentShader: COMA_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
      rock: makeRockGeometry(42, 2, 0.3),
      rockMaterial: new MeshStandardMaterial({ color: "#5a5350", roughness: 1, flatShading: true }),
    };
  }, [particles]);

  useFrame((state, dt) => {
    const g = root.current;
    if (!g) return;
    prev.copy(g.position);
    bodyPosition(comet, runtime.time, g.position);
    const distToSun = g.position.length();
    const u = assets.tail.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uPixelRatio.value = dpr;
    u.uAntiSun.value.copy(g.position).normalize();
    // Direction opposite to travel, for the curved dust tail.
    const back = prev.sub(g.position);
    if (back.lengthSq() > 1e-8) u.uBack.value.copy(back.normalize());
    // Tails grow as the comet nears the sun.
    u.uLength.value = Math.min(80, Math.max(16, 4200 / Math.max(distToSun, 30)));
    if (nucleus.current) nucleus.current.rotation.y += dt * 0.3;
  });

  return (
    <group ref={root}>
      <group ref={nucleus}>
        <mesh geometry={assets.rock} material={assets.rockMaterial} scale={[1.2, 0.9, 1]} />
      </group>
      <Billboard>
        <mesh material={assets.coma}>
          <planeGeometry args={[9, 9]} />
        </mesh>
      </Billboard>
      <points geometry={assets.geometry} material={assets.tail} frustumCulled={false} />
      <Label
        title={comet.label}
        caption={comet.caption}
        accent={comet.color}
        size={1.3}
        offset={[3, 2.5, 0]}
        near={50}
        far={100}
        visibility={() => 1 - runtime.landing.progress}
      />
    </group>
  );
}
