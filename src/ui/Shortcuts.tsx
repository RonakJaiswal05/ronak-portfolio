"use client";

import gsap from "gsap";
import { useEffect } from "react";
import { audio } from "@/lib/audio";
import { runtime } from "@/lib/runtime";
import { useOrbit } from "@/lib/store";

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "KeyB",
  "KeyA",
];

/**
 * Global keys in 3D mode: E land, Esc leave / close, T tour, M mute.
 * Also listens for the Konami code, which earns a barrel roll.
 */
export function Shortcuts() {
  useEffect(() => {
    let konami = 0;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)) return;
      const s = useOrbit.getState();
      if (s.mode !== "3d" || s.phase !== "flight") return;

      konami = e.code === KONAMI[konami] ? konami + 1 : e.code === KONAMI[0] ? 1 : 0;
      if (konami === KONAMI.length) {
        konami = 0;
        s.unlock("konami");
        gsap.fromTo(
          runtime.ship.trick,
          { roll: 0 },
          { roll: Math.PI * 2, duration: 1.4, ease: "power3.inOut" },
        );
      }

      switch (e.code) {
        case "KeyE":
          if (s.nearbyId && !s.landedId) s.land(s.nearbyId);
          break;
        case "Escape":
          if (s.landedId) {
            audio.cue("close");
            s.leave();
          } else if (s.indexOpen) s.setIndexOpen(false);
          else if (s.autopilotTarget) s.stopTour();
          break;
        case "KeyT":
          if (s.touring) s.stopTour();
          else {
            audio.cue("engage");
            s.startTour();
          }
          break;
        case "KeyM":
          s.setMuted(!s.muted);
          audio.setMuted(!s.muted);
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
