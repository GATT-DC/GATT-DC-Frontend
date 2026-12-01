"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import MemberAvatar from "@/components/networking/MemberAvatar";
import { getNetworkMember, type NetworkMember, type NetworkMemberDetail } from "@/lib/api";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-texto/15 py-5">
      <h3 className="font-heading text-[17px] font-normal text-texto">{title}</h3>
      <div className="mt-2">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="font-heading text-[16px] text-texto">{label}</dt>
      <dd className="mt-0.5 font-serif font-light text-[16px] text-texto/85 [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
      <rect x="4" y="5.5" width="16" height="14" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </svg>
  );
}

const loadingLine = <span className="inline-block h-4 w-40 animate-pulse rounded bg-texto/10" />;

// Perfil de un miembro en un panel a la derecha. Lo de la lista se ve al
// instante; el correo y los eventos en comun llegan despues.
export default function MemberProfilePanel({ member, onClose }: { member: NetworkMember; onClose: () => void }) {
  const [detail, setDetail] = useState<NetworkMemberDetail | null>(null);
  const [error, setError] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let cancelled = false;
    getNetworkMember(member.id)
      .then((data) => !cancelled && setDetail(data))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [member.id]);

  // Esc cierra; la pagina de atras no se desplaza mientras esta abierto.
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const name = `${member.firstName} ${member.lastName}`;
  const memberSince = new Date(`${member.memberSince}T00:00:00`).getFullYear();

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Close profile" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Profile of ${name}`}
        className="relative flex h-full w-full max-w-[520px] flex-col overflow-y-auto bg-white shadow-[-12px_0_40px_rgba(0,0,0,0.3)] dark:bg-fondo"
      >
        <div className="flex items-center justify-between border-b border-texto/10 px-6 py-4">
          <p className="font-serif font-light text-[16px] text-texto/80">Member profile</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full text-texto hover:bg-texto/10"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 px-6 pb-6">
          <div className="flex items-center gap-5 py-6">
            <MemberAvatar member={member} size="lg" />
            <div className="min-w-0">
              <h2 className="font-serif font-light text-[24px] leading-tight text-texto">{name}</h2>
              <p className="mt-1 font-ui text-[16px] text-texto/60">
                {[member.organization, member.location].filter(Boolean).join("  |  ")}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-verde/15 px-3 py-0.5 font-ui text-[16px] text-verde">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                  Active member since {memberSince}
                </span>
                {member.isBoardMember && (
                  <span className="rounded-full bg-morado/20 px-3 py-0.5 font-ui text-[16px] text-morado">★ GATT DC Board Member</span>
                )}
              </div>
            </div>
          </div>

          {detail?.linkedinUrl ? (
            <a
              href={detail.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-1.5 rounded-full border border-texto/80 py-2 font-ui text-[16px] text-texto transition-colors hover:bg-texto/[0.06]"
            >
              View LinkedIn <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span className="block h-[42px] w-full animate-pulse rounded-full bg-texto/10" />
          )}

          {error && (
            <p role="alert" className="mt-5 font-ui text-[16px] text-rojo">
              We couldn&apos;t load the rest of this profile. Please try again.
            </p>
          )}

          <div className="mt-6">
            {detail?.biography && (
              <Section title={`About ${member.firstName}`}>
                <p className="whitespace-pre-line font-serif text-[16px] font-light leading-[1.5] text-texto/90">{detail.biography}</p>
              </Section>
            )}

            <section className="border-t border-texto/15 py-5">
              <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                <Field label="Organization">{member.organization}</Field>
                <Field label="Position">{member.position}</Field>
                <Field label="Email">
                  {detail ? (
                    <a href={`mailto:${detail.email}`} className="text-primario hover:underline">
                      {detail.email}
                    </a>
                  ) : (
                    loadingLine
                  )}
                </Field>
                {member.location && <Field label="City / State">{member.location}</Field>}
              </dl>
            </section>

            {member.expertiseAreas.length > 0 && (
              <Section title="Areas of Expertise">
                <ul className="flex flex-wrap gap-2">
                  {member.expertiseAreas.map((area) => (
                    <li
                      key={area}
                      className={`rounded-full px-3.5 py-1 font-ui text-[16px] ${
                        member.sharedAreas.includes(area) ? "bg-primario/15 text-primario" : "bg-texto/10 text-texto/85"
                      }`}
                    >
                      {area}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            <Section title="GATT DC Events in Common">
              {!detail ? (
                loadingLine
              ) : detail.eventsInCommon.length === 0 ? (
                <p className="font-serif font-light text-[16px] text-texto/60">No events in common yet.</p>
              ) : (
                <ul className="space-y-3">
                  {detail.eventsInCommon.map((event) => (
                    <li key={event.slug} className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rojo/20 text-rojo">
                        <CalendarIcon />
                      </span>
                      <div className="min-w-0">
                        <Link href={`/events/${event.slug}`} className="font-heading text-[16px] text-texto hover:underline">
                          {event.name.replace(/\*/g, "")}
                        </Link>
                        <p className="font-serif font-light text-[16px] text-texto/60">
                          {event.isPast ? "You both attended this event" : "You're both registered"}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          </div>
        </div>

        <p className="border-t border-texto/10 px-6 py-4 text-center font-ui text-[16px] text-texto/50">
          The information in this profile is shared with the member&apos;s permission.
        </p>
      </aside>
    </div>
  );
}
