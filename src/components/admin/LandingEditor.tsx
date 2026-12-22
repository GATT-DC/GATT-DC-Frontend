"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { refreshHomePage } from "@/app/admin/landing/actions";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { ApiError, getContributionsTotal, updateFundraiser, updateTestimonials } from "@/lib/api";
import type { LandingContent, TestimonialInput } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import UploadButton from "@/components/editor/UploadButton";

// Sin limite real: el tope solo evita envios enormes por error (igual que
// el backend).
const MAX_TESTIMONIALS = 50;
const LABEL = "mb-1.5 block font-ui text-[16px] uppercase tracking-[0.1em] text-texto/60";
const FIELD =
  "w-full rounded-[10px] border border-texto/20 bg-fondo px-3 py-2 font-ui text-[16px] text-texto outline-none focus:border-primario";
const BUTTON =
  "rounded-full bg-modulo px-5 py-2 font-ui text-[16px] font-medium text-modulo-texto transition-opacity hover:opacity-90 disabled:opacity-50";

type Status = { tone: "ok" | "error"; text: string } | null;

function errorText(error: unknown) {
  return error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
}

// "1,500.50" / "$1500" -> "1500.50"
function cleanAmount(value: string) {
  return value.replace(/[$,\s]/g, "");
}

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

