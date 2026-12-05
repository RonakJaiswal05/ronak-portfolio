"use client";

import { useEffect, useState } from "react";
import { portfolio } from "@/content/portfolio";
import { audio } from "@/lib/audio";
import { switchMode } from "@/lib/mode";
import { preloadOrbit } from "@/lib/preload";
import { OrbitDiagram } from "@/components/classic/OrbitDiagram";
import { useOrbit } from "@/lib/store";

/**
 * The cinematic opening.
 *  1. Standby: name, an "Engage" button and the classic-view escape hatch.
 *     Nothing 3D has been downloaded or run yet; hovering or focusing Engage
 *     starts fetching the scene chunk.
 *  2. Loading: after Engage (also the user gesture that unlocks audio), real
 *     progress reported by the scene: fonts, shader compile, first frames.
 *  3. Warp: as soon as the scene is ready, star streaks and FOV stretch while
 *     the ship drops out of hyperspace (choreographed in `director.ts`, so
 *     this file stays free of three.js and GSAP).
 *  4. Title card: the name resolves letter by letter, then gets out of the way.
 */
export function Intro() {
  const phase = useOrbit((s) => s.phase);
  const progress = useOrbit((s) => s.loadProgress);
  const label = useOrbit((s) => s.loadLabel);
  const title = useOrbit((s) => s.titleVisible);
  const setTitle = (titleVisible: boolean) => useOrbit.setState({ titleVisible });

  const engage = () => {
    const { muted, setPhase, setLoad } = useOrbit.getState();
    audio.start(muted);
    audio.cue("engage");
    setLoad(0.08, "Downloading the engine…");
    setPhase("loading");
    void preloadOrbit();
  };

  const showOverlay = phase === "standby" || phase === "loading" || phase === "ready";
  const loading = phase !== "standby";

  return (
    <>
      <div
        aria-hidden={!showOverlay}
        inert={!showOverlay}
        className={`bg-void fixed inset-0 z-50 grid place-items-center items-end pb-[14vh] transition-opacity duration-700 ease-[var(--ease-out-expo)] sm:items-center sm:justify-items-start sm:pb-0 sm:pl-[9vw] ${
          showOverlay ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {/* Backdrop, pure CSS/SVG: the WebGL scene doesn't exist yet. The map is
            the same system the visitor is about to fly into; on Engage it
            swells toward the viewer while the scene builds behind it. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="starfield absolute inset-0 opacity-70" />
          <div className="absolute -top-[30vmax] -right-[25vmax] size-[80vmax] rounded-full bg-[radial-gradient(closest-side,rgb(255_179_92/0.16),rgb(255_106_42/0.06)_45%,transparent)]" />
          <div className="absolute -bottom-[35vmax] -left-[30vmax] size-[90vmax] rounded-full bg-[radial-gradient(closest-side,rgb(20_26_74/0.55),transparent)]" />
          <div
            className={`absolute top-[32%] left-1/2 w-[min(150vw,1100px)] -translate-x-1/2 -translate-y-1/2 transition-[opacity,scale] duration-[6s] ease-[var(--ease-out-expo)] sm:top-1/2 sm:left-[68%] sm:w-[min(78vw,1100px)] ${
              loading ? "scale-125 opacity-60" : "scale-100 opacity-35 sm:opacity-50"
            }`}
          >
            <OrbitDiagram id="intro-map" />
          </div>
        </div>

        <div className="relative w-[min(420px,calc(100vw-3rem))]">
          <p
            translate="no"
            className="font-display text-bone text-xl font-semibold tracking-[0.06em] uppercase sm:text-2xl"
          >
            {portfolio.profile.name}
          </p>
          <p className="text-bone/60 mt-1 text-sm">{portfolio.profile.role}</p>

          {/* Progress replaces the buttons once the visitor has engaged. */}
          <div className="relative mt-10 min-h-12">
            <div
              className={`flex flex-wrap items-center gap-x-6 gap-y-3 transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] ${
                loading ? "pointer-events-none -translate-y-1 opacity-0" : "opacity-100"
              }`}
              inert={loading}
            >
              <button
                type="button"
                onClick={engage}
                onPointerEnter={preloadOrbit}
                onPointerDown={preloadOrbit}
                onFocus={preloadOrbit}
                className="bg-amber text-void hover:bg-amber-hover inline-flex min-h-12 items-center rounded-full px-7 text-sm font-semibold tracking-wide shadow-[0_10px_40px_-10px_rgb(255_179_92/0.7)] transition-[background-color,transform] duration-200 active:scale-[0.98]"
              >
                Engage
              </button>
              <button
                type="button"
                onClick={() => switchMode("classic")}
                className="link text-bone/70 text-sm"
              >
                Use the classic view instead
              </button>
            </div>

            <div
              className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 transition-opacity duration-500 ${
                loading ? "opacity-100 delay-200" : "opacity-0"
              }`}
              aria-hidden={!loading}
            >
              <div
                role="progressbar"
                aria-label="Loading the solar system"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress * 100)}
                className="bg-bone/12 h-px w-full"
              >
                <div
                  className="bg-amber h-px origin-left transition-transform duration-500 ease-[var(--ease-out-expo)]"
                  style={{ transform: `scaleX(${progress})` }}
                />
              </div>
              <div className="tabular text-bone/60 mt-3 flex justify-between font-mono text-xs">
                <span aria-live="polite">{loading ? label : ""}</span>
                <span>{String(Math.round(progress * 100)).padStart(3, " ")}%</span>
              </div>
            </div>
          </div>

          <p className="text-bone/65 mt-6 text-xs">
            Sound on. <span className="pointer-coarse:hidden">Fly with WASD and drag to steer</span>
            <span className="hidden pointer-coarse:inline">Fly with the thumbstick and drag to look</span>, or
            let the autopilot give you the tour.
          </p>
        </div>
      </div>
      {title && <TitleCard onDone={() => setTitle(false)} />}
    </>
  );
}

/** The name, set huge in the upper left as the ship arrives, then dissolving away. */
function TitleCard({ onDone }: { onDone: () => void }) {
  const { profile } = portfolio;
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leave = () => setLeaving(true);
    const timer = setTimeout(leave, 6500);
    const onKey = (e: KeyboardEvent) => {
      if (
        ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)
      )
        leave();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(onDone, 900);
    return () => clearTimeout(t);
  }, [leaving, onDone]);

  const words = profile.name.split(" ");
  let index = 0;
  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed top-[16vh] right-[6vw] left-[6vw] z-20 transition-[opacity,filter,transform] duration-[900ms] ease-[var(--ease-out-expo)] ${
        leaving ? "-translate-y-3 opacity-0 blur-md" : "opacity-100"
      }`}
    >
      <p className="font-display text-bone text-[clamp(2.6rem,7.4vw,6rem)] leading-[0.92] font-semibold tracking-[-0.03em] uppercase">
        {words.map((word) => (
          <span key={word} className="block">
            {word.split("").map((ch) => {
              const i = index++;
              return (
                <span
                  key={i}
                  className="inline-block motion-safe:animate-[letter-in_1100ms_var(--ease-out-expo)_both]"
                  style={{ animationDelay: `${i * 45}ms` }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
        ))}
      </p>
      <p
        className="text-bone/80 mt-5 max-w-[36ch] text-base motion-safe:animate-[letter-in_1200ms_var(--ease-out-expo)_both] sm:text-lg"
        style={{ animationDelay: `${index * 45 + 200}ms` }}
      >
        {profile.headline}
      </p>
    </div>
  );
}
