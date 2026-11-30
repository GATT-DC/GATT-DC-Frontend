"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import { refreshHomePage } from "@/app/admin/landing/actions";
import UploadButton from "@/components/editor/UploadButton";
import { FRAME_COLORS, FRAME_LABELS, boardImageUrl } from "@/components/sections/board-ui";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import {
  ApiError,
  createBoardMember,
  deleteBoardMember,
  reorderBoardMembers,
  updateBoardMember,
  type BoardDecoration,
  type BoardFrame,
  type BoardGroup,
  type BoardMember,
  type BoardMemberInput,
} from "@/lib/api";

const LABEL = "mb-1.5 block font-ui text-[16px] uppercase tracking-[0.1em] text-texto/60";
const FIELD =
  "w-full rounded-[10px] border border-texto/20 bg-fondo px-3 py-2 font-ui text-[16px] text-texto outline-none focus:border-modulo";
const PRIMARY =
  "rounded-full bg-modulo px-5 py-2 font-ui text-[16px] font-medium text-modulo-texto transition-opacity hover:opacity-90 disabled:opacity-50";
const SMALL =
  "inline-flex items-center rounded-full border border-texto/30 px-3 py-1 font-ui text-[16px] text-texto transition-colors hover:bg-texto/[0.06] disabled:opacity-40";

const GROUP_LABELS: Record<BoardGroup, string> = { board: "Board", advisor: "Advisors", past: "Past boards" };
const FRAMES = Object.keys(FRAME_COLORS) as BoardFrame[];

// Formulario: el perfil va en textos simples (parrafos separados por una
// linea en blanco, areas y titulos uno por linea).
type EducationForm = { school: string; degrees: string; logoUrl: string };
type Form = {
  group: BoardGroup;
  period: string;
  name: string;
  role: string;
  photoUrl: string;
  linkedinUrl: string;
  frameColor: BoardFrame;
  decoration: BoardDecoration | "";
  isVisible: boolean;
  hasProfile: boolean;
  title: string;
  position: string;
  organizationName: string;
  organizationCaption: string;
  organizationLogoUrl: string;
  email: string;
  background: string;
  expertise: string;
  education: EducationForm[];
  beyondTheOffice: string;
  moreAbout: string;
};

function toForm(member?: BoardMember, group: BoardGroup = "board"): Form {
  const p = member?.profile;
  return {
    group: member?.group ?? group,
    period: member?.period ?? "",
    name: member?.name ?? "",
    role: member?.role ?? "",
    photoUrl: member?.photoUrl ?? "",
    linkedinUrl: member?.linkedinUrl ?? "",
    frameColor: member?.frameColor ?? (group === "board" ? "naranja" : "blanco"),
    decoration: member?.decoration ?? "",
    isVisible: member?.isVisible ?? true,
    hasProfile: Boolean(p),
    title: p?.title ?? "",
    position: p?.position ?? "",
    organizationName: p?.organizationName ?? "",
    organizationCaption: p?.organizationCaption ?? "",
    organizationLogoUrl: p?.organizationLogoUrl ?? "",
    email: p?.email ?? "",
    background: p?.background.join("\n\n") ?? "",
    expertise: p?.expertise.join("\n") ?? "",
    education: p?.education.map((e) => ({ school: e.school, degrees: e.degrees.join("\n"), logoUrl: e.logoUrl ?? "" })) ?? [],
    beyondTheOffice: p?.beyondTheOffice ?? "",
    moreAbout: p?.moreAbout ?? "",
  };
}

const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);
const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
const orNull = (text: string) => text.trim() || null;

function toInput(form: Form): BoardMemberInput {
  return {
    group: form.group,
    period: form.group === "past" ? orNull(form.period) : null,
    name: form.name.trim(),
    role: form.role.trim(),
    photoUrl: orNull(form.photoUrl),
    linkedinUrl: orNull(form.linkedinUrl),
    frameColor: form.frameColor,
    decoration: form.decoration || null,
    isVisible: form.isVisible,
    profile: form.hasProfile
      ? {
          title: form.title.trim(),
          position: form.position.trim(),
          organizationName: form.organizationName.trim(),
          organizationCaption: orNull(form.organizationCaption),
          organizationLogoUrl: orNull(form.organizationLogoUrl),
          email: orNull(form.email),
          background: paragraphs(form.background),
          expertise: lines(form.expertise),
          education: form.education
            .filter((e) => e.school.trim())
            .map((e) => ({ school: e.school.trim(), degrees: lines(e.degrees), logoUrl: orNull(e.logoUrl) })),
          beyondTheOffice: orNull(form.beyondTheOffice),
          moreAbout: orNull(form.moreAbout),
        }
      : null,
  };
}