// Meta de recaudacion: lo recaudado y la meta. La barra y el texto del inicio
// se calculan con estos dos valores.
function FundraiserForm({ initial }: { initial: LandingContent["fundraiser"] }) {
  const router = useRouter();
  const [raised, setRaised] = useState(initial.raised);
  const [goal, setGoal] = useState(initial.goal);
  const [url, setUrl] = useState(initial.url ?? "");
  const [saving, setSaving] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  // Llena "Raised so far" con la suma de los aportes de los miembros. No
  // guarda: el admin lo revisa y guarda.
  async function calculateTotal() {
    setCalculating(true);
    setStatus(null);
    try {
      const { total, count } = await getContributionsTotal();
      setRaised(total);
      setStatus({
        tone: "ok",
        text: `Total of ${count} ${count === 1 ? "contribution" : "contributions"}: ${formatMoney(total)}. Save to publish it.`,
      });
    } catch (error) {
      setStatus({ tone: "error", text: errorText(error) });
    } finally {
      setCalculating(false);
    }
  }

  const raisedNumber = Number(cleanAmount(raised));
  const goalNumber = Number(cleanAmount(goal));
  const urlValid = url.trim() === "" || /^https:\/\/\S+$/.test(url.trim());
  const valid = Number.isFinite(raisedNumber) && raisedNumber >= 0 && Number.isFinite(goalNumber) && goalNumber > 0 && urlValid;
  const progress = valid ? Math.min(100, Math.round((raisedNumber / goalNumber) * 100)) : 0;
  const remaining = valid ? Math.max(0, goalNumber - raisedNumber) : 0;

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await updateFundraiser(cleanAmount(raised), cleanAmount(goal), url.trim() || null);
      await refreshHomePage();
      setStatus({ tone: "ok", text: "Funding milestone and GoFundMe link saved and published." });
      router.refresh();
    } catch (error) {
      setStatus({ tone: "error", text: errorText(error) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} aria-labelledby="fundraiser-title" className="rounded-[22px] bg-superficie p-5 sm:p-7">
      <h2 id="fundraiser-title" className="font-heading text-[26px] text-texto">
        Funding milestone
      </h2>
      <p className="mt-1 font-ui text-[16px] text-texto/60">The progress bar in the “Become a member” section of the home page.</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={LABEL}>Raised so far (USD)</span>
          <span className="flex gap-2">
            <input value={raised} onChange={(e) => setRaised(e.target.value)} inputMode="decimal" required className={FIELD} />
            <button
              type="button"
              onClick={calculateTotal}
              disabled={calculating}
              title="Add up every contribution recorded for the members"
              className="shrink-0 rounded-[10px] border border-texto/30 px-3 font-ui text-[16px] text-texto hover:bg-texto/[0.06] disabled:opacity-50"
            >
              {calculating ? "Calculating…" : "Calculate total"}
            </button>
          </span>
        </label>
        <label className="block">
          <span className={LABEL}>Milestone goal (USD)</span>
          <input value={goal} onChange={(e) => setGoal(e.target.value)} inputMode="decimal" required className={FIELD} />
        </label>
        {/* Cambia con cada campaña anual: se pega aqui el link nuevo. */}
        <label className="block sm:col-span-2">
          <span className={LABEL}>GoFundMe link (this year&apos;s campaign)</span>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://gofund.me/…"
            maxLength={500}
            className={FIELD}
          />
          <span className="mt-1 block font-ui text-[16px] text-texto/50">
            The “Donate Now” button on the Donations page opens this link. Update it when a new campaign starts.
          </span>
        </label>
      </div>

      {/* Vista previa de como queda en el inicio. */}
      <div aria-live="polite" className="mt-6 rounded-[14px] bg-fondo p-4">
        <p className="font-ui text-[16px] uppercase tracking-[0.12em] text-texto/45">Preview</p>
        {valid ? (
          <>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-texto/15">
              <div className="h-full rounded-full bg-verde transition-[width]" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-2 font-ui text-[16px] text-texto">
              {remaining > 0
                ? `${formatMoney(remaining).replace(".00", "")} to Our Next Funding Milestone`
                : "Milestone reached! 🎉 Set a new goal when you're ready."}
              <span className="ml-2 text-texto/50">({progress}%)</span>
            </p>
          </>
        ) : (
          <p className="mt-2 font-ui text-[16px] text-rojo">
            {urlValid ? "Enter a raised amount of 0 or more and a goal above 0." : "The GoFundMe link must start with https://"}
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={!valid || saving} className={BUTTON}>
          {saving ? "Saving…" : "Save milestone"}
        </button>
        {status && (
          <p role="status" className={`font-ui text-[16px] ${status.tone === "ok" ? "text-verde" : "text-rojo"}`}>
            {status.text}
          </p>
        )}
      </div>
    </form>
  );
}

// Comentarios del inicio: los que quieran, cada uno con su frase, autor y una foto
// opcional (ruta en S3; sin foto se muestran las iniciales).
function TestimonialsForm({ initial }: { initial: LandingContent["testimonials"] }) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [items, setItems] = useState<TestimonialInput[]>(() =>
    initial.map(({ quote, authorName, photoUrl }) => ({ quote, authorName, photoUrl: photoUrl ?? "" })),
  );
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const update = (index: number, patch: Partial<TestimonialInput>) =>
    setItems((list) => list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const move = (index: number, delta: number) =>
    setItems((list) => {
      const next = [...list];
      [next[index], next[index + delta]] = [next[index + delta], next[index]];
      return next;
    });

  async function remove(index: number) {
    const ok = await confirm({
      title: "Remove this comment?",
      message: "It disappears from the home page once you save.",
      confirmLabel: "Remove",
      tone: "danger",
    });
    if (ok) setItems((list) => list.filter((_, i) => i !== index));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await updateTestimonials(
        items.map((item) => ({
          quote: item.quote.trim(),
          authorName: item.authorName.trim(),
          photoUrl: item.photoUrl?.trim().replace(/^\/+/, "") || null,
        })),
      );
      await refreshHomePage();
      setStatus({
        tone: "ok",
        text:
          items.length === 0
            ? "Saved. With no comments, the home page shows the default ones."
            : "Comments saved and published on the home page.",
      });
      router.refresh();
    } catch (error) {
      setStatus({ tone: "error", text: errorText(error) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} aria-labelledby="testimonials-title" className="rounded-[22px] bg-superficie p-5 sm:p-7">
      {dialog}
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="testimonials-title" className="font-heading text-[26px] text-texto">
          Member comments
        </h2>
        <p className="font-ui text-[16px] text-texto/55">
          {items.length} {items.length === 1 ? "comment" : "comments"}
        </p>
      </div>
      <p className="mt-1 font-ui text-[16px] text-texto/60">
        The speech bubbles on the home page, in this order. The carousel shows three at a time and rotates through all of them.
      </p>

      <ol className="mt-5 space-y-4">
        {items.map((item, index) => {
          const photo = mediaUrl(item.photoUrl);
          return (
            <li key={index} className="rounded-[16px] bg-fondo p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="font-ui text-[16px] uppercase tracking-[0.12em] text-texto/50">Comment {index + 1}</p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move comment ${index + 1} up`}
                    className="rounded-full px-2 py-1 font-ui text-[16px] text-texto/70 hover:bg-texto/[0.08] disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === items.length - 1}
                    aria-label={`Move comment ${index + 1} down`}
                    className="rounded-full px-2 py-1 font-ui text-[16px] text-texto/70 hover:bg-texto/[0.08] disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="ml-1 rounded-full px-3 py-1 font-ui text-[16px] text-rojo hover:bg-rojo/10"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <label className="block">
                <span className={LABEL}>Comment</span>
                <textarea
                  value={item.quote}
                  onChange={(e) => update(index, { quote: e.target.value })}
                  required
                  maxLength={700}
                  rows={3}
                  className={`${FIELD} resize-y`}
                />
                <span className="mt-1 block text-right font-ui text-[16px] text-texto/45">{item.quote.length}/700</span>
              </label>

              {/* Nombre y foto: uno debajo del otro en celular; en pantallas
                  medianas, lado a lado. La miniatura va junto al campo de foto. */}
              <div className="mt-2 grid gap-5 md:grid-cols-2 md:items-start">
                <label className="block">
                  <span className={LABEL}>Name</span>
                  <input
                    value={item.authorName}
                    onChange={(e) => update(index, { authorName: e.target.value })}
                    required
                    maxLength={120}
                    className={FIELD}
                  />
                </label>
                <div>
                  <label className="block">
                    <span className={LABEL}>Photo (optional)</span>
                    <span className="mt-1 flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-texto/15 font-ui text-[16px] text-texto"
                      >
                        {photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={photo} alt="" className="h-full w-full object-cover" />
                        ) : (
                          initials(item.authorName)
                        )}
                      </span>
                      <input
                        value={item.photoUrl ?? ""}
                        onChange={(e) => update(index, { photoUrl: e.target.value })}
                        placeholder="landing/comments/caroline.jpg"
                        maxLength={500}
                        className={`${FIELD} mt-0 min-w-0 flex-1`}
                      />
                    </span>
                  </label>
                  <UploadButton purpose="landing" label="Upload photo" className="mt-3" onUploaded={(photoUrl) => update(index, { photoUrl })} />
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {items.length < MAX_TESTIMONIALS && (
        <button
          type="button"
          onClick={() => setItems((list) => [...list, { quote: "", authorName: "", photoUrl: "" }])}
          className="mt-4 w-full rounded-[16px] border-2 border-dashed border-texto/25 py-4 font-ui text-[16px] text-texto/75 hover:border-texto/45 hover:text-texto"
        >
          + Add a comment
        </button>
      )}

      <p className="mt-4 font-ui text-[16px] text-texto/50">
        Photo: path in media storage (S3). Without one, the person&apos;s initials are shown.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={saving} className={BUTTON}>
          {saving ? "Saving…" : "Save comments"}
        </button>
        {status && (
          <p role="status" className={`font-ui text-[16px] ${status.tone === "ok" ? "text-verde" : "text-rojo"}`}>
            {status.text}
          </p>
        )}
      </div>
    </form>
  );
}

export default function LandingEditor({ content }: { content: LandingContent }) {
  return (
    <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
      <FundraiserForm initial={content.fundraiser} />
      <TestimonialsForm initial={content.testimonials} />
    </div>
  );
}
