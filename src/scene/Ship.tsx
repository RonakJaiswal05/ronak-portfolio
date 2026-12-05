"use client";

import { useFrame } from "@react-three/fiber";
import { forwardRef, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  ExtrudeGeometry,
  type Group,
  LatheGeometry,
  type Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Points,
  ShaderMaterial,
  Shape,
  Vector2,
  Vector3,
} from "three";
import { runtime } from "@/lib/runtime";

const TRAIL_LENGTH = 420;
/** Points emitted per nozzle per frame, interpolated along the path so fast flight doesn't bead. */
const SUBSTEPS = 3;

/**
 * Engine trail: a ring buffer of points emitted at each nozzle. Every point
 * stores the time it was born; the shader fades and shrinks it with age, so
 * the CPU only writes one new point per engine per frame.
 */
const TRAIL_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
attribute float aBirth;
attribute float aHeat;
varying float vLife;
varying float vHeat;
void main() {
  float age = uTime - aBirth;
  vLife = clamp(1.0 - age / 1.1, 0.0, 1.0);
  vHeat = aHeat;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (0.3 + aHeat * 0.45) * vLife * uPixelRatio * 150.0 / -mv.z;
}
`;

const TRAIL_FRAGMENT = /* glsl */ `
varying float vLife;
varying float vHeat;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float a = exp(-dot(c, c) * 14.0) * vLife * vLife;
  vec3 hot = vec3(1.0, 0.82, 0.55);
  vec3 cool = vec3(1.0, 0.42, 0.16);
  gl_FragColor = vec4(mix(cool, hot, vLife) * a * (0.5 + vHeat * 1.4), 1.0);
}
`;

const GLOW_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const GLOW_FRAGMENT = /* glsl */ `
uniform float uThrottle;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float core = exp(-d * d * 18.0) * 3.0;
  float halo = exp(-d * d * 3.5) * 0.4;
  vec3 color = mix(vec3(1.0, 0.45, 0.15), vec3(1.0, 0.85, 0.6), core / 3.0);
  gl_FragColor = vec4(color * (core + halo) * (0.25 + uThrottle * 1.2), 1.0);
}
`;

/** Ship-local nozzle positions (the ship faces -Z). */
const NOZZLES = [new Vector3(-0.62, -0.05, 1.55), new Vector3(0.62, -0.05, 1.55)];

function hullGeometry() {
  // Lathe profile from nose (y = -2.1) to tail (y = 1.5); rotated to lie along Z.
  const profile = [
    [0.0, -2.2],
    [0.18, -1.9],
    [0.38, -1.3],
    [0.52, -0.5],
    [0.56, 0.4],
    [0.5, 1.1],
    [0.36, 1.5],
    [0.0, 1.55],
  ].map(([x, y]) => new Vector2(x, y));
  const geometry = new LatheGeometry(profile, 24);
  geometry.rotateX(Math.PI / 2);
  geometry.scale(1, 0.62, 1);
  return geometry;
}

function wingGeometry() {
  // Swept delta wing, drawn in XZ then extruded thin.
  const shape = new Shape();
  shape.moveTo(0.3, -0.6);
  shape.lineTo(2.0, 0.9);
  shape.lineTo(2.05, 1.25);
  shape.lineTo(0.3, 1.15);
  shape.closePath();
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.02,
    bevelSegments: 1,
  });
  geometry.rotateX(Math.PI / 2);
  return geometry;
}

export const Ship = forwardRef<Group>(function Ship(_, ref) {
  const body = useRef<Group>(null);
  const trail = useRef<Points>(null);
  const glows = useRef<(Mesh | null)[]>([]);
  const cursor = useRef(0);

  const assets = useMemo(() => {
    const positions = new Float32Array(TRAIL_LENGTH * 2 * 3);
    const births = new Float32Array(TRAIL_LENGTH * 2).fill(-100);
    const heat = new Float32Array(TRAIL_LENGTH * 2);
    const trailGeometry = new BufferGeometry();
    trailGeometry.setAttribute("position", new BufferAttribute(positions, 3));
    trailGeometry.setAttribute("aBirth", new BufferAttribute(births, 1));
    trailGeometry.setAttribute("aHeat", new BufferAttribute(heat, 1));
    return {
      hull: hullGeometry(),
      wing: wingGeometry(),
      hullMaterial: new MeshStandardMaterial({ color: "#d9d1c3", roughness: 0.35, metalness: 0.55 }),
      darkMaterial: new MeshStandardMaterial({ color: "#23252c", roughness: 0.5, metalness: 0.7 }),
      canopyMaterial: new MeshStandardMaterial({
        color: "#0a0d16",
        roughness: 0.08,
        metalness: 0.9,
        emissive: new Color("#ffb35c"),
        emissiveIntensity: 0.08,
      }),
      stripe: new MeshBasicMaterial({ color: new Color("#ffb35c").multiplyScalar(1.6), toneMapped: false }),
      nozzle: new MeshBasicMaterial({ color: new Color("#ff8a3d").multiplyScalar(3), toneMapped: false }),
      glow: new ShaderMaterial({
        vertexShader: GLOW_VERTEX,
        fragmentShader: GLOW_FRAGMENT,
        uniforms: { uThrottle: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
      trailGeometry,
      trailMaterial: new ShaderMaterial({
        vertexShader: TRAIL_VERTEX,
        fragmentShader: TRAIL_FRAGMENT,
        uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    };
  }, []);

  const nozzleWorld = useMemo(() => new Vector3(), []);
  const lastNozzles = useMemo(() => NOZZLES.map(() => new Vector3()), []);
  const hasLast = useRef(false);

  useFrame((state, delta) => {
    const ship = runtime.ship;
    if (body.current) {
      // Visual-only bank and a little bob; the flight frame itself never rolls.
      body.current.rotation.z = ship.roll + ship.trick.roll;
      body.current.position.y = Math.sin(state.clock.elapsedTime * 1.3) * 0.05;
    }
    const throttle = ship.throttle;
    assets.glow.uniforms.uThrottle.value = throttle;
    glows.current.forEach((g) => g?.scale.setScalar(0.9 + throttle * 1.6 + (ship.boosting ? 0.8 : 0)));

    // Emit one trail particle per nozzle at its current world position.
    const t = state.clock.elapsedTime;
    assets.trailMaterial.uniforms.uTime.value = t;
    assets.trailMaterial.uniforms.uPixelRatio.value = state.viewport.dpr;
    const pos = assets.trailGeometry.attributes.position as BufferAttribute;
    const birth = assets.trailGeometry.attributes.aBirth as BufferAttribute;
    const heat = assets.trailGeometry.attributes.aHeat as BufferAttribute;
    if (body.current && throttle > 0.02) {
      NOZZLES.forEach((nozzle, n) => {
        nozzleWorld.copy(nozzle).setZ(nozzle.z + 0.25);
        body.current!.localToWorld(nozzleWorld);
        const last = lastNozzles[n];
        if (!hasLast.current) last.copy(nozzleWorld);
        for (let k = 1; k <= SUBSTEPS; k++) {
          const f = k / SUBSTEPS;
          const i = cursor.current;
          pos.setXYZ(
            i,
            last.x + (nozzleWorld.x - last.x) * f,
            last.y + (nozzleWorld.y - last.y) * f,
            last.z + (nozzleWorld.z - last.z) * f,
          );
          // Back-date interpolated points so they age as if emitted along the frame.
          birth.setX(i, t - (1 - f) * delta);
          heat.setX(i, throttle * (ship.boosting ? 1.5 : 1));
          cursor.current = (i + 1) % (TRAIL_LENGTH * 2);
        }
        last.copy(nozzleWorld);
      });
      hasLast.current = true;
      pos.needsUpdate = true;
      birth.needsUpdate = true;
      heat.needsUpdate = true;
    } else {
      hasLast.current = false;
    }
  });

  return (
    <>
      <group ref={ref}>
        <group ref={body}>
          <mesh geometry={assets.hull} material={assets.hullMaterial} />
          {/* Canopy */}
          <mesh material={assets.canopyMaterial} position={[0, 0.26, -0.55]} scale={[0.3, 0.2, 0.75]}>
            <sphereGeometry args={[1, 24, 16]} />
          </mesh>
          {/* Wings, mirrored */}
          <mesh geometry={assets.wing} material={assets.hullMaterial} position={[0, -0.02, -0.2]} />
          <mesh
            geometry={assets.wing}
            material={assets.hullMaterial}
            position={[0, -0.02, -0.2]}
            scale={[-1, 1, 1]}
          />
          {/* Wingtip fins */}
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              material={assets.darkMaterial}
              position={[side * 2.02, 0.18, 0.95]}
              rotation={[0.25, 0, 0]}
            >
              <boxGeometry args={[0.05, 0.42, 0.55]} />
            </mesh>
          ))}
          {/* Amber livery stripe along the spine */}
          <mesh material={assets.stripe} position={[0, 0.35, 0.45]}>
            <boxGeometry args={[0.06, 0.02, 1.4]} />
          </mesh>
          {/* Engine pods with glowing nozzles */}
          {NOZZLES.map((n, i) => (
            <group key={i} position={[n.x, n.y, n.z - 0.7]}>
              <mesh material={assets.darkMaterial} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.24, 0.3, 1.5, 16]} />
              </mesh>
              <mesh material={assets.nozzle} position={[0, 0, 0.76]}>
                <circleGeometry args={[0.2, 20]} />
              </mesh>
              <mesh
                ref={(el) => {
                  glows.current[i] = el;
                }}
                material={assets.glow}
                position={[0, 0, 1.0]}
              >
                <planeGeometry args={[1.4, 1.4]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
      {/* The trail lives in world space so it streams behind the ship. */}
      <points
        ref={trail}
        geometry={assets.trailGeometry}
        material={assets.trailMaterial}
        frustumCulled={false}
      />
    </>
  );
});
