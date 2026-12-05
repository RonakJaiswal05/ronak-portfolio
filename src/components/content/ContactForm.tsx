"use client";

import { Check, Send } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { portfolio } from "@/content/portfolio";

/**
 * Contact form with a mailto: hand-off. No backend needed: it validates, then
 * opens the visitor's mail app with the message pre-filled. If you add an API
 * route later, swap `send` for a fetch and keep the same UI states.
 */
type Field = "name" | "email" | "message";

export function ContactForm() {
  const id = useId();
  const [status, setStatus] = useState<"idle" | "sent">("idle");
  const [error, setError] = useState<{ field: Field; text: string } | null>(null);

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const fail = (field: Field, text: string) => {
      setError({ field, text });
      // Take the visitor (and their screen reader) to the field that needs fixing.
      form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
    };
    if (!name) return fail("name", "Add your name so I know who's writing.");
    if (email && !/^\S+@\S+\.\S+$/.test(email))
      return fail("email", "That email address looks incomplete. Check it, or leave it blank.");
    if (!message) return fail("message", "Add a message, then send again.");
    setError(null);
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}

— ${name}${email ? ` (${email})` : ""}`);
    window.location.href = `mailto:${portfolio.profile.email}?subject=${subject}&body=${body}`;
    setStatus("sent");
  }

  // 16px on phones so iOS doesn't zoom the page when a field takes focus.
  const field =
    "w-full border border-bone/40 bg-ink/70 px-3 py-2.5 text-base text-bone placeholder:text-bone/55 transition-colors duration-200 hover:border-bone/60 focus:border-amber focus:outline-none aria-invalid:border-danger sm:text-body";
  const errorId = `${id}-error`;
  const invalid = (f: Field) =>
    error?.field === f ? { "aria-invalid": true as const, "aria-describedby": errorId } : {};

  return (
    <form onSubmit={send} noValidate className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-bone/80 text-sm">Name</span>
          <input
            name="name"
            autoComplete="name"
            required
            className={field}
            placeholder="Your name…"
            onInput={() => error?.field === "name" && setError(null)}
            {...invalid("name")}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-bone/80 text-sm">
            Email <span className="text-bone/60">(optional)</span>
          </span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            className={field}
            placeholder="you@company.com"
            onInput={() => error?.field === "email" && setError(null)}
            {...invalid("email")}
          />
        </label>
      </div>
      <label className="block space-y-1.5">
        <span className="text-bone/80 text-sm">Message</span>
        <textarea
          name="message"
          required
          rows={4}
          className={`${field} resize-y`}
          placeholder="What are you building…"
          onInput={() => error?.field === "message" && setError(null)}
          {...invalid("message")}
        />
      </label>
      {/* Always mounted, so the error is announced when its text arrives. */}
      <p id={errorId} role="alert" className="text-danger min-h-0 text-sm empty:hidden">
        {error?.text ?? ""}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="bg-amber text-void hover:bg-amber-hover inline-flex min-h-11 items-center gap-2 px-5 text-sm font-medium transition-[background-color,transform] duration-200 active:scale-[0.98]"
        >
          <Send aria-hidden className="size-4" />
          Send message
        </button>
        <p className="text-bone/65 text-xs" aria-live="polite">
          {status === "sent" ? (
            <>
              <Check aria-hidden className="text-amber mr-1 inline size-3.5 align-[-2px]" />
              Your mail app should open with the message ready. Nothing opened? Email the address below.
            </>
          ) : (
            "Opens your mail app, pre-filled."
          )}
        </p>
      </div>
    </form>
  );
}
