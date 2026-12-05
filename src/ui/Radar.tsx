"use client";

import { useEffect, useRef, useState } from "react";
import { Vector3 } from "three";
import { audio } from "@/lib/audio";
import { runtime } from "@/lib/runtime";
import { useOrbit } from "@/lib/store";
import { BELT, BODIES, BODY_BY_ID, COMET_ORBIT, WORLD_BOUNDS, bodyPosition } from "@/lib/world";

const pos = new Vector3();
/** Precomputed comet path, drawn as a dotted ellipse. */
const COMET_PATH = Array.from({ length: 90 }, (_, i) => {
  const p = bodyPosition(
    BODIES.find((b) => b.kind === "comet")!,
    (i / 90) * COMET_ORBIT.period,
    new Vector3(),
  );
  return [p.x, p.z] as const;
});

/**
 * Top-down radar of the whole system. Drawn on a canvas each frame; every body
 * also gets a real <button> positioned over its blip, so the radar is usable
 * by keyboard and screen reader, and clicking a blip engages the autopilot.
 */
export function Radar() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const buttons = useRef<Map<string, HTMLButtonElement>>(new Map());
  const secretUnlocked = useOrbit((s) => s.secretUnlocked);
  const nearbyId = useOrbit((s) => s.nearbyId);
  const autopilotTarget = useOrbit((s) => s.autopilotTarget);
  const setAutopilot = useOrbit((s) => s.setAutopilot);
  const stopTour = useOrbit((s) => s.stopTour);
  const leave = useOrbit((s) => s.leave);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const size = el.clientWidth;
      // Hidden (classic view, collapsed layout): nothing to draw, and a zero
      // size would give negative arc radii below.
      if (size < 32) return;
      const dpr = Math.min(window.devicePixelRatio, 2);
      if (el.width !== size * dpr) {
        el.width = el.height = size * dpr;
      }
      const c = size / 2;
      const scale = (size / 2 - 8) / (WORLD_BOUNDS * 0.95);
      const { secretUnlocked: secret, autopilotTarget: target } = useOrbit.getState();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // Range rings
      ctx.strokeStyle = "rgba(239,230,214,0.08)";
      ctx.lineWidth = 1;
      for (const body of BODIES) {
        if (body.kind !== "planet" && body.kind !== "station") continue;
        ctx.beginPath();
        ctx.arc(c, c, body.orbit.radius * scale, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Belt band
      ctx.strokeStyle = "rgba(201,183,154,0.22)";
      ctx.lineWidth = BELT.width * 2 * scale;
      ctx.setLineDash([1, 2]);
      ctx.beginPath();
      ctx.arc(c, c, BELT.radius * scale, 0, Math.PI * 2);
      ctx.stroke();
      // Comet path
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(159,216,255,0.25)";
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      COMET_PATH.forEach(([x, z], i) =>
        i ? ctx.lineTo(c + x * scale, c + z * scale) : ctx.moveTo(c + x * scale, c + z * scale),
      );
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      // Bodies
      for (const body of BODIES) {
        if (body.kind === "belt" || (body.kind === "secret" && !secret)) continue;
        bodyPosition(body, runtime.time, pos);
        const x = c + pos.x * scale;
        const y = c + pos.z * scale;
        const r = body.kind === "sun" ? 4.5 : body.kind === "station" ? 2.5 : 2 + body.radius * 0.5;
        ctx.fillStyle = body.color;
        ctx.globalAlpha = body.id === target ? 1 : 0.85;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        if (body.id === target) {
          ctx.strokeStyle = "#ffb35c";
          ctx.beginPath();
          ctx.arc(x, y, r + 4 + Math.sin(performance.now() / 200) * 1.2, 0, Math.PI * 2);
          ctx.stroke();
        }
        const btn = buttons.current.get(body.id);
        if (btn) btn.style.transform = `translate(${x - 12}px, ${y - 12}px)`;
      }
      ctx.globalAlpha = 1;
      const beltBtn = buttons.current.get("belt");
      if (beltBtn) {
        const a = Math.atan2(runtime.ship.position.z, runtime.ship.position.x);
        beltBtn.style.transform = `translate(${c + Math.cos(a) * BELT.radius * scale - 12}px, ${c + Math.sin(a) * BELT.radius * scale - 12}px)`;
      }

      // Ship: an arrow pointing along its heading.
      const s = runtime.ship;
      const sx = c + s.position.x * scale;
      const sy = c + s.position.z * scale;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-s.yaw);
      ctx.fillStyle = "#efe6d6";
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(4, 4);
      ctx.lineTo(0, 2);
      ctx.lineTo(-4, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  const go = (id: string) => {
    audio.cue("engage");
    stopTour();
    leave();
    useOrbit.getState().setIndexOpen(false);
    setAutopilot(id);
  };

  // One shared caption, anchored to the radar's right edge so it never runs
  // off-screen: the hovered or focused blip, else whatever is in range.
  const [pointed, setPointed] = useState<string | null>(null);
  const captionBody = BODY_BY_ID.get(pointed ?? nearbyId ?? "");

  return (
    <nav aria-label="Radar: choose a destination" className="glass brackets relative p-1.5">
      <p
        aria-hidden
        className={`border-bone/15 text-bone bg-ink/95 pointer-events-none absolute right-0 bottom-full mb-2 max-w-[calc(100vw-2rem)] truncate border px-2 py-1 font-mono text-xs transition-opacity duration-150 ${
          captionBody ? "opacity-100" : "opacity-0"
        }`}
      >
        {captionBody ? `${captionBody.label} · ${captionBody.caption}` : " "}
      </p>
      <div ref={wrap} className="relative size-[132px] sm:size-[176px]">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
        {BODIES.filter((b) => b.kind !== "secret" || secretUnlocked).map((b) => (
          <button
            key={b.id}
            type="button"
            ref={(el) => {
              if (el) buttons.current.set(b.id, el);
              else buttons.current.delete(b.id);
            }}
            onClick={() => go(b.id)}
            onMouseEnter={() => {
              audio.cue("hover");
              setPointed(b.id);
            }}
            onMouseLeave={() => setPointed((p) => (p === b.id ? null : p))}
            onFocus={() => setPointed(b.id)}
            onBlur={() => setPointed((p) => (p === b.id ? null : p))}
            className={`absolute top-0 left-0 rounded-full outline-offset-0 will-change-transform ${b.kind === "sun" ? "m-1.5 size-3" : "m-1 size-4"}`}
            aria-label={`Autopilot to ${b.label}, ${b.caption}`}
            aria-current={autopilotTarget === b.id ? "location" : undefined}
          />
        ))}
      </div>
    </nav>
  );
}
