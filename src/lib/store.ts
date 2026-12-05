/**
 * App-level state that the UI reacts to: which mode we're in, what's nearby,
 * what's open, achievements. Per-frame physics lives in `runtime.ts` instead.
 */
import { create } from "zustand";
import { PLANET_BODIES } from "./world";

export type ViewMode = "classic" | "3d";
/**
 * standby: intro screen, nothing 3D loaded yet · loading: scene building after Engage
 * ready: built, warp about to start · warp: hyperspace drop · flight: in control
 */
export type Phase = "standby" | "loading" | "ready" | "warp" | "flight";

export interface Toast {
  id: number;
  title: string;
  body: string;
}

export interface Achievement {
  id: string;
  title: string;
  body: string;
}

export const ACHIEVEMENTS: Record<string, Achievement> = {
  "first-landing": {
    id: "first-landing",
    title: "First contact",
    body: "You landed somewhere. It gets better.",
  },
  "speed-demon": { id: "speed-demon", title: "Afterburner", body: "Held full boost. The engines approve." },
  "comet-chaser": { id: "comet-chaser", title: "Comet chaser", body: "Caught the comet mid-orbit." },
  cartographer: {
    id: "cartographer",
    title: "Cartographer",
    body: "Every project visited. Something new just appeared on the radar…",
  },
  "secret-found": { id: "secret-found", title: "Off the map", body: "You found the hidden world." },
  "tour-complete": { id: "tour-complete", title: "Grand tour", body: "Completed the full autopilot tour." },
  konami: { id: "konami", title: "Old habits", body: "↑↑↓↓←→←→BA. Barrel roll engaged." },
};

interface OrbitState {
  mode: ViewMode;
  /** True once the client has decided which mode to show. */
  modeResolved: boolean;
  /** Why the classic view was chosen automatically (shown as a hint). */
  classicReason: string | null;
  phase: Phase;
  loadProgress: number;
  loadLabel: string;

  nearbyId: string | null;
  landedId: string | null;
  autopilotTarget: string | null;
  touring: boolean;
  tourIndex: number;

  visited: string[];
  achievements: string[];
  toasts: Toast[];
  secretUnlocked: boolean;
  muted: boolean;
  /** Projects index panel opened from the HUD. */
  indexOpen: boolean;
  /** The intro title card is on screen (the HUD hides its own name meanwhile). */
  titleVisible: boolean;

  setMode: (mode: ViewMode, reason?: string | null) => void;
  setPhase: (phase: Phase) => void;
  setLoad: (progress: number, label: string) => void;
  setNearby: (id: string | null) => void;
  land: (id: string) => void;
  leave: () => void;
  setAutopilot: (id: string | null) => void;
  startTour: () => void;
  stopTour: () => void;
  /** Advance the tour and take off in one update, so the director never sees a stale index. */
  continueTour: () => void;
  unlock: (id: string) => void;
  dismissToast: (id: number) => void;
  setMuted: (muted: boolean) => void;
  setIndexOpen: (open: boolean) => void;
}

let toastId = 0;

export const useOrbit = create<OrbitState>((set, get) => ({
  mode: "classic",
  modeResolved: false,
  classicReason: null,
  phase: "standby",
  loadProgress: 0,
  loadLabel: "Plotting a course",

  nearbyId: null,
  landedId: null,
  autopilotTarget: null,
  touring: false,
  tourIndex: 0,

  visited: [],
  achievements: [],
  toasts: [],
  secretUnlocked: false,
  muted: false,
  indexOpen: false,
  titleVisible: false,

  setMode: (mode, reason = null) => set({ mode, modeResolved: true, classicReason: reason }),
  setPhase: (phase) => set({ phase }),
  setLoad: (loadProgress, loadLabel) => set({ loadProgress, loadLabel }),
  setNearby: (nearbyId) => {
    if (get().nearbyId !== nearbyId) set({ nearbyId });
  },

  land: (id) => {
    const { visited, unlock } = get();
    const nextVisited = visited.includes(id) ? visited : [...visited, id];
    set({ landedId: id, autopilotTarget: null, visited: nextVisited, indexOpen: false });
    unlock("first-landing");
    if (id === "comet") unlock("comet-chaser");
    if (id === "secret") unlock("secret-found");
    const allPlanets = PLANET_BODIES.every((p) => nextVisited.includes(p.id));
    if (allPlanets && !get().secretUnlocked) {
      set({ secretUnlocked: true });
      unlock("cartographer");
    }
  },
  leave: () => set({ landedId: null }),

  setAutopilot: (autopilotTarget) => set({ autopilotTarget }),
  startTour: () =>
    set({ touring: true, tourIndex: 0, landedId: null, autopilotTarget: null, indexOpen: false }),
  stopTour: () => set({ touring: false, autopilotTarget: null }),
  continueTour: () => set((s) => ({ tourIndex: s.tourIndex + 1, landedId: null })),

  unlock: (id) => {
    const { achievements } = get();
    const achievement = ACHIEVEMENTS[id];
    if (!achievement || achievements.includes(id)) return;
    toastId += 1;
    set((s) => ({
      achievements: [...s.achievements, id],
      toasts: [...s.toasts, { id: toastId, title: achievement.title, body: achievement.body }],
    }));
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  setMuted: (muted) => {
    try {
      localStorage.setItem("orbit:muted", muted ? "1" : "0");
    } catch {
      /* storage can be unavailable in private modes */
    }
    set({ muted });
  },
  setIndexOpen: (indexOpen) => set({ indexOpen }),
}));

/**
 * Flight log: visited bodies, achievements and the secret planet persist in
 * localStorage, so a returning visitor keeps their progress (and the hidden
 * world stays on the map once found). Restored by `restoreFlightLog()`.
 */
const LOG_KEY = "orbit:log";

export function restoreFlightLog() {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    if (!raw) return;
    const log = JSON.parse(raw) as Partial<Pick<OrbitState, "visited" | "achievements" | "secretUnlocked">>;
    const valid = (ids: unknown, known: (id: string) => boolean) =>
      Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string" && known(id)) : [];
    useOrbit.setState({
      visited: valid(log.visited, () => true),
      achievements: valid(log.achievements, (id) => id in ACHIEVEMENTS),
      secretUnlocked: log.secretUnlocked === true,
    });
  } catch {
    /* corrupt or unavailable storage: start fresh */
  }
}

if (typeof window !== "undefined") {
  useOrbit.subscribe((s, prev) => {
    if (
      s.visited === prev.visited &&
      s.achievements === prev.achievements &&
      s.secretUnlocked === prev.secretUnlocked
    )
      return;
    try {
      localStorage.setItem(
        LOG_KEY,
        JSON.stringify({
          visited: s.visited,
          achievements: s.achievements,
          secretUnlocked: s.secretUnlocked,
        }),
      );
    } catch {
      /* storage can be unavailable in private modes */
    }
  });
}
