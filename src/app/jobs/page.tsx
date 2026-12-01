import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { JOB_CATEGORIES, JobRow } from "@/components/jobs/JobParts";
import JobsHero from "@/components/jobs/JobsHero";
import ShareOpportunity from "@/components/jobs/ShareOpportunity";
import Footer from "@/components/layout/Footer";
import MemberHeader from "@/components/member/MemberHeader";
import ModuleColor from "@/components/member/ModuleColor";
import type { Job, JobCategory } from "@/lib/api";
import { requireMember } from "@/lib/member";
import { getJobCategories, getJobs } from "@/lib/session";

export const metadata: Metadata = {
  title: "Job Board — GATT DC",
  description: "Career opportunities in tax and international trade shared by the GATT DC community.",
};

// Cuantas ofertas muestra "Featured Jobs" antes de "View All Jobs".
const FEATURED = 6;

function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-[18px] bg-superficie p-6 font-serif font-light text-[16px] text-texto/65">{children}</p>;
}

function JobList({ jobs, isAdmin }: { jobs: Job[]; isAdmin: boolean }) {
  return (
    <ul className="border-t border-texto/15">
      {jobs.map((job) => (
        <JobRow key={job.id} job={job} isAdmin={isAdmin} />
      ))}
    </ul>
  );
}

// URL del listado conservando los filtros que se pidan.
function jobsUrl(params: Record<string, string | undefined>) {
  const query = new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => Boolean(e[1]))).toString();
  return `/jobs${query ? `?${query}` : ""}#jobs`;
}

// Job Board: ofertas del sector que publican los admins (no son de GATT DC;
// "Apply Now" lleva a la oferta). Solo miembros. ?category= y ?q= filtran,
// ?view=all muestra todas y, para admins, ?view=drafts los borradores.
export default async function JobsPage({ searchParams }: PageProps<"/jobs">) {
  const { name, isAdmin } = await requireMember("/jobs");
  const params = await searchParams;
  const one = (value: string | string[] | undefined) => (typeof value === "string" ? value.trim() : "");
  const requestedCategory = one(params.category);
  const category = JOB_CATEGORIES.some((c) => c.value === requestedCategory) ? (requestedCategory as JobCategory) : undefined;
  const search = one(params.q).slice(0, 100);
  const view = one(params.view) === "all" ? "all" : one(params.view) === "drafts" && isAdmin ? "drafts" : "featured";
  const filtered = Boolean(category || search);

  const filters: Record<string, string> = {};
  if (category) filters.category = category;
  if (search) filters.search = search;
  if (view === "drafts") filters.includeDrafts = "true";

  const [categories, listed, saved] = await Promise.all([getJobCategories(), getJobs(filters), getJobs({ mine: "saved" })]);
  const jobs = view === "drafts" ? listed.filter((job) => job.status === "draft") : listed;
  const shown = view === "featured" && !filtered ? jobs.slice(0, FEATURED) : jobs;
  const countOf = (value: JobCategory) => categories.find((c) => c.category === value)?.count ?? 0;

  const title = view === "drafts" ? "Drafts" : filtered ? "Results" : view === "all" ? "All Jobs" : "Featured Jobs";

  return (
    <div className="min-h-svh bg-fondo">
      <ModuleColor current="/jobs" />
      <MemberHeader name={name} />

      <main className="member-area">
        <JobsHero />

        <section id="jobs" className="mx-auto max-w-[1280px] scroll-mt-6 px-4 pb-20 sm:px-6 lg:px-8">
          <p className="font-ui text-[16px] text-texto/60">Our Categories</p>
          <div className="mt-3 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <ul className="flex flex-wrap gap-x-5 gap-y-4">
              {JOB_CATEGORIES.map((c) => {
                const active = category === c.value;
                return (
                  <li key={c.value}>
                    <Link
                      href={jobsUrl({ category: active ? undefined : c.value, q: search || undefined })}
                      aria-current={active ? "true" : undefined}
                      className={`group flex items-center gap-3 rounded-full py-1 pl-1 pr-4 transition-colors ${active ? "bg-texto/[0.08]" : "hover:bg-texto/[0.05]"}`}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-naranja/25 text-naranja">{c.icon}</span>
                      <span>
                        <span className="block font-serif font-light text-[18px] leading-tight text-texto lg:text-[20px]">{c.label}</span>
                        <span className="block font-ui text-[16px] text-texto/60">
                          {countOf(c.value)} Open {countOf(c.value) === 1 ? "Position" : "Positions"}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <form action="/jobs" className="flex w-full max-w-[460px] items-center gap-3 xl:w-[340px] xl:shrink-0" role="search">
              {category && <input type="hidden" name="category" value={category} />}
              <label htmlFor="job-search" className="sr-only">
                Search jobs
              </label>
              <input
                id="job-search"
                name="q"
                defaultValue={search}
                maxLength={100}
                placeholder="Title, organization or city"
                className="h-10 min-w-0 flex-1 rounded-full border border-texto/15 bg-superficie px-4 font-ui text-[16px] text-texto outline-none placeholder:text-texto/40 focus:border-modulo"
              />
              <button type="submit" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-modulo px-5 font-ui text-[16px] text-modulo-texto transition-opacity hover:opacity-90">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="h-3.5 w-3.5" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                Search
              </button>
            </form>
          </div>

          <div className="mb-4 mt-12 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-heading text-[28px] font-normal leading-none text-texto lg:text-[32px]">{title}</h2>
            <div className="flex flex-wrap items-center gap-5">
              {isAdmin && (
                <>
                  {view !== "drafts" && (
                    <Link href="/jobs?view=drafts#jobs" className="font-ui text-[16px] text-texto/70 underline-offset-2 hover:text-texto hover:underline">
                      Drafts
                    </Link>
                  )}
                  <Link href="/jobs/new" className="inline-flex items-center rounded-full bg-modulo px-5 py-1.5 font-ui text-[16px] font-medium text-modulo-texto hover:opacity-90">
                    + New job
                  </Link>
                </>
              )}
              {filtered || view !== "featured" ? (
                <Link href="/jobs#jobs" className="font-ui text-[16px] text-texto underline underline-offset-2 hover:text-texto/75">
                  {filtered ? "Clear filters" : "← Featured jobs"}
                </Link>
              ) : (
                jobs.length > FEATURED && (
                  <Link href="/jobs?view=all#jobs" className="flex items-center gap-1.5 font-ui text-[16px] text-texto underline underline-offset-2 hover:text-texto/75">
                    View All Jobs <span aria-hidden="true">→</span>
                  </Link>
                )
              )}
            </div>
          </div>

          {shown.length === 0 ? (
            <Empty>
              {view === "drafts"
                ? "There are no drafts. Jobs saved as draft appear here."
                : filtered
                  ? "No jobs match your search. Try another word or category."
                  : "There are no open positions yet. Check back soon."}
            </Empty>
          ) : (
            <JobList jobs={shown} isAdmin={isAdmin} />
          )}

          {saved.length > 0 && view !== "drafts" && (
            <section aria-labelledby="saved-title" className="mt-16">
              <h2 id="saved-title" className="mb-4 font-heading text-[24px] font-normal leading-none text-texto lg:text-[28px]">
                Saved Jobs
              </h2>
              <JobList jobs={saved} isAdmin={isAdmin} />
            </section>
          )}
        </section>

        <ShareOpportunity />
      </main>
      <Footer />
    </div>
  );
}