function problem(form: Form): string | null {
  if (!form.name.trim() || !form.role.trim()) return "Add the name and the role.";
  if (form.group === "past" && !/^\d{4}\s*[-–]\s*\d{4}$/.test(form.period.trim())) return "Past boards need a period, like 2020-2025.";
  if (form.linkedinUrl.trim() && !/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/\S+$/i.test(form.linkedinUrl.trim())) {
    return "The LinkedIn link must look like https://www.linkedin.com/in/name";
  }
  if (form.hasProfile && (!form.title.trim() || !form.position.trim() || !form.organizationName.trim())) {
    return "The profile needs the title at GATT DC, the current position and the organization.";
  }
  return null;
}

function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className={LABEL}>{label}</span>
      {children}
      {hint && <span className="mt-1 block font-ui text-[16px] text-texto/45">{hint}</span>}
    </label>
  );
}

function Thumb({ path, name }: { path: string | null; name: string }) {
  const src = boardImageUrl(path);
  return (
    <span className="flex h-14 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md bg-texto/10 font-heading text-[16px] text-texto/60">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        name.charAt(0)
      )}
    </span>
  );
}

// Formulario de un integrante (nuevo o existente).
function MemberForm({ member, group, onDone }: { member?: BoardMember; group: BoardGroup; onDone: () => void }) {
  const router = useRouter();
  const [form, setForm] = useState<Form>(() => toForm(member, group));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (changes: Partial<Form>) => setForm((f) => ({ ...f, ...changes }));
  const setEducation = (i: number, changes: Partial<EducationForm>) =>
    set({ education: form.education.map((e, j) => (j === i ? { ...e, ...changes } : e)) });

  async function save() {
    const issue = problem(form);
    if (issue) {
      setError(issue);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      if (member) await updateBoardMember(member.id, toInput(form));
      else await createBoardMember(toInput(form));
      await refreshHomePage();
      router.refresh();
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 rounded-[18px] border border-texto/15 bg-superficie p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Group">
          <select value={form.group} onChange={(e) => set({ group: e.target.value as BoardGroup })} className={FIELD}>
            <option value="board">Board</option>
            <option value="advisor">Advisor</option>
            <option value="past">Past board</option>
          </select>
        </Field>
        {form.group === "past" && (
          <Field label="Period" hint="It becomes a tab on the side of the folder.">
            <input value={form.period} onChange={(e) => set({ period: e.target.value })} placeholder="2020-2025" maxLength={20} className={FIELD} />
          </Field>
        )}
        <Field label="Name">
          <input value={form.name} onChange={(e) => set({ name: e.target.value })} maxLength={120} className={FIELD} />
        </Field>
        <Field label="Role on the card">
          <input value={form.role} onChange={(e) => set({ role: e.target.value })} placeholder="Chair" maxLength={150} className={FIELD} />
        </Field>
        <Field label="LinkedIn (optional)">
          <input value={form.linkedinUrl} onChange={(e) => set({ linkedinUrl: e.target.value })} placeholder="https://www.linkedin.com/in/name" maxLength={500} className={FIELD} />
        </Field>
        <div>
          <span className={LABEL}>Photo</span>
          <div className="flex items-start gap-3">
            <Thumb path={orNull(form.photoUrl)} name={form.name || "?"} />
            <div className="min-w-0 flex-1 space-y-2">
              <UploadButton purpose="board" label="Upload photo" onUploaded={(photoUrl) => set({ photoUrl })} />
              <input value={form.photoUrl} onChange={(e) => set({ photoUrl: e.target.value })} placeholder="Or a path: board/photo.jpg" maxLength={1000} className={FIELD} />
            </div>
          </div>
        </div>
        <div>
          <span className={LABEL}>Card frame</span>
          <div className="flex flex-wrap gap-2">
            {FRAMES.map((frame) => (
              <button
                key={frame}
                type="button"
                onClick={() => set({ frameColor: frame })}
                aria-pressed={form.frameColor === frame}
                title={FRAME_LABELS[frame]}
                className={`h-8 w-8 rounded-full border-2 ${form.frameColor === frame ? "border-texto" : "border-texto/20"}`}
                style={{ backgroundColor: FRAME_COLORS[frame] }}
              >
                <span className="sr-only">{FRAME_LABELS[frame]}</span>
              </button>
            ))}
          </div>
        </div>
        <Field label="Decoration">
          <select value={form.decoration} onChange={(e) => set({ decoration: e.target.value as BoardDecoration | "" })} className={FIELD}>
            <option value="">None</option>
            <option value="pin">Push pin</option>
            <option value="clip">Paper clip</option>
          </select>
        </Field>
      </div>

      <label className="flex items-center gap-3 font-ui text-[16px] text-texto">
        <input type="checkbox" checked={form.isVisible} onChange={(e) => set({ isVisible: e.target.checked })} className="h-4 w-4 accent-[var(--color-modulo)]" />
        Show on the home page
      </label>

      <div className="rounded-[14px] border border-texto/10 p-4">
        <label className="flex items-center gap-3 font-ui text-[16px] text-texto">
          <input type="checkbox" checked={form.hasProfile} onChange={(e) => set({ hasProfile: e.target.checked })} className="h-4 w-4 accent-[var(--color-modulo)]" />
          Full profile (opens when visitors tap the card)
        </label>
        {form.hasProfile && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Title at GATT DC">
              <input value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="Board Chair" maxLength={150} className={FIELD} />
            </Field>
            <Field label="Current position">
              <input value={form.position} onChange={(e) => set({ position: e.target.value })} maxLength={200} className={FIELD} />
            </Field>
            <Field label="Organization">
              <input value={form.organizationName} onChange={(e) => set({ organizationName: e.target.value })} maxLength={200} className={FIELD} />
            </Field>
            <Field label="Under the organization (optional)" hint='Defaults to "current role".'>
              <input value={form.organizationCaption} onChange={(e) => set({ organizationCaption: e.target.value })} maxLength={100} className={FIELD} />
            </Field>
            <div>
              <span className={LABEL}>Organization logo (optional)</span>
              <div className="space-y-2">
                <UploadButton purpose="board" label="Upload logo" onUploaded={(organizationLogoUrl) => set({ organizationLogoUrl })} />
                <input value={form.organizationLogoUrl} onChange={(e) => set({ organizationLogoUrl: e.target.value })} placeholder="Or a path" maxLength={1000} className={FIELD} />
              </div>
            </div>
            <Field label="Email (optional)">
              <input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} maxLength={200} className={FIELD} />
            </Field>
            <Field label="Professional background" hint="Leave a blank line between paragraphs." className="sm:col-span-2">
              <textarea value={form.background} onChange={(e) => set({ background: e.target.value })} rows={5} className={`${FIELD} resize-y`} />
            </Field>
            <Field label="Areas of expertise" hint="One per line." className="sm:col-span-2">
              <textarea value={form.expertise} onChange={(e) => set({ expertise: e.target.value })} rows={4} className={`${FIELD} resize-y`} />
            </Field>
            <div className="space-y-3 sm:col-span-2">
              <span className={LABEL}>Education</span>
              {form.education.map((school, i) => (
                <div key={i} className="grid gap-3 rounded-[12px] border border-texto/10 p-3 sm:grid-cols-2">
                  <Field label="School">
                    <input value={school.school} onChange={(e) => setEducation(i, { school: e.target.value })} maxLength={200} className={FIELD} />
                  </Field>
                  <Field label="Degrees" hint="One per line.">
                    <textarea value={school.degrees} onChange={(e) => setEducation(i, { degrees: e.target.value })} rows={2} className={`${FIELD} resize-y`} />
                  </Field>
                  <div className="flex flex-wrap items-start gap-3 sm:col-span-2">
                    <UploadButton purpose="board" label="Upload logo" onUploaded={(logoUrl) => setEducation(i, { logoUrl })} />
                    <input value={school.logoUrl} onChange={(e) => setEducation(i, { logoUrl: e.target.value })} placeholder="Or a logo path (optional)" maxLength={1000} className={`${FIELD} max-w-sm`} />
                    <button type="button" onClick={() => set({ education: form.education.filter((_, j) => j !== i) })} className={`${SMALL} ml-auto text-rojo`}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              <button type="button" onClick={() => set({ education: [...form.education, { school: "", degrees: "", logoUrl: "" }] })} className={SMALL}>
                + Add school
              </button>
            </div>
            <Field label="Beyond the office (optional)" className="sm:col-span-2">
              <textarea value={form.beyondTheOffice} onChange={(e) => set({ beyondTheOffice: e.target.value })} rows={3} className={`${FIELD} resize-y`} />
            </Field>
            <Field label="More about them (optional)" className="sm:col-span-2">
              <textarea value={form.moreAbout} onChange={(e) => set({ moreAbout: e.target.value })} rows={3} className={`${FIELD} resize-y`} />
            </Field>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="font-ui text-[16px] text-rojo">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={save} disabled={saving} className={PRIMARY}>
          {saving ? "Saving…" : member ? "Save changes" : "Add to the board"}
        </button>
        <button type="button" onClick={onDone} disabled={saving} className="font-ui text-[16px] text-texto/70 hover:underline">
          Cancel
        </button>
      </div>
    </div>
  );
}

// Administracion de The GATT DC Board: integrantes por grupo, con orden,
// visibilidad, perfil y fotos.
export default function BoardEditor({ members }: { members: BoardMember[] }) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  // Formulario abierto: el id del integrante, o "new:<grupo>".
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Secciones: junta, asesores y cada junta anterior por periodo.
  const sections: { key: string; title: string; group: BoardGroup; items: BoardMember[] }[] = [
    { key: "board", title: GROUP_LABELS.board, group: "board", items: members.filter((m) => m.group === "board") },
    { key: "advisor", title: GROUP_LABELS.advisor, group: "advisor", items: members.filter((m) => m.group === "advisor") },
  ];
  for (const period of [...new Set(members.filter((m) => m.group === "past").map((m) => m.period ?? ""))]) {
    sections.push({ key: `past:${period}`, title: `Past board ${period}`, group: "past", items: members.filter((m) => m.group === "past" && m.period === period) });
  }

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      await refreshHomePage();
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const move = (items: BoardMember[], index: number, delta: number) => {
    const ids = items.map((m) => m.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(index + delta, 0, moved);
    return run(() => reorderBoardMembers(ids));
  };

  async function remove(member: BoardMember) {
    const ok = await confirm({
      title: `Remove ${member.name}?`,
      message: "They disappear from the board on the home page. This can't be undone. To keep them for later, hide them instead.",
      confirmLabel: "Remove",
      tone: "danger",
    });
    if (ok) await run(() => deleteBoardMember(member.id));
  }

  return (
    <div className="space-y-10">
      {dialog}
      {error && (
        <p role="alert" className="rounded-[12px] bg-rojo/10 px-4 py-2 font-ui text-[16px] text-rojo">
          {error}
        </p>
      )}
      {sections.map((section) => (
        <section key={section.key} aria-labelledby={`board-${section.key}`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 id={`board-${section.key}`} className="font-heading text-[24px] font-normal text-texto">
              {section.title}
            </h2>
            {section.group !== "past" && (
              <button type="button" onClick={() => setEditing(`new:${section.group}`)} className={SMALL}>
                + Add {section.group === "board" ? "board member" : "advisor"}
              </button>
            )}
          </div>
          {editing === `new:${section.group}` && <MemberForm group={section.group} onDone={() => setEditing(null)} />}
          {section.items.length === 0 ? (
            <p className="font-ui text-[16px] text-texto/55">Nobody here yet.</p>
          ) : (
            <ul className="divide-y divide-texto/10 rounded-[16px] border border-texto/10">
              {section.items.map((member, i) => (
                <li key={member.id} className="p-3 sm:p-4">
                  {editing === member.id ? (
                    <MemberForm member={member} group={member.group} onDone={() => setEditing(null)} />
                  ) : (
                    <div className="flex flex-wrap items-center gap-3">
                      <Thumb path={member.photoUrl} name={member.name} />
                      <div className="min-w-0 flex-1">
                        <p className="font-ui text-[16px] font-medium text-texto">
                          {member.name}
                          {!member.isVisible && <span className="ml-2 rounded-full bg-texto/10 px-2 py-0.5 text-[16px] font-normal text-texto/70">Hidden</span>}
                        </p>
                        <p className="font-ui text-[16px] text-texto/60">
                          {member.role}
                          {member.profile ? " · Full profile" : ""}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => move(section.items, i, -1)} disabled={busy || i === 0} className={SMALL} aria-label={`Move ${member.name} up`}>
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => move(section.items, i, 1)}
                          disabled={busy || i === section.items.length - 1}
                          className={SMALL}
                          aria-label={`Move ${member.name} down`}
                        >
                          ↓
                        </button>
                        <button type="button" onClick={() => setEditing(member.id)} disabled={busy} className={SMALL}>
                          Edit
                        </button>
                        <button type="button" onClick={() => remove(member)} disabled={busy} className={`${SMALL} text-rojo`}>
                          Remove
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <p className="font-ui text-[16px] text-texto/60">Past boards show up as tabs on the side of the folder, one per period.</p>
          <button type="button" onClick={() => setEditing("new:past")} className={SMALL}>
            + Add to a past board
          </button>
        </div>
        {editing === "new:past" && <MemberForm group="past" onDone={() => setEditing(null)} />}
      </section>
    </div>
  );
}
