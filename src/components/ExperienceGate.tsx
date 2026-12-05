"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { readInitialMode } from "@/lib/mode";
import { restoreFlightLog, useOrbit } from "@/lib/store";
import { Intro } from "@/ui/Intro";

/**
 * The whole 3D app is one lazily loaded chunk. It isn't fetched until the
 * visitor shows intent on the intro's Engage button (see `preloadOrbit`), and
 * isn't mounted until they press it, so the first paint stays light and the
 * classic view never downloads it at all.
 */
const OrbitApp = dynamic(() => import("@/ui/OrbitApp"), { ssr: false });

/**
 * The 3D shell. The intro is server-rendered so it paints immediately (CSS
 * shows it only when the pre-paint script picked 3D mode). The scene itself
 * mounts after Engage and then stays mounted (paused and hidden) if the
 * visitor switches to the classic view, so coming back is instant.
 */
export function ExperienceGate() {
  const engaged = useOrbit((s) => s.phase !== "standby");

  useEffect(() => {
    const { mode, reason } = readInitialMode();
    let muted = false;
    try {
      muted = localStorage.getItem("orbit:muted") === "1";
    } catch {
      /* ignore */
    }
    useOrbit.setState({ muted });
    restoreFlightLog();
    useOrbit.getState().setMode(mode, reason);
  }, []);

  return (
    <div id="orbit-root">
      {engaged && <OrbitApp />}
      <Intro />
    </div>
  );
}
