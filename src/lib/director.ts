/**
 * The director turns state changes into camera choreography.
 *
 * Landing: GSAP tweens `runtime.landing.progress` 0 → 1 (CameraRig blends the
 * chase camera into the framed pose) and slows the universe clock so the body
 * holds still while the visitor reads. Leaving reverses both.
 *
 * Tour: whenever the ship is idle mid-tour, it sets the autopilot to the next
 * stop. The autopilot lands on arrival, which pauses the tour until the
 * visitor presses "Next stop".
 */
import gsap from "gsap";
import { audio } from "./audio";
import { runtime } from "./runtime";
import { useOrbit } from "./store";
import { BODY_BY_ID, TOUR_ORDER, bodyPosition } from "./world";

export function startDirector() {
  const unsubscribe = useOrbit.subscribe((state, prev) => {
    if (state.landedId !== prev.landedId) {
      if (state.landedId) {
        const body = BODY_BY_ID.get(state.landedId);
        if (body) {
          bodyPosition(
            body,
            runtime.time,
            runtime.landing.anchor,
            body.kind === "belt" ? runtime.ship.position : undefined,
          );
        }
        runtime.landing.targetId = state.landedId;
        gsap.to(runtime.landing, { progress: 1, duration: 2.4, ease: "expo.inOut", overwrite: true });
        gsap.to(runtime, { timeScale: 0.03, duration: 1.8, ease: "power2.out", overwrite: true });
        audio.cue("land");
      } else {
        gsap.to(runtime.landing, {
          progress: 0,
          duration: 1.7,
          ease: "expo.inOut",
          overwrite: true,
          onComplete: () => {
            runtime.landing.targetId = null;
          },
        });
        gsap.to(runtime, { timeScale: 1, duration: 3, ease: "power2.in", overwrite: true });
        audio.cue("leave");
      }
    }

    if (state.autopilotTarget && state.autopilotTarget !== prev.autopilotTarget) audio.cue("engage");

    const idle = state.phase === "flight" && !state.landedId && !state.autopilotTarget;
    if (state.touring && idle) {
      if (state.tourIndex < TOUR_ORDER.length) {
        state.setAutopilot(TOUR_ORDER[state.tourIndex]);
      } else {
        state.stopTour();
        state.unlock("tour-complete");
      }
    }
  });
  return unsubscribe;
}
