"use client";

import { useEffect, useRef, useState } from "react";
import { runtime } from "@/lib/runtime";
import { useOrbit } from "@/lib/store";

const RADIUS = 52;

/**
 * Virtual thumbstick for touch screens: up/down is thrust, left/right is yaw.
 * Pushing to the rim engages boost. Only rendered on coarse pointers.
 */
export function Joystick() {
  const [coarse, setCoarse] = useState(false);
  const knob = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);
  // Only while actually flying: hidden during the intro and while landed.
  const flying = useOrbit((s) => s.phase === "flight" && !s.landedId);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const update = () => setCoarse(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (flying) return;
    pointer.current = null;
    runtime.input.joystick.x = runtime.input.joystick.y = 0;
    runtime.input.boost = false;
  }, [flying]);

  if (!coarse || !flying) return null;

  const move = (clientX: number, clientY: number) => {
    const rect = base.current!.getBoundingClientRect();
    let dx = clientX - (rect.left + rect.width / 2);
    let dy = clientY - (rect.top + rect.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS;
      dy = (dy / len) * RADIUS;
    }
    runtime.input.joystick.x = dx / RADIUS;
    runtime.input.joystick.y = dy / RADIUS;
    runtime.input.boost = len > RADIUS * 0.98 && dy < 0;
    if (knob.current) knob.current.style.transform = `translate(${dx}px, ${dy}px)`;
  };

  const release = () => {
    pointer.current = null;
    runtime.input.joystick.x = runtime.input.joystick.y = 0;
    runtime.input.boost = false;
    if (knob.current) knob.current.style.transform = "translate(0, 0)";
  };

  return (
    <div
      ref={base}
      role="presentation"
      className="glass fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-5 z-20 grid size-[124px] touch-none place-items-center rounded-full"
      onPointerDown={(e) => {
        pointer.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => e.pointerId === pointer.current && move(e.clientX, e.clientY)}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <div aria-hidden className="border-bone/10 absolute inset-3 rounded-full border" />
      <div
        ref={knob}
        aria-hidden
        className="border-amber/70 bg-amber/20 size-12 rounded-full border transition-transform duration-75"
      />
    </div>
  );
}
