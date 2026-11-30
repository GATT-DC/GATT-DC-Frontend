"use client";

import { useId, useState } from "react";
import type { FormEvent } from "react";
import { ApiError, subscribeToBlog } from "@/lib/api";
import { EMAIL_PATTERN } from "@/lib/password";

// Campo del footer para suscribirse a Blog Posts (solo el correo).
export default function FooterSubscribe() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) return setError("Enter a valid email address.");
    setState("sending");
    setError("");
    try {
      await subscribeToBlog({ email: value, source: "footer" });
      setState("done");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn't subscribe you. Please try again.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="mt-4 font-ui text-[16px] text-verde">
        You&apos;re subscribed. Thank you!
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mt-4">
      <label htmlFor={id} className="sr-only">
        Email
      </label>
      <div className="flex max-w-[300px] overflow-hidden rounded-[4px] border border-primario">
        <input
          id={id}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          autoComplete="email"
          maxLength={254}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 font-ui text-[16px] text-texto outline-none placeholder:text-texto/45"
        />
        <button
          type="submit"
          disabled={state === "sending"}
          aria-label="Subscribe"
          className="flex w-11 shrink-0 items-center justify-center bg-primario text-white transition-colors hover:bg-primario-hover disabled:opacity-60"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 font-ui text-[16px] text-rojo">
          {error}
        </p>
      )}
    </form>
  );
}
