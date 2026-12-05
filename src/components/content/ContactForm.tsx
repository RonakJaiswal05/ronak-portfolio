"use client";

import { Check, Send } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { portfolio } from "@/content/portfolio";

/**
 * Contact form with a mailto: hand-off. No backend needed: it validates, then
 * opens the visitor's mail app with the message pre-filled. If you add an API
 * route later, swap `send` for a fetch and keep the same UI states.
 */
export function ContactForm() {
  const id = useId();
  const [status, setStatus] = useState<"idle" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!name || !message) {
      setError("Add your name and a message, then send again.");
      return;
    }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      setError("That email address looks incomplete. Check it, or leave it blank.");
      return;
    }
    setError(null);
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}${email ? ` (${email})` : ""}`);
    window.location.href = `mailto:${portfolio.profile.email}?subject=${subject}&body=${body}`;
    setStatus("sent");
  }

  const field =
    "w-full border border-bone/18 bg-[#0a0a12]/70 px-3 py-2.5 text-[15px] text-bone placeholder:text-bone/40 transition-colors duration-200 hover:border-bone/35 focus:border-amber focus:outline-none";

  return (
    <form
      onSubmit={send}
      noValidate
      className="space-y-3"
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-bone/80 text-sm">Name</span>
          <input name="name" autoComplete="name" required className={field} placeholder="Your name" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-bone/80 text-sm">
            Email <span className="text-bone/50">(optional)</span>
          </span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            className={field}
            placeholder="you@company.com"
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
          placeholder="What are you building?"
        />
      </label>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-[#ff9b8a]">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="bg-amber text-void inline-flex min-h-11 items-center gap-2 px-5 text-sm font-medium transition-[background-color,transform] duration-200 hover:bg-[#ffc47e] active:scale-[0.98]"
        >
          {status === "sent" ? (
            <Check aria-hidden className="size-4" />
          ) : (
            <Send aria-hidden className="size-4" />
          )}
          {status === "sent" ? "Opened in your mail app" : "Send message"}
        </button>
        <p className="text-bone/55 text-xs" aria-live="polite">
          {status === "sent"
            ? "Nothing opened? Email the address below directly."
            : "Opens your mail app, pre-filled."}
        </p>
      </div>
    </form>
  );
}
