"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { setJobSaved } from "@/lib/api";

// Marcador de una oferta: la guarda en "Saved jobs" o la quita.
export default function SaveJobButton({ jobId, saved: initial, title }: { jobId: string; saved: boolean; title: string }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    const next = !saved;
    setSaved(next);
    setBusy(true);
    try {
      await setJobSaved(jobId, next);
      router.refresh();
    } catch {
      setSaved(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved jobs` : `Save ${title}`}
      title={saved ? "Saved" : "Save"}
      className="flex h-8 w-8 items-center justify-center rounded-full text-texto transition-colors hover:bg-texto/[0.08] disabled:opacity-60"
    >
      <svg viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden="true">
        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z" />
      </svg>
    </button>
  );
}
