"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { portfolio } from "@/content/portfolio";
import { audio } from "@/lib/audio";
import { switchMode } from "@/lib/mode";
import { runtime } from "@/lib/runtime";
import { useOrbit } from "@/lib/store";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The cinematic opening.
 *  1. Loading: real progress reported by the scene (chunk, fonts, shader compile, first frames).
 *  2. Ready: an "Engage" button. It's also the user gesture that unlocks audio.
 *  3. Warp: star streaks and FOV stretch while the ship drops out of hyperspace.
 *  4. Title card: the name resolves letter by letter, then gets out of the way.
 */
export function Intro() {
  const phase = useOrbit((s) => s.phase);
  const progress = useOrbit((s) => s.loadProgress);
  const label = useOrbit((s) => s.loadLabel);
  const mode = useOrbit((s) => s.mode);
  const title = useOrbit((s) => s.titleVisible);
  const setTitle = (titleVisible: boolean) => useOrbit.setState({ titleVisible });
  const engageButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (phase === "ready" && mode === "3d") engageButton.current?.focus({ preventScroll: true });
  }, [phase, mode]);

  const engage = () => {
    const { muted, setPhase } = useOrbit.getState();
    audio.start(muted);
    if (prefersReducedMotion()) {
      setPhase("flight");
      setTitle(true);
      return;
    }
    audio.cue("warp");
    setPhase("warp");
    runtime.warp.amount = 0;
    runtime.warp.travel = 1;
    const tl = gsap.timeline({
      onComplete: () => {
        useOrbit.getState().setPhase("flight");
      },
    });
    tl.to(runtime.warp, { amount: 1, duration: 0.7, ease: "power2.in" })
      .to(runtime.warp, { travel: 0, duration: 3.1, ease: "expo.out" }, 0.2)
      .to(runtime.warp, { amount: 0, duration: 1.8, ease: "expo.out" }, 1.4)
      .call(() => setTitle(true), [], 1.6);
  };

  const showOverlay = phase === "loading" || phase === "ready";

  return (
    <>
      <div
        aria-hidden={!showOverlay}
        inert={!showOverlay}
        className={`bg-void fixed inset-0 z-50 grid place-items-center transition-opacity duration-700 ease-[var(--ease-out-expo)] ${
          showOverlay ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="w-[min(420px,calc(100vw-3rem))]">
          <p className="font-display text-bone text-xl font-semibold tracking-[0.06em] uppercase sm:text-2xl">
            {portfolio.profile.name}
          </p>
          <p className="text-bone/60 mt-1 text-sm">{portfolio.profile.role}</p>

          <div className="mt-10">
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
            <div className="tabular text-bone/60 mt-3 flex justify-between font-mono text-[11px]">
              <span aria-live="polite">{label}</span>
              <span>{String(Math.round(progress * 100)).padStart(3, " ")}%</span>
            </div>
          </div>

          <div
            className={`mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] ${
              phase === "ready" ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
            }`}
          >
            <button
              ref={engageButton}
              type="button"
              onClick={engage}
              disabled={phase !== "ready"}
              className="bg-amber text-void inline-flex min-h-12 items-center rounded-full px-7 text-sm font-semibold tracking-wide shadow-[0_10px_40px_-10px_rgb(255_179_92/0.7)] transition-[background-color,transform] duration-200 hover:bg-[#ffc47e] active:scale-[0.98]"
            >
              Engage
            </button>
            <button type="button" onClick={() => switchMode("classic")} className="link text-bone/70 text-sm">
              Use the classic view instead
            </button>
          </div>
          <p
            className={`text-bone/50 mt-6 text-xs transition-opacity duration-700 ${phase === "ready" ? "opacity-100" : "opacity-0"}`}
          >
            Sound on. Fly with WASD and drag to steer, or let the autopilot give you the tour.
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
      className={`pointer-events-none fixed top-[16vh] left-[6vw] z-20 transition-[opacity,filter,transform] duration-[900ms] ease-[var(--ease-out-expo)] ${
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
