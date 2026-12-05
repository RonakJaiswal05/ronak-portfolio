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
          <H className="font-display text-3xl leading-[1.05] font-semibold tracking-[-0.02em] text-bone sm:text-4xl">
            {profile.name}
          </H>
          <p className="mt-2 text-base text-bone/75">
            {profile.role} · {profile.location}
          </p>
        </div>
      )}
      <div className="max-w-[65ch] space-y-4 text-[15px] leading-relaxed text-bone/85">
        {profile.bio.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <dl className="grid grid-cols-3 gap-px border border-bone/12 bg-bone/12">
        {profile.stats.map((s) => (
          <div key={s.label} className="bg-[#0b0b14] px-3 py-3">
            <dt className="text-xs leading-snug text-bone/60">{s.label}</dt>
            <dd className="tabular mt-1 font-mono text-xl text-bone">{s.value}</dd>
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
        <H className="font-display text-2xl leading-[1.1] font-semibold tracking-[-0.02em] text-bone sm:text-3xl">
          {project.name}
        </H>
        <Meta className="mt-2">
          {project.kind} · {project.client} · {project.year}
        </Meta>
        <p className="mt-3 text-base text-bone/80 [text-wrap:pretty]">{project.tagline}</p>
      </div>
      {plate && <ProjectPlate project={project} />}
      <div className="max-w-[65ch] space-y-3 text-[15px] leading-relaxed text-bone/85">
        {project.summary.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <ul className="space-y-2 text-[15px] leading-relaxed text-bone/85">
        {project.highlights.map((h) => (
          <li key={h} className="flex gap-3">
            <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-amber" />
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
          <p className="text-sm text-bone/55">Client work, source is private.</p>
        )}
      </div>
    </article>
  );
}

export function SkillsContent({ as: H = "h2", showTitle = true }: { as?: Level; showTitle?: boolean }) {
  const G = H === "h2" ? "h3" : "h4";
  return (
    <div className="space-y-6">
      {showTitle && (
        <div>
          <H className="font-display text-2xl leading-[1.1] font-semibold tracking-[-0.02em] text-bone sm:text-3xl">
            Skills
          </H>
          <p className="mt-2 max-w-[60ch] text-[15px] text-bone/75">
            Every asteroid out there is one of these. Fly the belt to see them up close.
          </p>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        {portfolio.skillGroups.map((group) => (
          <section key={group.name}>
            <G className="mb-2 flex items-center gap-2 text-sm font-medium text-bone/90">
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
  const R = H === "h2" ? "h3" : "h4";
  return (
    <div className="space-y-6">
      {showTitle && (
        <H className="font-display text-2xl leading-[1.1] font-semibold tracking-[-0.02em] text-bone sm:text-3xl">
          Experience
        </H>
      )}
      <ol className="relative space-y-7 border-l border-bone/15 pl-6">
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
            <R className="mt-1 text-base font-semibold text-bone">
              {role.title} <span className="font-normal text-bone/70">· {role.company}</span>
            </R>
            <ul className="mt-2 max-w-[65ch] space-y-1.5 text-[15px] leading-relaxed text-bone/80">
              {role.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <div className="grid gap-5 border-t border-bone/12 pt-5 sm:grid-cols-2">
        <section>
          <R className="text-sm font-medium text-bone/90">Education</R>
          <ul className="mt-2 space-y-2 text-sm text-bone/75">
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
          <R className="text-sm font-medium text-bone/90">Certifications</R>
          <ul className="mt-2 space-y-2 text-sm text-bone/75">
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
          <H className="font-display text-2xl leading-[1.1] font-semibold tracking-[-0.02em] text-bone sm:text-3xl">
            Get in touch
          </H>
          <p className="mt-2 max-w-[60ch] text-[15px] text-bone/75">
            Building a store, fixing one that doesn’t convert, or hiring? Send a message and I’ll reply within a day
            or two.
          </p>
        </div>
      )}
      <ContactForm />
      <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-bone/12 pt-5 text-sm">
        <a className="link text-bone/85" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        {profile.showPhone && profile.phone && (
          <a className="link text-bone/85" href={`tel:${profile.phone.replace(/\s/g, "")}`}>
            {profile.phone}
          </a>
        )}
        {profile.links.map((l) => (
          <a key={l.href} className="link text-bone/85" href={l.href} target="_blank" rel="noopener noreferrer">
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
      <H className="font-display text-2xl leading-[1.1] font-semibold tracking-[-0.02em] text-bone sm:text-3xl">
        {portfolio.secret.title}
      </H>
      <Meta>{portfolio.secret.name} · not on any chart</Meta>
      <p className="max-w-[60ch] text-[15px] leading-relaxed text-bone/85">{portfolio.secret.fact}</p>
      <p className="text-sm text-bone/60">Thanks for exploring this far. That curiosity is worth an email.</p>
      <ActionLink variant="primary" href={`mailto:${profile.email}?subject=Found%20${portfolio.secret.name}`}>
        Say hi
      </ActionLink>
    </div>
  );
}
