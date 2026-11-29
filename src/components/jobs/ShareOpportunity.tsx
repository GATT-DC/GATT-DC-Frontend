"use client";

import { useId, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { FormError } from "@/components/auth/ui";
import { WORKPLACES } from "@/components/jobs/JobParts";
import { ApiError, submitJobOpening, type JobWorkplace } from "@/lib/api";

const FIELD =
  "mt-1 w-full rounded-[10px] border border-texto/20 bg-fondo px-3 py-2 font-ui text-[14px] text-texto outline-none transition-colors placeholder:text-texto/35 focus:border-modulo";
const LABEL = "block font-ui text-[12px] uppercase tracking-wide text-texto/55";
const WHITE_BUTTON =
  "whitespace-nowrap rounded-full bg-texto px-5 py-2 font-ui text-[14px] text-fondo shadow-sm transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50";

type Form = {
  title: string;
  organization: string;
  location: string;
  workplace: JobWorkplace;
  salary: string;
  applyUrl: string;
  notes: string;
};

const EMPTY: Form = { title: "", organization: "", location: "", workplace: "on-site", salary: "", applyUrl: "", notes: "" };

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className={LABEL}>{label}</span>
      {children}
    </label>
  );
}

// "Share an Opportunity": un miembro comparte una oferta con un formulario y
// le llega por correo al equipo de GATT DC, que la revisa y la publica.
export default function ShareOpportunity() {
  const formId = useId();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Form>(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const set = (changes: Partial<Form>) => setForm((f) => ({ ...f, ...changes }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^https?:\/\/\S+$/i.test(form.applyUrl.trim())) {
      setError("The application link must start with https://");
      return;
    }
    setError(null);
    setSending(true);
    try {
      await submitJobOpening({
        title: form.title.trim(),
        organization: form.organization.trim(),
        location: form.location.trim(),
        workplace: form.workplace,
        salary: form.salary.trim() || null,
        applyUrl: form.applyUrl.trim(),
        notes: form.notes.trim() || null,
      });
      setSent(true);
      setOpen(false);
      setForm(EMPTY);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-labelledby="share-title" className="mx-auto mb-20 max-w-[1280px] px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 border-t border-texto/15 pt-14 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        <h2 id="share-title" className="font-heading text-[40px] font-normal leading-[0.95] text-texto lg:text-[48px]">
          Share an
          <br />
          <span className="font-script text-[1.15em]">Opportunity</span>
        </h2>
        <p className="max-w-[520px] font-serif text-[16px] font-light leading-[1.35] text-texto/90">
          Know of an open role in international trade? Send us the job details and application link, and we&apos;ll share it on the GATT DC job board.
        </p>
        <button
          type="button"
          onClick={() => {
            setOpen((o) => !o);
            setSent(false);
          }}
          aria-expanded={open}
          aria-controls={formId}
          className={`${WHITE_BUTTON} self-start lg:self-center`}
        >
          {open ? "Close" : "Submit a Job Opening"}
        </button>
      </div>

      {sent && (
        <p role="status" className="mt-8 rounded-[14px] bg-verde/15 px-5 py-3 font-ui text-[14px] text-texto">
          Thanks for sharing! We sent it to the GATT DC team. They&apos;ll review it and add it to the Job Board.
        </p>
      )}

      {open && (
        <form id={formId} onSubmit={submit} className="mt-10 rounded-[18px] bg-superficie p-5 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Job title">
              <input required autoFocus value={form.title} onChange={(e) => set({ title: e.target.value })} maxLength={200} placeholder="Export Compliance Specialist" className={FIELD} />
            </Field>
            <Field label="Organization">
              <input required value={form.organization} onChange={(e) => set({ organization: e.target.value })} maxLength={150} placeholder="Who is hiring" className={FIELD} />
            </Field>
            <Field label="Location">
              <input required value={form.location} onChange={(e) => set({ location: e.target.value })} maxLength={150} placeholder="Washington, DC" className={FIELD} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Workplace">
                <select value={form.workplace} onChange={(e) => set({ workplace: e.target.value as JobWorkplace })} className={FIELD}>
                  {WORKPLACES.map((w) => (
                    <option key={w.value} value={w.value}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Salary (optional)">
                <input value={form.salary} onChange={(e) => set({ salary: e.target.value })} maxLength={80} placeholder="$95k - 110k" className={FIELD} />
              </Field>
            </div>
            <Field label="Application link" className="sm:col-span-2">
              <input
                required
                type="url"
                value={form.applyUrl}
                onChange={(e) => set({ applyUrl: e.target.value })}
                maxLength={1000}
                placeholder="https://careers.example.com/jobs/123"
                className={FIELD}
              />
            </Field>
            <Field label="Anything else? (optional)" className="sm:col-span-2">
              <textarea
                value={form.notes}
                onChange={(e) => set({ notes: e.target.value })}
                maxLength={1000}
                rows={3}
                placeholder="E.g. the deadline to apply, or who to contact."
                className={`${FIELD} resize-y`}
              />
            </Field>
          </div>
          {error && (
            <div className="mt-4">
              <FormError>{error}</FormError>
            </div>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button type="submit" disabled={sending} className="inline-flex items-center rounded-full bg-modulo px-5 py-2 font-ui text-[14px] text-modulo-texto transition-opacity hover:opacity-90 disabled:opacity-50">
              {sending ? "Sending…" : "Send to GATT DC"}
            </button>
            <p className="font-ui text-[12px] text-texto/50">The GATT DC team receives it by email with your name and email, and can reply to you.</p>
          </div>
        </form>
      )}
    </section>
  );
}
