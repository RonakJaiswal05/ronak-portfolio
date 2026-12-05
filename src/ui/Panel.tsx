"use client";

import { ArrowRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { portfolio } from "@/content/portfolio";
import { audio } from "@/lib/audio";
import { useOrbit } from "@/lib/store";
import { focusFlight } from "@/lib/input";
import { BODIES, BODY_BY_ID, PLANET_BODIES, TOUR_ORDER } from "@/lib/world";
import {
  AboutContent,
  ContactContent,
  ExperienceContent,
  ProjectContent,
  SecretContent,
  SkillsContent,
} from "@/components/content/sections";

function PanelBody({ id }: { id: string }) {
  if (id === "index") return <ProjectsIndex />;
  const body = BODY_BY_ID.get(id);
  if (!body) return null;
  switch (body.kind) {
    case "sun":
      return <AboutContent />;
    case "planet":
      return <ProjectContent project={body.project!} />;
    case "belt":
      return <SkillsContent />;
    case "comet":
      return <ExperienceContent />;
    case "station":
      return <ContactContent />;
    case "secret":
      return <SecretContent />;
  }
}

/** The other places in the system: the same destinations the radar blips offer, as full-size rows. */
const OTHER_STOPS = BODIES.filter(
  (b) => b.kind === "sun" || b.kind === "belt" || b.kind === "comet" || b.kind === "station",
);

/** All projects in one list, reachable from the HUD without flying anywhere. */
function ProjectsIndex() {
  const setAutopilot = useOrbit((s) => s.setAutopilot);
  const setIndexOpen = useOrbit((s) => s.setIndexOpen);
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-bone text-2xl leading-[1.1] font-semibold tracking-[-0.02em] sm:text-3xl">
          Projects
        </h2>
        <p className="text-bone/75 text-body mt-2">Each planet is one of these. Pick one to fly there.</p>
      </div>
      <ul className="divide-bone/10 border-bone/10 divide-y border-y">
        {PLANET_BODIES.map((b) => (
          <li key={b.id}>
            <button
              type="button"
              onClick={() => {
                setIndexOpen(false);
                setAutopilot(b.id);
              }}
              className="group hover:bg-bone/[0.04] flex w-full items-center gap-4 py-3 text-left transition-colors"
            >
              <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: b.color }} />
              <span className="min-w-0 flex-1">
                <span className="text-bone block font-medium">{b.label}</span>
                <span className="text-bone/60 block text-sm">{b.project?.tagline}</span>
              </span>
              <span className="text-bone/60 group-hover:text-amber flex items-center gap-1 text-xs transition-colors">
                Fly there
                <ArrowRight aria-hidden className="size-3.5" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <section>
        <h3 className="text-bone/90 text-sm font-medium">Elsewhere in the system</h3>
        <ul className="divide-bone/10 border-bone/10 mt-3 divide-y border-y">
          {OTHER_STOPS.map((b) => (
            <li key={b.id}>
              <button
                type="button"
                onClick={() => {
                  setIndexOpen(false);
                  setAutopilot(b.id);
                }}
                className="group hover:bg-bone/[0.04] flex w-full items-center gap-4 py-3 text-left transition-colors"
              >
                <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: b.color }} />
                <span className="min-w-0 flex-1">
                  <span className="text-bone block font-medium">{b.label}</span>
                  <span className="text-bone/60 block text-sm">{b.caption}</span>
                </span>
                <span className="text-bone/60 group-hover:text-amber flex items-center gap-1 text-xs transition-colors">
                  Fly there
                  <ArrowRight aria-hidden className="size-3.5" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="text-bone/90 text-sm font-medium">More work</h3>
        <ul className="mt-3 space-y-3">
          {portfolio.sideProjects.map((p) => (
            <li key={p.name} className="text-sm">
              <span className="text-bone">{p.name}</span>
              <span className="text-bone/55"> · {p.kind}</span>
              <p className="text-bone/70 mt-0.5">{p.description}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/**
 * The content panel. Docks right on wide screens, rises as a bottom sheet on
 * narrow ones. It waits for the camera to arrive before resolving in (blur to
 * sharp), moves focus into itself, and hands focus back when it closes.
 */
export function Panel() {
  const landedId = useOrbit((s) => s.landedId);
  const indexOpen = useOrbit((s) => s.indexOpen);
  const touring = useOrbit((s) => s.touring);
  const tourIndex = useOrbit((s) => s.tourIndex);
  const leave = useOrbit((s) => s.leave);
  const setIndexOpen = useOrbit((s) => s.setIndexOpen);
  const continueTour = useOrbit((s) => s.continueTour);
  const stopTour = useOrbit((s) => s.stopTour);

  const id = landedId ?? (indexOpen ? "index" : null);
  const open = id !== null;
  // Keep the last content mounted while the panel animates out.
  const [shownId, setShownId] = useState(id);
  if (id && id !== shownId) setShownId(id);

  const dialog = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) {
      // The button that opened the panel may be gone (the land prompt unmounts
      // on landing); fall back to the flight view so keyboard pilots can fly on.
      const target = returnFocus.current;
      if (target?.isConnected && !target.closest("[inert]")) target.focus({ preventScroll: true });
      else focusFlight();
      return;
    }
    returnFocus.current = document.activeElement as HTMLElement | null;
    // Wait for the camera fly-in before moving focus (and the screen reader) here.
    const timer = setTimeout(
      () => {
        const h = dialog.current?.querySelector<HTMLElement>("h2");
        if (h) {
          h.tabIndex = -1;
          h.focus({ preventScroll: true });
        }
        scroller.current?.scrollTo({ top: 0 });
      },
      landedId ? 1100 : 50,
    );
    audio.cue("open");
    return () => clearTimeout(timer);
  }, [open, shownId, landedId]);

  const close = () => {
    audio.cue("close");
    if (landedId) leave();
    else setIndexOpen(false);
  };

  const isLastStop = tourIndex >= TOUR_ORDER.length - 1;
  const label = shownId === "index" ? "Destinations" : (BODY_BY_ID.get(shownId ?? "")?.caption ?? "");

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="false"
      aria-label={label}
      aria-hidden={!open}
      inert={!open}
      data-open={open}
      className={[
        "glass brackets fixed z-30 flex flex-col",
        // Mobile: bottom sheet. Desktop: right-hand dock.
        "inset-x-2 bottom-2 max-h-[64dvh] sm:inset-x-auto sm:top-20 sm:right-5 sm:bottom-5 sm:max-h-none sm:w-[min(520px,max(400px,44vw))]",
        "transition-[opacity,transform,filter] ease-[var(--ease-out-expo)]",
        open
          ? `blur-0 translate-y-0 opacity-100 duration-700 sm:translate-x-0 ${landedId ? "delay-[900ms]" : "delay-0"}`
          : "pointer-events-none translate-y-6 opacity-0 blur-sm duration-300 sm:translate-x-6 sm:translate-y-0",
      ].join(" ")}
    >
      {/* Scrolling lives on an inner element so the corner brackets (drawn just
          outside the box) never create a horizontal scrollbar. */}
      <div ref={scroller} className="panel-scroll flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="border-bone/10 bg-panel/80 sticky top-0 z-10 flex items-center justify-between gap-3 border-b px-5 py-3 backdrop-blur-md">
          <p className="text-bone/60 font-mono text-xs tracking-[0.18em] uppercase">
            {touring && landedId ? `Tour · stop ${tourIndex + 1} of ${TOUR_ORDER.length}` : label}
          </p>
          <button
            type="button"
            onClick={close}
            className="text-bone/70 hover:text-bone -mr-2 inline-flex min-h-10 items-center gap-2 px-2 text-xs transition-colors"
          >
            {landedId ? "Leave orbit" : "Close"}
            <kbd
              aria-hidden
              className="border-bone/20 text-bone/60 hidden border px-1.5 py-0.5 font-mono text-xs sm:inline"
            >
              Esc
            </kbd>
            <X aria-hidden className="size-4 sm:hidden" />
          </button>
        </div>
        <div className="flex-1 px-5 py-6 sm:px-7">{shownId && <PanelBody id={shownId} />}</div>
        {touring && landedId && (
          <div className="border-bone/10 bg-panel/85 sticky bottom-0 flex items-center justify-between gap-3 border-t px-5 py-3 backdrop-blur-md">
            <button
              type="button"
              onClick={stopTour}
              className="text-bone/70 hover:text-bone min-h-10 text-sm"
            >
              End tour
            </button>
            <button
              type="button"
              onClick={() => {
                audio.cue("select");
                continueTour();
              }}
              className="bg-amber text-void hover:bg-amber-hover inline-flex min-h-11 items-center gap-2 px-5 text-sm font-medium transition-[background-color,transform] active:scale-[0.98]"
            >
              {isLastStop ? "Finish tour" : "Next stop"}
              <ArrowRight aria-hidden className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
