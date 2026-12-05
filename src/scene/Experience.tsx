"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { Effects } from "./Effects";
import { runtime } from "@/lib/runtime";
import { BODIES, bodyPosition } from "@/lib/world";
import { Universe } from "./Universe";

/** Root of the 3D experience. Loaded only in the browser (see ExperienceGate). */
export default function Experience() {
  return (
    <div className="fixed inset-0 bg-[#05060b]">
      <Canvas
        flat
        dpr={[1, 1.75]}
        camera={{ position: [-40, 18, 150], fov: 50, near: 0.1, far: 3000 }}
        gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
      >
        <Universe lite={false} />
        <OrbitControls makeDefault />
        <Effects quality="high" />
        <DebugHandle />
      </Canvas>
    </div>
  );
}

/** Development only: exposes the R3F state on window for inspection from devtools. */
function DebugHandle() {
  const state = useThree();
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __r3f: state, __orbit: { runtime, BODIES, bodyPosition } });
  }, [state]);
  return null;
}
