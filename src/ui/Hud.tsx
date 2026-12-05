"use client";

import { LayoutList, Navigation, Square, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef } from "react";
import { Vector3 } from "three";
import { portfolio } from "@/content/portfolio";
import { audio } from "@/lib/audio";
import { BOOST_SPEED, runtime } from "@/lib/runtime";
import { useOrbit } from "@/lib/store";
import { BODIES, BODY_BY_ID, surfaceDistance } from "@/lib/world";
import { Radar } from "./Radar";

const tmp = new Vector3();

/** Speed, position and nearest object, written straight to the DOM ten times a second. */
function Readouts() {
  const speed = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const coords = useRef<HTMLSpanElement>(null);
  const nearest = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const id = setInterval(() => {
      const s = runtime.ship;
      const t = runtime.time;
      if (speed.current) speed.current.textContent = (s.speed * 1.2).toFixed(1).padStart(5, " ");
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, s.speed / BOOST_SPEED)})`;
      if (coords.current) {
        const p = s.position;
        const f = (v: number) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(0).padStart(3, "0");
        coords.current.textContent = `${f(p.x)} ${f(p.y)} ${f(p.z)}`;
      }
      const { secretUnlocked } = useOrbit.getState();
      let best = Infinity;
      let name = "";
      for (const b of BODIES) {
        if (b.kind === "secret" && !secretUnlocked) continue;
        const d = surfaceDistance(b, t, s.position);
        if (d < best) {
          best = d;
          name = b.label;
        }
      }
      if (nearest.current) nearest.current.textContent = `${name} · ${Math.max(0, best).toFixed(0)} u`;
      // Engine audio follows the same numbers.
      audio.updateEngine(Math.min(1, s.speed / BOOST_SPEED), s.throttle);
    }, 100);
    tmp.set(0, 0, 0);
    return () => clearInterval(id);
  }, []);

  return (
    <dl className="tabular glass text-bone/70 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 px-3 py-2 font-mono text-xs">
      <dt>VEL</dt>
      <dd className="text-bone">
        <span ref={speed}>0.0</span> km/s
        <span aria-hidden className="bg-bone/15 mt-1 block h-px w-24">
          <span ref={bar} className="bg-amber block h-px origin-left transition-transform duration-100" />
        </span>
      </dd>
      <dt>POS</dt>
      <dd className="text-bone/85">
        <span ref={coords}>+000 +000 +000</span>
      </dd>
      <dt>NEAR</dt>
      <dd className="text-bone/85">
        <span ref={nearest}>—</span>
      </dd>
    </dl>
  );
}

function IconButton({
  label,
  onClick,
  children,
  pressed,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={label}
      title={label}
      onMouseEnter={() => audio.cue("hover")}
      className="glass text-bone/85 hover:border-bone/40 hover:text-bone inline-flex min-h-10 items-center gap-2 px-3 text-xs transition-[color,border-color,background-color] duration-200"
    >
      {children}
    </button>
  );
}

/**
 * Announces autopilot changes. Always mounted (an empty live region that later
 * gains text is announced reliably; one that appears with its text often isn't).
 */
function AutopilotAnnouncer() {
  const target = useOrbit((s) => (s.autopilotTarget ? BODY_BY_ID.get(s.autopilotTarget) : null));
  const touring = useOrbit((s) => s.touring);
  return (
    <p role="status" className="sr-only">
      {target ? `${touring ? "Tour" : "Autopilot"} en route to ${target.label}` : ""}
    </p>
  );
}

/** "Press E to land" when something is in range, otherwise the tour call to action. */
function CenterPrompt() {
  const nearbyId = useOrbit((s) => s.nearbyId);
  const landedId = useOrbit((s) => s.landedId);
  const autopilotTarget = useOrbit((s) => s.autopilotTarget);
  const touring = useOrbit((s) => s.touring);
  const land = useOrbit((s) => s.land);
  const startTour = useOrbit((s) => s.startTour);
  const stopTour = useOrbit((s) => s.stopTour);
  const setAutopilot = useOrbit((s) => s.setAutopilot);
  if (landedId) return null;
  const nearby = nearbyId ? BODY_BY_ID.get(nearbyId) : null;
  const target = autopilotTarget ? BODY_BY_ID.get(autopilotTarget) : null;

  if (target) {
    return (
      <div className="glass brackets flex items-center gap-4 px-4 py-2.5">
        <Navigation aria-hidden className="text-amber size-4 animate-pulse" />
        <p className="text-bone/85 text-sm">
          {touring ? "Tour" : "Autopilot"} · en route to <span className="text-bone">{target.label}</span>
        </p>
        <button
          type="button"
          onClick={() => (touring ? stopTour() : setAutopilot(null))}
          className="border-bone/20 text-bone/75 hover:border-bone/50 hover:text-bone inline-flex min-h-9 items-center gap-1.5 border px-2.5 text-xs"
        >
          <Square aria-hidden className="size-3" /> Take control
        </button>
      </div>
    );
  }
  if (nearby) {
    return (
      <button
        type="button"
        onClick={() => land(nearby.id)}
        className="glass brackets group hover:border-amber/60 flex items-center gap-3 px-5 py-3 text-left transition-colors"
      >
        <kbd className="border-amber/60 text-amber hidden border px-2 py-0.5 font-mono text-xs sm:inline">
          E
        </kbd>
        <span className="text-bone/85 text-sm">
          <span className="sm:hidden">Tap to land on </span>
          <span className="hidden sm:inline">Land on </span>
          <span className="text-bone font-medium">{nearby.label}</span>
          <span className="text-bone/55"> · {nearby.caption}</span>
        </span>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        audio.cue("engage");
        startTour();
      }}
      className="bg-amber text-void hover:bg-amber-hover inline-flex min-h-12 items-center gap-2.5 rounded-full px-6 text-sm font-medium whitespace-nowrap shadow-[0_10px_40px_-10px_rgb(255_179_92/0.6)] transition-[background-color,transform] duration-200 active:scale-[0.98]"
    >
      <Navigation aria-hidden className="size-4" />
      Start autopilot tour
    </button>
  );
}

export function Hud({ onClassic }: { onClassic: () => void }) {
  const muted = useOrbit((s) => s.muted);
  const setMuted = useOrbit((s) => s.setMuted);
  const indexOpen = useOrbit((s) => s.indexOpen);
  const setIndexOpen = useOrbit((s) => s.setIndexOpen);
  const landedId = useOrbit((s) => s.landedId);
  const leave = useOrbit((s) => s.leave);
  const titleVisible = useOrbit((s) => s.titleVisible);
  const { profile } = portfolio;

  return (
    <>
      {/* Screen-edge brackets: the cockpit frame. */}
      <div
        aria-hidden
        className="brackets pointer-events-none fixed inset-3 z-10 [--bracket:rgb(239_230_214/0.28)] sm:inset-4"
      />

      <header className="from-void/70 pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-3 bg-linear-to-b to-transparent p-4 pb-10 sm:p-6 sm:pb-12">
        <div
          className={`min-w-0 transition-[opacity,filter] duration-700 ease-[var(--ease-out-expo)] ${
            titleVisible ? "opacity-0 blur-sm" : "opacity-100"
          }`}
        >
          <p
            translate="no"
            className="font-display text-bone text-sm font-semibold tracking-[0.08em] uppercase sm:text-base"
          >
            {profile.name}
          </p>
          <p className="text-bone/60 mt-0.5 hidden text-xs sm:block">{profile.headline}</p>
        </div>
        <div className="pointer-events-auto flex shrink-0 flex-wrap justify-end gap-2">
          <IconButton
            label="Projects"
            pressed={indexOpen}
            onClick={() => {
              if (landedId) leave();
              setIndexOpen(!indexOpen);
            }}
          >
            <LayoutList aria-hidden className="size-4" />
            <span className="hidden sm:inline">Projects</span>
          </IconButton>
          <IconButton
            label="Sound"
            pressed={!muted}
            onClick={() => {
              setMuted(!muted);
              audio.setMuted(!muted);
            }}
          >
            {muted ? <VolumeX aria-hidden className="size-4" /> : <Volume2 aria-hidden className="size-4" />}
          </IconButton>
          <IconButton label="Switch to classic view" onClick={onClassic}>
            Classic view
          </IconButton>
        </div>
      </header>

      <AutopilotAnnouncer />
      {/* Three columns so the prompt can never overlap the readouts or radar.
          Below md the prompt takes its own row above them. */}
      <div
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 grid grid-cols-[1fr_auto_1fr] items-end gap-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition-[opacity,filter] duration-700 ease-[var(--ease-out-expo)] sm:p-6 ${
          landedId ? "opacity-0 blur-sm [&_*]:!pointer-events-none" : "opacity-100"
        }`}
        inert={!!landedId}
      >
        {/* Readouts are for mouse/keyboard pilots; on touch the thumbstick owns that corner. */}
        <div className="pointer-events-auto col-start-1 hidden self-end justify-self-start sm:pointer-fine:block">
          <Readouts />
        </div>
        <div className="pointer-events-auto col-start-2 justify-self-center max-md:col-span-3 max-md:col-start-1 max-md:row-start-1">
          <CenterPrompt />
        </div>
        <div className="pointer-events-auto col-start-3 justify-self-end">
          <Radar />
        </div>
      </div>
    </>
  );
}
