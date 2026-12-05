"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { readInitialMode } from "@/lib/mode";
import { useOrbit } from "@/lib/store";
import { Intro } from "@/ui/Intro";

/** The whole 3D app is one lazily loaded chunk; the classic view never downloads it. */
const OrbitApp = dynamic(() => import("@/ui/OrbitApp"), { ssr: false });

/**
 * Decides whether the 3D experience is mounted. Once mounted it stays mounted
 * (paused and hidden) when the visitor switches to the classic view, so coming
 * back is instant.
 */
export function ExperienceGate() {
  const mode = useOrbit((s) => s.mode);
  const modeResolved = useOrbit((s) => s.modeResolved);
  const [everLaunched, setEverLaunched] = useState(false);
  if (mode === "3d" && !everLaunched) setEverLaunched(true);

  useEffect(() => {
    const { mode, reason } = readInitialMode();
    let muted = false;
    try {
      muted = localStorage.getItem("orbit:muted") === "1";
    } catch {
      /* ignore */
    }
    useOrbit.setState({ muted });
    useOrbit.getState().setMode(mode, reason);
  }, []);

  if (!modeResolved || !everLaunched) return null;
  return (
    <div id="orbit-root">
      <OrbitApp />
      <Intro />
    </div>
  );
}
