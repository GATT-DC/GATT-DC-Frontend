"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import { FormError } from "@/components/auth/ui";
import { cleanPath } from "@/components/editor/InlineEdit";
import { JOB_CATEGORIES, JobRow, WORKPLACES } from "@/components/jobs/JobParts";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { ApiError, createJob, deleteJob, updateJob, type Job, type JobCategory, type JobInput, type JobStatus, type JobWorkplace } from "@/lib/api";
import UploadButton from "@/components/editor/UploadButton";

const FIELD =
  "mt-1 w-full rounded-[10px] border border-texto/20 bg-fondo px-3 py-2 font-ui text-[16px] text-texto outline-none transition-colors placeholder:text-texto/35 focus:border-modulo";
const LABEL = "block font-ui text-[16px] uppercase tracking-wide text-texto/55";
const PRIMARY =
  "inline-flex items-center rounded-full bg-modulo px-5 py-1.5 font-ui text-[16px] font-medium text-modulo-texto transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";
const OUTLINE =
  "inline-flex items-center rounded-full border border-modulo px-5 py-1.5 font-ui text-[16px] text-modulo transition-colors hover:bg-modulo/10 disabled:cursor-not-allowed disabled:opacity-50";

type Form = {
  title: string;
  organization: string;
  logoUrl: string;
  category: JobCategory;
  location: string;
  workplace: JobWorkplace;
  salaryMin: string;
  salaryMax: string;
  applyUrl: string;
};

function toForm(job?: Job): Form {
  return {
    title: job?.title ?? "",
    organization: job?.organization ?? "",
    logoUrl: job?.logoUrl ?? "",
    category: job?.category ?? "law-compliance",
    location: job?.location ?? "",
    workplace: job?.workplace ?? "on-site",
    salaryMin: job?.salaryMin === null || job?.salaryMin === undefined ? "" : String(job.salaryMin),
    salaryMax: job?.salaryMax === null || job?.salaryMax === undefined ? "" : String(job.salaryMax),
    applyUrl: job?.applyUrl ?? "",
  };
}

const clean = (value: string) => value.replace(/[   ]/g, " ").trim();
// "300,000" / "$300000" -> 300000; vacio -> null.
const money = (value: string) => {
  const digits = value.replace(/[^\d]/g, "");
  return digits ? Number(digits) : null;
};

function toInput(form: Form, status: JobStatus): JobInput {
  return {
    title: clean(form.title),
    organization: clean(form.organization),
    logoUrl: clean(cleanPath(form.logoUrl)) || null,
    category: form.category,
    location: clean(form.location),
    workplace: form.workplace,
    salaryMin: money(form.salaryMin),
    salaryMax: money(form.salaryMax),
    applyUrl: clean(form.applyUrl),
    status,
  };
}

function problem(form: Form): string | null {
  if (!form.title.trim()) return "Add the job title.";
  if (!form.organization.trim()) return "Add the organization that is hiring.";
  if (!form.location.trim()) return "Add the location, e.g. Washington, D.C.";
  if (!/^https?:\/\/\S+$/i.test(form.applyUrl.trim())) return "Add the link to the job posting. It must start with https://";
  const min = money(form.salaryMin);
  const max = money(form.salaryMax);
  if (min !== null && max !== null && max < min) return "The maximum salary can't be lower than the minimum.";
  return null;
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className={LABEL}>{label}</span>
      {children}
      {hint && <span className="mt-1 block font-ui text-[16px] text-texto/45">{hint}</span>}
    </label>
  );
}

