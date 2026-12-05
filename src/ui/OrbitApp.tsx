"use client";

import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useState } from "react";
import { HalfFloatType, WebGLRenderTarget } from "three";
import { startDirector } from "@/lib/director";
import { focusFlight } from "@/lib/input";
import { pendingLoads } from "@/lib/loadTasks";
import { fallBackToClassic, switchMode } from "@/lib/mode";
import { runtime } from "@/lib/runtime";
import { useOrbit } from "@/lib/store";
import { BODIES, bodyPosition } from "@/lib/world";
import { CameraRig } from "@/scene/CameraRig";
import { Effects } from "@/scene/Effects";
import { FlightSystem } from "@/scene/FlightSystem";
import { Universe } from "@/scene/Universe";
import { WarpStreaks } from "@/scene/WarpStreaks";
import { Hud } from "./Hud";
import { Joystick } from "./Joystick";
import { Panel } from "./Panel";
import { Shortcuts } from "./Shortcuts";
import { Toasts } from "./Toasts";

/** Small screens and weak GPUs get fewer particles and lighter post-processing. */
function detectLite() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  return small || (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4;
}

/**
 * Reports genuine loading milestones to the intro: the scene is mounted,
 * every shader program has compiled (the slow part), and a few frames have
 * actually rendered.
 */
function LoadTracker({ onCompiled }: { onCompiled: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    let cancelled = false;
    const { setLoad, setPhase } = useOrbit.getState();
    const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
    // Without a GPU (SwiftShader, llvmpipe) the scene would rasterise on the
    // CPU at a few frames per second: hand over to the classic view instead.
    const ctx = gl.getContext();
    const info = ctx.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(ctx.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) {
      fallBackToClassic("low-power");
      return;
    }
    (async () => {
      setLoad(0.45, "Generating planets…");
      await frame();
      setLoad(0.55, "Compiling shaders…");
      // The render loop is held until this resolves. Drawing while programs
      // are still compiling makes three.js wait on each one synchronously
      // (getUniforms → link status), freezing the main thread for seconds.
      //
      // Program variants depend on where they draw: into a render target three
      // uses linear output and no tone mapping. Every frame goes through the
      // post-processing composer's offscreen buffer, so compile with an
      // offscreen target bound, or the variants built here never get used.
      const probe = new WebGLRenderTarget(1, 1, { type: HalfFloatType });
      const previous = gl.getRenderTarget();
      try {
        gl.setRenderTarget(probe);
        const compiling = gl.compileAsync(scene, camera);
        gl.setRenderTarget(previous);
        await Promise.all([compiling, pendingLoads()]);
      } catch {
        /* fall back to compiling on first draw */
      } finally {
        gl.setRenderTarget(previous);
        probe.dispose();
      }
      if (cancelled) return;
      onCompiled();
      setLoad(0.88, "Warming up the engines…");
      for (let i = 0; i < 8; i++) await frame();
      if (cancelled) return;
      setLoad(1, "Engaging…");
      if (useOrbit.getState().phase === "loading") setPhase("ready");
    })();
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, onCompiled]);
  return null;
}

/** Development only: exposes the R3F state on window for inspection from devtools. */
function DebugHandle() {
  const state = useThree();
  useEffect(() => {
    if (process.env.NODE_ENV !== "production")
      Object.assign(window, { __r3f: state, __orbit: { runtime, BODIES, bodyPosition, store: useOrbit } });
  }, [state]);
  return null;
}

export default function OrbitApp() {
  const mode = useOrbit((s) => s.mode);
  const phase = useOrbit((s) => s.phase);
  const [surface, setSurface] = useState<HTMLDivElement | null>(null);
  const [lite] = useState(detectLite);
  const [quality, setQuality] = useState<"high" | "low">(lite ? "low" : "high");
  const [visible, setVisible] = useState(true);
  const [fontsReady, setFontsReady] = useState(false);
  const [compiled, setCompiled] = useState(false);
  const markCompiled = useCallback(() => setCompiled(true), []);

  useEffect(() => startDirector(), []);

  // Intro controls go inert during the warp, so hand focus to the flight view.
  useEffect(() => {
    if (phase === "flight" && (!document.activeElement || document.activeElement === document.body))
      focusFlight();
  }, [phase]);

  // Labels are drawn with the page fonts, so make sure they're loaded first.
  useEffect(() => {
    useOrbit.getState().setLoad(0.25, "Loading type…");
    const root = getComputedStyle(document.documentElement);
    const display = root.getPropertyValue("--font-display").trim();
    const mono = root.getPropertyValue("--font-mono").trim();
    Promise.all([document.fonts.load(`600 30px ${display}`), document.fonts.load(`500 17px ${mono}`)])
      .catch(() => undefined)
      .then(() => {
        useOrbit.getState().setLoad(0.35, "Building the solar system…");
        setFontsReady(true);
      });
  }, []);

  // Stop rendering entirely when the tab is hidden.
  useEffect(() => {
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Also hold the render loop while the opaque "Ready for launch" overlay
  // covers the scene: shaders are compiled and the first frames are warm, so
  // there's nothing to show, and idling keeps the main thread (and battery)
  // free until the visitor presses Engage.
  const running = mode === "3d" && visible && compiled && phase !== "ready";

  return (
    <>
      <div
        ref={setSurface}
        // The flight view: focusable so the keyboard has somewhere to fly from.
        tabIndex={-1}
        role="application"
        aria-roledescription="flight view"
        aria-label="Solar system. W A S D or arrow keys to fly, E to land when in range, T for the autopilot tour, M to mute. Use the Projects button for a list of destinations."
        className="bg-void fixed inset-0 touch-none select-none"
      >
        {fontsReady && (
          <Canvas
            flat
            frameloop={running ? "always" : "never"}
            dpr={lite ? [1, 1.25] : [1, 1.75]}
            camera={{ fov: 56, near: 0.1, far: 3000, position: [0, 20, 200] }}
            gl={{ antialias: false, powerPreference: "high-performance", stencil: false, depth: true }}
          >
            {/* Drops the pixel ratio while frame rate is struggling, restores it after. */}
            <PerformanceMonitor onDecline={() => setQuality("low")} flipflops={3}>
              <AdaptiveDpr pixelated={false} />
            </PerformanceMonitor>
            <Universe lite={lite} />
            <FlightSystem surface={surface} />
            <CameraRig />
            <WarpStreaks />
            <Effects quality={quality} />
            <LoadTracker onCompiled={markCompiled} />
            <DebugHandle />
          </Canvas>
        )}
      </div>
      {/* The cockpit UI is inert until the intro hands over control. */}
      <div inert={phase !== "warp" && phase !== "flight"}>
        <Hud onClassic={() => switchMode("classic")} />
        <Panel />
        <Toasts />
        <Joystick />
      </div>
      <Shortcuts />
    </>
  );
}
