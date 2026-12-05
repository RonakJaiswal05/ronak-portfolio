import { ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export function Badge({ children, tint }: { children: ReactNode; tint?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 border border-bone/15 bg-bone/[0.04] px-2 py-1 font-mono text-[11px] tracking-wide text-bone/80"
      style={tint ? { borderColor: `color-mix(in oklab, ${tint} 40%, transparent)` } : undefined}
    >
      {tint && <span aria-hidden className="size-1.5 rounded-full" style={{ background: tint }} />}
      {children}
    </span>
  );
}

type ActionProps = ComponentProps<"a"> & { variant?: "primary" | "ghost"; external?: boolean };

/** Link styled as an action. Primary is the single amber call to action. */
export function ActionLink({ variant = "ghost", external, className = "", children, ...rest }: ActionProps) {
  const base =
    "group inline-flex min-h-11 items-center gap-2 px-4 text-sm font-medium transition-[background-color,border-color,color,transform] duration-200 ease-out active:scale-[0.98]";
  const look =
    variant === "primary"
      ? "bg-amber text-void hover:bg-[#ffc47e]"
      : "border border-bone/25 text-bone hover:border-bone/60 hover:bg-bone/[0.06]";
  return (
    <a
      className={`${base} ${look} ${className}`}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {children}
      {external && (
        <ArrowUpRight
          aria-hidden
          className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      )}
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  );
}

/** Small measured label: dates, counts, coordinates. Not a heading decoration. */
export function Meta({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-mono text-xs tracking-wide text-bone/60 ${className}`}>{children}</p>;
}
