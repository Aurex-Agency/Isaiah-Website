"use client";

import { useState, type FormEvent } from "react";
import { CONTACT_EMAIL } from "@/lib/site";

// The form doesn't send anything itself: clicking the button opens the
// visitor's email app with a message to Isaiah already written from what
// they typed. Their reply address is whatever account they send from.

const REASONS = ["Brand Partnership", "Modeling", "Creative or Local Project"];

const fieldClasses =
  "w-full border-b border-paper/30 bg-transparent py-3 font-sans text-paper placeholder:text-paper/40 focus:border-paper focus:outline-none";

type Status =
  | { kind: "idle" }
  | { kind: "error"; message: string }
  | { kind: "opened"; href: string };

export function InquiryForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const reason = String(data.get("reason") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!name || !reason || !message) {
      setStatus({ kind: "error", message: "Please fill in every field." });
      return;
    }
    if (message.length < 10) {
      setStatus({
        kind: "error",
        message: "Please add a little more detail to your message.",
      });
      return;
    }

    const href = mailtoFor({ name, reason, message });
    setStatus({ kind: "opened", href });
    window.location.href = href;
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
      <div>
        <label
          htmlFor="name"
          className="text-paper/60 mb-1 block font-sans text-sm"
        >
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          className={fieldClasses}
        />
      </div>

      <div>
        <label
          htmlFor="reason"
          className="text-paper/60 mb-1 block font-sans text-sm"
        >
          Reason for Contact
        </label>
        <div className="relative">
          <select
            id="reason"
            name="reason"
            required
            defaultValue=""
            className={`${fieldClasses} appearance-none pr-6`}
          >
            <option value="" disabled className="text-paper/40">
              Select one
            </option>
            {REASONS.map((reason) => (
              <option key={reason} value={reason} className="bg-ink">
                {reason}
              </option>
            ))}
          </select>
          <svg
            aria-hidden="true"
            viewBox="0 0 12 8"
            className="text-paper/50 pointer-events-none absolute top-1/2 right-0 h-2 w-3 -translate-y-1/2"
          >
            <path
              d="M1 1.5L6 6.5L11 1.5"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div>
        <label
          htmlFor="message"
          className="text-paper/60 mb-1 block font-sans text-sm"
        >
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={4}
          className={`${fieldClasses} resize-none`}
        />
      </div>

      {status.kind === "error" && (
        <p className="text-paper font-sans text-sm" role="alert">
          {status.message}
        </p>
      )}

      <button
        type="submit"
        className="border-paper font-display text-paper mt-2 w-fit border-b text-lg transition-opacity hover:opacity-70"
      >
        Email Isaiah
      </button>

      {/* In-app browsers (Instagram, TikTok) often can't open a mail app. */}
      <p role="status" className="text-paper/70 font-sans text-sm">
        {status.kind === "opened" ? (
          <>
            Your email app should open with your message ready to send.
            Didn&apos;t open?{" "}
            <a
              href={status.href}
              className="text-paper underline underline-offset-4"
            >
              Try again
            </a>{" "}
            or write to{" "}
            <span className="text-paper select-all">{CONTACT_EMAIL}</span>
          </>
        ) : (
          <>
            Opens your email app. Or write to{" "}
            <span className="text-paper select-all">{CONTACT_EMAIL}</span>
          </>
        )}
      </p>
    </form>
  );
}

function mailtoFor({
  name,
  reason,
  message,
}: {
  name: string;
  reason: string;
  message: string;
}) {
  const subject = `${reason} inquiry from ${name}`;
  const body = ["Hi Isaiah,", "", message, "", name].join("\r\n");
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
}
