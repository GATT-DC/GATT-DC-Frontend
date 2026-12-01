"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { FormEvent } from "react";
import { ApiError, subscribeToBlog } from "@/lib/api";
import { EMAIL_PATTERN } from "@/lib/password";

const FIELD =
  "w-full border-b border-texto/40 bg-transparent pb-1.5 pt-1 font-ui text-[16px] text-texto outline-none transition-colors focus:border-verde";

// "Subscribe to the GATT DC Blog": nombre, apellido y correo.
export default function SubscribeForm() {
  const id = useId();
  const [values, setValues] = useState({ firstName: "", lastName: "", email: "" });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  const set = (key: keyof typeof values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const email = values.email.trim();
    if (!values.firstName.trim() || !values.lastName.trim()) return setError("Enter your first and last name.");
    if (!EMAIL_PATTERN.test(email)) return setError("Enter a valid email address.");
    setState("sending");
    setError("");
    try {
      await subscribeToBlog({ email, firstName: values.firstName.trim(), lastName: values.lastName.trim(), source: "blog" });
      setState("done");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn't subscribe you. Please try again.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="mt-5 rounded-[14px] bg-verde/15 p-4 font-serif font-light text-[16px] text-texto">
        You&apos;re subscribed. We&apos;ll let you know when there are new posts.
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mt-5 space-y-5">
      {(
        [
          ["firstName", "First Name*", "given-name"],
          ["lastName", "Last Name*", "family-name"],
          ["email", "Email*", "email"],
        ] as const
      ).map(([key, label, autoComplete]) => (
        <div key={key}>
          <label htmlFor={`${id}-${key}`} className="font-ui text-[16px] text-texto/80">
            {label}
          </label>
          <input
            id={`${id}-${key}`}
            type={key === "email" ? "email" : "text"}
            value={values[key]}
            onChange={set(key)}
            autoComplete={autoComplete}
            maxLength={key === "email" ? 254 : 100}
            className={FIELD}
          />
        </div>
      ))}
      <p className="font-ui text-[16px] leading-snug text-texto/60">
        We&apos;ll only use your email to send new posts and GATT DC news. Unsubscribe anytime.{" "}
        <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-texto">
          Privacy Policy
        </Link>
      </p>
      {error && (
        <p role="alert" className="font-ui text-[16px] text-rojo">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={state === "sending"}
        className="w-full rounded-full bg-[#22c46b] py-2.5 font-ui text-[16px] text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {state === "sending" ? "Subscribing…" : "Submit"}
      </button>
    </form>
  );
}
