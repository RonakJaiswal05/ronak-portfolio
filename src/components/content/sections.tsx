/**
 * Content blocks shared by the 3D panels and the classic page. Each takes a
 * heading level so it nests correctly in either document outline.
 */
import { portfolio } from "@/content/portfolio";
import type { Project } from "@/content/types";
import { ContactForm } from "./ContactForm";
import { ActionLink, Badge, Meta } from "./primitives";
import { ProjectPlate } from "./ProjectPlate";

type Level = "h2" | "h3";

const { profile } = portfolio;

export function AboutContent({ as: H = "h2", showName = true }: { as?: Level; showName?: boolean }) {
  return (
    <div className="space-y-6">
      {showName && (
        <div>
          <H className="font-display text-bone text-3xl leading-[1.05] font-semibold tracking-[-0.02em] sm:text-4xl">
            {profile.name}
          </H>
          <p className="text-bone/75 mt-2 text-base">
            {profile.role} · {profile.location}
          </p>
        </div>
      )}
      <div className="text-bone/85 max-w-[65ch] space-y-4 text-[15px] leading-relaxed">
        {profile.bio.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <dl className="border-bone/12 bg-bone/12 grid grid-cols-3 gap-px border">
        {profile.stats.map((s) => (
          <div key={s.label} className="bg-[#0b0b14] px-3 py-3">
            <dt className="text-bone/60 text-xs leading-snug">{s.label}</dt>
            <dd className="tabular text-bone mt-1 font-mono text-xl">{s.value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-3">
        <ActionLink variant="primary" href={`mailto:${profile.email}`}>
          Email me
        </ActionLink>
        <ActionLink href={profile.resumeUrl} external>
          Résumé
        </ActionLink>
        {profile.links.map((l) => (
          <ActionLink key={l.href} href={l.href} external>
            {l.label}
          </ActionLink>
        ))}
      </div>
    </div>
  );
}

export function ProjectContent({
  project,
  as: H = "h2",
  plate = true,
}: {
  project: Project;
  as?: Level;
  /** The classic view places the preview plate in its own column. */
  plate?: boolean;
}) {
  return (
    <article className="space-y-5">
      <div>
        <H className="font-display text-bone text-2xl leading-[1.1] font-semibold tracking-[-0.02em] sm:text-3xl">
          {project.name}
        </H>
        <Meta className="mt-2">
          {project.kind} · {project.client} · {project.year}
        </Meta>
        <p className="text-bone/80 mt-3 text-base [text-wrap:pretty]">{project.tagline}</p>
      </div>
      {plate && <ProjectPlate project={project} />}
      <div className="text-bone/85 max-w-[65ch] space-y-3 text-[15px] leading-relaxed">
        {project.summary.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <ul className="text-bone/85 space-y-2 text-[15px] leading-relaxed">
        {project.highlights.map((h) => (
          <li key={h} className="flex gap-3">
            <span aria-hidden className="bg-amber mt-[0.7em] h-px w-3 shrink-0" />
            <span>{h}</span>
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-2" aria-label="Tech used">
        {project.tech.map((t) => (
          <li key={t}>
            <Badge>{t}</Badge>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3 pt-1">
        {project.liveUrl && (
          <ActionLink variant="primary" href={project.liveUrl} external>
            Visit live site
          </ActionLink>
        )}
        {project.githubUrl ? (
          <ActionLink href={project.githubUrl} external>
            Source on GitHub
          </ActionLink>
        ) : (
          <p className="text-bone/55 text-sm">Client work, source is private.</p>
        )}
      </div>
    </article>
  );
}

export function SkillsContent({ as: H = "h2", showTitle = true }: { as?: Level; showTitle?: boolean }) {
  // Without its own title, group headings take the title's level so none is skipped.
  const G = !showTitle ? H : H === "h2" ? "h3" : "h4";
  return (
    <div className="space-y-6">
      {showTitle && (
        <div>
          <H className="font-display text-bone text-2xl leading-[1.1] font-semibold tracking-[-0.02em] sm:text-3xl">
            Skills
          </H>
          <p className="text-bone/75 mt-2 max-w-[60ch] text-[15px]">
            Every asteroid out there is one of these. Fly the belt to see them up close.
          </p>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        {portfolio.skillGroups.map((group) => (
          <section key={group.name}>
            <G className="text-bone/90 mb-2 flex items-center gap-2 text-sm font-medium">
              <span aria-hidden className="size-2 rounded-full" style={{ background: group.color }} />
              {group.name}
            </G>
            <ul className="flex flex-wrap gap-1.5">
              {group.skills.map((s) => (
                <li key={s}>
                  <Badge>{s}</Badge>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

export function ExperienceContent({ as: H = "h2", showTitle = true }: { as?: Level; showTitle?: boolean }) {
  const R = !showTitle ? H : H === "h2" ? "h3" : "h4";
  return (
    <div className="space-y-6">
      {showTitle && (
        <H className="font-display text-bone text-2xl leading-[1.1] font-semibold tracking-[-0.02em] sm:text-3xl">
          Experience
        </H>
      )}
      <ol className="border-bone/15 relative space-y-7 border-l pl-6">
        {portfolio.experience.map((role) => (
          <li key={`${role.company}-${role.title}`} className="relative">
            <span
              aria-hidden
              className={`absolute top-1.5 -left-[29px] size-2.5 rounded-full border ${
                role.end === "Present" ? "border-amber bg-amber" : "border-bone/40 bg-void"
              }`}
            />
            <Meta className="tabular">
              {role.start} – {role.end}
            </Meta>
            <R className="text-bone mt-1 text-base font-semibold">
              {role.title} <span className="text-bone/70 font-normal">· {role.company}</span>
            </R>
            <ul className="text-bone/80 mt-2 max-w-[65ch] space-y-1.5 text-[15px] leading-relaxed">
              {role.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <div className="border-bone/12 grid gap-5 border-t pt-5 sm:grid-cols-2">
        <section>
          <R className="text-bone/90 text-sm font-medium">Education</R>
          <ul className="text-bone/75 mt-2 space-y-2 text-sm">
            {portfolio.education.map((e) => (
              <li key={e.degree}>
                <span className="text-bone/90">{e.degree}</span>
                <br />
                {e.school}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <R className="text-bone/90 text-sm font-medium">Certifications</R>
          <ul className="text-bone/75 mt-2 space-y-2 text-sm">
            {portfolio.certifications.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function ContactContent({ as: H = "h2", showTitle = true }: { as?: Level; showTitle?: boolean }) {
  return (
    <div className="space-y-6">
      {showTitle && (
        <div>
          <H className="font-display text-bone text-2xl leading-[1.1] font-semibold tracking-[-0.02em] sm:text-3xl">
            Get in touch
          </H>
          <p className="text-bone/75 mt-2 max-w-[60ch] text-[15px]">
            Building a store, fixing one that doesn’t convert, or hiring? Send a message and I’ll reply within
            a day or two.
          </p>
        </div>
      )}
      <ContactForm />
      <div className="border-bone/12 flex flex-wrap gap-x-6 gap-y-2 border-t pt-5 text-sm">
        <a className="link text-bone/85" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        {profile.showPhone && profile.phone && (
          <a className="link text-bone/85" href={`tel:${profile.phone.replace(/\s/g, "")}`}>
            {profile.phone}
          </a>
        )}
        {profile.links.map((l) => (
          <a
            key={l.href}
            className="link text-bone/85"
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {l.label}
          </a>
        ))}
        <a className="link text-bone/85" href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
          Résumé
        </a>
      </div>
    </div>
  );
}

export function SecretContent({ as: H = "h2" }: { as?: Level }) {
  return (
    <div className="space-y-4">
      <H className="font-display text-bone text-2xl leading-[1.1] font-semibold tracking-[-0.02em] sm:text-3xl">
        {portfolio.secret.title}
      </H>
      <Meta>{portfolio.secret.name} · not on any chart</Meta>
      <p className="text-bone/85 max-w-[60ch] text-[15px] leading-relaxed">{portfolio.secret.fact}</p>
      <p className="text-bone/60 text-sm">Thanks for exploring this far. That curiosity is worth an email.</p>
      <ActionLink variant="primary" href={`mailto:${profile.email}?subject=Found%20${portfolio.secret.name}`}>
        Say hi
      </ActionLink>
    </div>
  );
}
