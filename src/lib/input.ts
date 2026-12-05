/**
 * Keyboard and pointer input → `runtime.input`.
 *
 * Desktop: WASD / arrows to fly, Shift to boost, R/F (or Space/Ctrl) for
 * vertical thrust, drag anywhere on the scene to steer.
 * Touch: the same drag steers; the virtual joystick (see Joystick.tsx)
 * provides thrust and yaw.
 */
import { runtime } from "./runtime";

const KEYS = {
  forward: ["KeyW", "ArrowUp"],
  back: ["KeyS", "ArrowDown"],
  left: ["KeyA", "ArrowLeft"],
  right: ["KeyD", "ArrowRight"],
  up: ["KeyR", "Space"],
  down: ["KeyF", "ControlLeft", "ControlRight"],
  boost: ["ShiftLeft", "ShiftRight"],
};

const held = new Set<string>();

/** The focusable flight view (registered by `attachFlightInput`). */
let flightSurface: HTMLElement | null = null;

/** Move focus to the flight view, e.g. when a panel closes or the warp ends. */
export function focusFlight() {
  flightSurface?.focus({ preventScroll: true });
}

/**
 * Flight keys and single-letter shortcuts only apply while the flight view
 * (or nothing in particular) has focus. A focused button keeps Space/Enter,
 * an open panel keeps its arrow keys, and shortcuts can't fire by accident
 * from elsewhere on the page (WCAG 2.1.4).
 */
export function isFlightContext(target: EventTarget | null) {
  if (!target || target === document.body || target === document.documentElement) return true;
  return !!flightSurface && flightSurface.contains(target as Node);
}

function sync() {
  const any = (codes: string[]) => codes.some((c) => held.has(c));
  const input = runtime.input;
  input.forward = (any(KEYS.forward) ? 1 : 0) - (any(KEYS.back) ? 1 : 0);
  input.yaw = (any(KEYS.right) ? 1 : 0) - (any(KEYS.left) ? 1 : 0);
  input.lift = (any(KEYS.up) ? 1 : 0) - (any(KEYS.down) ? 1 : 0);
  input.boost = any(KEYS.boost);
}

/** Attach flight listeners. `surface` receives drag-to-steer. Returns a cleanup function. */
export function attachFlightInput(surface: HTMLElement) {
  flightSurface = surface;
  const onKeyDown = (e: KeyboardEvent) => {
    if (!isFlightContext(e.target) || e.metaKey || e.altKey) return;
    const flightKey = Object.values(KEYS).some((codes) => codes.includes(e.code));
    if (!flightKey) return;
    // Space and arrows would otherwise scroll the page.
    if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
    held.add(e.code);
    sync();
  };
  const onKeyUp = (e: KeyboardEvent) => {
    held.delete(e.code);
    sync();
  };
  const clear = () => {
    held.clear();
    sync();
    runtime.input.steer.x = runtime.input.steer.y = 0;
  };

  let dragId: number | null = null;
  let origin = { x: 0, y: 0 };
  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragId = e.pointerId;
    origin = { x: e.clientX, y: e.clientY };
    surface.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerId !== dragId) return;
    const range = Math.min(window.innerWidth, window.innerHeight) * 0.22;
    runtime.input.steer.x = Math.max(-1, Math.min(1, (e.clientX - origin.x) / range));
    runtime.input.steer.y = Math.max(-1, Math.min(1, (e.clientY - origin.y) / range));
  };
  const onPointerUp = (e: PointerEvent) => {
    if (e.pointerId !== dragId) return;
    dragId = null;
    runtime.input.steer.x = runtime.input.steer.y = 0;
  };

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", clear);
  surface.addEventListener("pointerdown", onPointerDown);
  surface.addEventListener("pointermove", onPointerMove);
  surface.addEventListener("pointerup", onPointerUp);
  surface.addEventListener("pointercancel", onPointerUp);
  return () => {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", clear);
    surface.removeEventListener("pointerdown", onPointerDown);
    surface.removeEventListener("pointermove", onPointerMove);
    surface.removeEventListener("pointerup", onPointerUp);
    surface.removeEventListener("pointercancel", onPointerUp);
    clear();
  };
}