// Editor de ofertas del Job Board (solo admins), con la vista previa de
// como se ve en el listado.
export default function JobEditor({ job }: { job?: Job }) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [form, setForm] = useState<Form>(() => toForm(job));
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const set = (changes: Partial<Form>) => setForm((f) => ({ ...f, ...changes }));
  const status = job?.status ?? "draft";

  const preview: Job = {
    ...toInput(form, status),
    title: form.title.trim() || "Job title",
    organization: form.organization.trim() || "Organization",
    location: form.location.trim() || "Location",
    applyUrl: form.applyUrl.trim() || "#",
    id: job?.id ?? "preview",
    isSaved: false,
    createdAt: "",
    updatedAt: "",
  };

  async function save(next: JobStatus) {
    const issue = problem(form);
    if (issue) {
      setError(issue);
      return;
    }
    setError(null);
    setSaving(next);
    try {
      const input = toInput(form, next);
      if (job) await updateJob(job.id, input);
      else await createJob(input);
      router.push(next === "draft" ? "/jobs?view=drafts#jobs" : "/jobs#jobs");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setSaving(null);
    }
  }

  async function remove() {
    if (!job) return;
    const ok = await confirm({
      title: `Delete "${job.title}"?`,
      message: "The job disappears from the Job Board and from members' saved jobs. This can't be undone. To hide it for now, move it to drafts.",
      confirmLabel: "Delete job",
      tone: "danger",
    });
    if (!ok) return;
    setSaving("delete");
    try {
      await deleteJob(job.id);
      router.push("/jobs#jobs");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setSaving(null);
    }
  }

  return (
    <div>
      {dialog}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Job title">
          <input value={form.title} onChange={(e) => set({ title: e.target.value })} maxLength={200} placeholder="International Trade Associate" className={FIELD} />
        </Field>
        <Field label="Organization">
          <input value={form.organization} onChange={(e) => set({ organization: e.target.value })} maxLength={150} placeholder="Who is hiring" className={FIELD} />
        </Field>
        <Field label="Category">
          <select value={form.category} onChange={(e) => set({ category: e.target.value as JobCategory })} className={FIELD}>
            {JOB_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Workplace">
          <select value={form.workplace} onChange={(e) => set({ workplace: e.target.value as JobWorkplace })} className={FIELD}>
            {WORKPLACES.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Location">
          <input value={form.location} onChange={(e) => set({ location: e.target.value })} maxLength={150} placeholder="Washington, DC" className={FIELD} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Salary from (USD/yr)">
            <input inputMode="numeric" value={form.salaryMin} onChange={(e) => set({ salaryMin: e.target.value })} placeholder="300000" className={FIELD} />
          </Field>
          <Field label="Salary to (USD/yr)">
            <input inputMode="numeric" value={form.salaryMax} onChange={(e) => set({ salaryMax: e.target.value })} placeholder="350000" className={FIELD} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Application link" hint="Where members apply. “Apply Now” opens this page in a new tab.">
            <input type="url" value={form.applyUrl} onChange={(e) => set({ applyUrl: e.target.value })} maxLength={1000} placeholder="https://careers.example.com/jobs/123" className={FIELD} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Logo (optional)" hint="Upload it or paste its path in media storage (S3). Without one, the organization's initials are shown.">
            <input value={form.logoUrl} onChange={(e) => set({ logoUrl: e.target.value })} maxLength={1000} placeholder="jobs/acme/logo.png" className={FIELD} />
          </Field>
          <UploadButton purpose="job" label="Upload logo" className="mt-2" onUploaded={(logoUrl) => set({ logoUrl })} />
        </div>
      </div>

      <section className="mt-10">
        <h2 className={LABEL}>Preview</h2>
        <ul className="mt-2 border-t border-texto/15">
          <JobRow job={preview} isAdmin={false} preview />
        </ul>
        <p className="mt-2 font-ui text-[16px] text-texto/45">Salary is optional; leave both empty to hide it.</p>
      </section>

      <div className="sticky bottom-0 z-10 mt-10 border-t border-texto/10 bg-fondo/95 py-4 backdrop-blur">
        {error && (
          <div className="mb-3">
            <FormError>{error}</FormError>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => save("published")} disabled={saving !== null} className={PRIMARY}>
              {saving === "published" ? "Saving…" : status === "published" ? "Save changes" : "Publish"}
            </button>
            <button type="button" onClick={() => save("draft")} disabled={saving !== null} className={OUTLINE}>
              {saving === "draft" ? "Saving…" : status === "published" ? "Unpublish (move to drafts)" : "Save draft"}
            </button>
            <Link href="/jobs#jobs" className="font-ui text-[16px] text-texto/70 hover:underline">
              Cancel
            </Link>
          </div>
          {job && (
            <button
              type="button"
              onClick={remove}
              disabled={saving !== null}
              className="inline-flex items-center rounded-full border border-rojo/60 px-4 py-1.5 font-ui text-[16px] text-rojo transition-colors hover:bg-rojo/10 disabled:opacity-50"
            >
              {saving === "delete" ? "Deleting…" : "Delete"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
