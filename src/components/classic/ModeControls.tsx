"use client";

import { Orbit } from "lucide-react";
import { switchMode } from "@/lib/mode";
import { useOrbit } from "@/lib/store";

export function LaunchButton({
  variant = "ghost",
  children,
}: {
  variant?: "ghost" | "primary";
  children?: React.ReactNode;
}) {
  const look =
    variant === "primary"
      ? "bg-amber text-void hover:bg-amber-hover"
      : "border border-bone/25 text-bone hover:border-bone/60 hover:bg-bone/[0.06]";
  return (
    <button
      type="button"
      onClick={() => switchMode("3d")}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 px-4 text-sm font-medium whitespace-nowrap transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] ${look}`}
    >
      <Orbit aria-hidden className="size-4" />
      {children ?? "Launch 3D"}
    </button>
  );
}

const REASONS: Record<string, string> = {
  "reduced-motion": "You’re seeing the classic view because your device asks for reduced motion.",
  "low-power": "You’re seeing the classic view because this device looks low on power.",
};

/** Explains why the classic view was chosen automatically, with a way out. */
export function ReasonNotice() {
  const reason = useOrbit((s) => s.classicReason);
  if (!reason || !REASONS[reason]) return null;
  return (
    <div role="note" className="border-bone/15 bg-bone/[0.03] text-bone/80 border px-4 py-3 text-sm">
      {REASONS[reason]} The same portfolio also exists as an explorable 3D solar system.{" "}
      <button type="button" onClick={() => switchMode("3d")} className="link text-bone">
        Launch it anyway
      </button>
      .
    </div>
  );
}
