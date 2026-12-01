import Link from "next/link";
import type { ReactNode } from "react";
import SaveJobButton from "@/components/jobs/SaveJobButton";
import type { Job, JobCategory, JobWorkplace } from "@/lib/api";
import { mediaUrl } from "@/lib/media";

function Icon({ children, className = "h-4 w-4" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}

// Categorias fijas del Job Board, con su icono.
export const JOB_CATEGORIES: { value: JobCategory; label: string; icon: ReactNode }[] = [
  {
    value: "law-compliance",
    label: "Law & Compliance",
    icon: (
      <Icon className="h-5 w-5">
        <path d="M12 3v18M7 21h10M5 7h14M5 7l-3 6a3 3 0 0 0 6 0L5 7Zm14 0-3 6a3 3 0 0 0 6 0l-3-6Z" />
      </Icon>
    ),
  },
  {
    value: "business-operations",
    label: "Business & Operations",
    icon: (
      <Icon className="h-5 w-5">
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
      </Icon>
    ),
  },
  {
    value: "policy-research",
    label: "Policy & Research",
    icon: (
      <Icon className="h-5 w-5">
        <path d="M9 4H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h5M15 4h2a2 2 0 0 1 2 2v4" />
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" />
        <circle cx="16.5" cy="16.5" r="3" />
        <path d="m21 21-2.4-2.4" />
      </Icon>
    ),
  },
];

export const WORKPLACES: { value: JobWorkplace; label: string }[] = [
  { value: "on-site", label: "On-site" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote", label: "Remote" },
];

export function categoryLabel(category: JobCategory) {
  return JOB_CATEGORIES.find((c) => c.value === category)?.label ?? category;
}

// 300000 -> "300k"; 1500000 -> "1.5M".
function amount(value: number) {
  if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}M`;
  if (value >= 1000) return `${Math.round(value / 1000)}k`;
  return String(value);
}

// Rango del salario como en el diseño: "$300k - 350k".
export function salaryRange(min: number | null, max: number | null): string | null {
  if (min !== null && max !== null) return min === max ? `$${amount(min)}` : `$${amount(min)} - ${amount(max)}`;
  if (min !== null) return `From $${amount(min)}`;
  if (max !== null) return `Up to $${amount(max)}`;
  return null;
}

export function PinIcon() {
  return (
    <Icon className="h-3.5 w-3.5">
      <path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11Z" />
      <circle cx="12" cy="10" r="2.2" />
    </Icon>
  );
}

function WorkplaceIcon({ workplace }: { workplace: JobWorkplace }) {
  if (workplace === "on-site") {
    return (
      <Icon className="h-3.5 w-3.5">
        <path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 10h4a1 1 0 0 1 1 1v10M2 21h20M8 8h3M8 12h3M8 16h3" />
      </Icon>
    );
  }
  if (workplace === "hybrid") {
    return (
      <Icon className="h-3.5 w-3.5">
        <rect x="3" y="4" width="18" height="12" rx="1.5" />
        <path d="M8 20h8M12 16v4" />
      </Icon>
    );
  }
  return (
    <Icon className="h-3.5 w-3.5">
      <path d="M3 11 12 4l9 7M5 10v10h14V10" />
    </Icon>
  );
}

function ArrowCircle() {
  return (
    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15">
      <Icon className="h-3.5 w-3.5">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </Icon>
    </span>
  );
}

const APPLY = "inline-flex items-center gap-2 rounded-full bg-modulo py-1 pl-4 pr-1.5 font-ui text-[16px] text-modulo-texto";

// Logo de la organizacion, o sus iniciales sobre un recuadro claro.
function JobLogo({ job }: { job: Job }) {
  const logo = mediaUrl(job.logoUrl);
  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[4px] bg-[#d9d9d9] sm:h-[60px] sm:w-[60px]">
      {logo ? (
        // Logo del bucket de S3: sin optimizar.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt={`${job.organization} logo`} className="h-full w-full object-contain" />
      ) : (
        <span aria-hidden="true" className="font-heading text-[18px] text-[#141414]/45">
          {job.organization
            .split(/\s+/)
            .map((word) => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()}
        </span>
      )}
    </div>
  );
}

// Fila de una oferta: logo, titulo, organizacion, lugar, modalidad y
// salario; a la derecha el marcador y "Apply Now" (abre la oferta).
// preview: vista previa del editor, sin marcador y sin enlace.
export function JobRow({ job, isAdmin, preview = false }: { job: Job; isAdmin: boolean; preview?: boolean }) {
  const salary = salaryRange(job.salaryMin, job.salaryMax);
  const workplace = WORKPLACES.find((w) => w.value === job.workplace)?.label ?? job.workplace;
  return (
    <li className="flex flex-col gap-4 border-b border-texto/15 px-1 py-6 sm:flex-row sm:items-center sm:gap-6 sm:px-3">
      <div className="flex min-w-0 flex-1 items-center gap-5 sm:gap-7">
        <JobLogo job={job} />
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-2 font-serif font-light text-[19px] leading-tight text-texto lg:text-[21px]">
            {job.title}
            {job.status === "draft" && (
              <span className="rounded-full bg-amarillo px-2.5 py-0.5 font-ui text-[16px] font-medium text-[#141414]">Draft</span>
            )}
          </h3>
          <p className="mt-0.5 font-ui text-[16px] text-texto/60">{job.organization}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-6 gap-y-1 font-ui text-[16px] text-texto/85">
            <span className="flex items-center gap-1">
              <PinIcon />
              {job.location}
            </span>
            <span className="flex items-center gap-1">
              <WorkplaceIcon workplace={job.workplace} />
              {workplace}
            </span>
            {salary && <span>{salary}</span>}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 self-end sm:self-auto">
        {isAdmin && (
          <Link href={`/jobs/${job.id}/edit`} className="font-ui text-[16px] text-texto/70 underline-offset-2 hover:text-texto hover:underline">
            Edit
          </Link>
        )}
        {job.status === "published" && !preview && <SaveJobButton jobId={job.id} saved={job.isSaved} title={job.title} />}
        {preview ? (
          <span className={APPLY}>
            Apply Now
            <ArrowCircle />
          </span>
        ) : (
          <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className={`${APPLY} transition-opacity hover:opacity-90`}>
            Apply Now
            <span className="sr-only"> to {job.title} (opens the job posting)</span>
            <ArrowCircle />
          </a>
        )}
      </div>
    </li>
  );
}
