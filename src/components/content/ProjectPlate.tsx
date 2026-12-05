import type { Project } from "@/content/types";
import { resolveLook } from "@/lib/world";

/**
 * Stand-in for a project screenshot until real ones are added: a browser frame
 * tinted with the project's planet palette, showing its domain and name. It
 * says what it is ("preview") rather than pretending to be a screenshot.
 */
export function ProjectPlate({ project }: { project: Project }) {
  const look = resolveLook(project);
  const [dark, mid, light] = look.palette;
  const domain = project.liveUrl
    ? new URL(project.liveUrl).hostname.replace(/^www\./, "")
    : `${project.slug}`;
  return (
    <figure
      className="border-bone/12 overflow-hidden border"
      aria-label={`${project.name} preview placeholder`}
    >
      <div className="border-bone/10 flex items-center gap-2 border-b bg-[#0d0d16] px-3 py-2">
        <span aria-hidden className="flex gap-1.5">
          <span className="bg-bone/20 size-2 rounded-full" />
          <span className="bg-bone/20 size-2 rounded-full" />
          <span className="bg-bone/20 size-2 rounded-full" />
        </span>
        <span className="text-bone/50 truncate font-mono text-[11px]">{domain}</span>
      </div>
      <div
        className="relative aspect-[16/9]"
        style={{
          background: `radial-gradient(120% 90% at 78% 30%, color-mix(in oklab, ${light} 33%, transparent), transparent 55%), radial-gradient(90% 120% at 10% 110%, color-mix(in oklab, ${mid} 55%, transparent), transparent 60%), ${dark}`,
        }}
      >
        <div
          aria-hidden
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(rgb(239 230 214 / 0.12) 1px, transparent 1px), linear-gradient(90deg, rgb(239 230 214 / 0.12) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute inset-x-5 bottom-4">
          <p className="font-display text-bone text-lg leading-tight font-semibold [text-wrap:balance] sm:text-xl">
            {project.name}
          </p>
          <p className="text-bone/60 mt-1 font-mono text-[11px]">Screenshot coming soon</p>
        </div>
      </div>
    </figure>
  );
}
