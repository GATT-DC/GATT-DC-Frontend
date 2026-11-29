"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import BoardMemberProfile from "@/components/sections/BoardMemberProfile";
import { BOARD_PROFILES } from "@/components/sections/board-profiles";
import {
  MEMBER_PHOTO_SIZES,
  flyFrom,
  prefersReducedMotion,
  riseIn,
} from "@/components/sections/board-transition";
import BackFolderOverlay, {
  type BackFolderOrigin,
} from "@/components/layout/BackFolderOverlay";
import FolderTab from "@/components/layout/FolderTab";
import Paperclip from "@/components/layout/Paperclip";
import Pushpin from "@/components/layout/Pushpin";

const IMAGE_DIR = "/images/landing/discover-gatt";

// Interior oscuro de la carpeta abierta y tapa naranja (segun el mockup).
const INTERIOR_COLOR = "var(--color-carpeta-interior)";
const COVER_COLOR = "var(--color-naranja)";
// Pestañas de las juntas anteriores (aun sin contenido).
const PAST_BOARD_COLOR = "#f8a47e";
const PAST_BOARDS = ["2025-2020", "2020-2010", "2010-2000", "2000-1970", "1948-1970"];

type Member = {
  name: string;
  role: string;
  photo: string;
  frame: string;
  linkedin: string;
  // Adorno sobre la tarjeta (chinche o clip), como en el mockup.
  decoration?: "pin" | "clip";
};

const BOARD: Member[] = [
  { name: "Alexa Burr", linkedin: "https://www.linkedin.com/in/alexa-burr/", role: "Chair", photo: "Alexa.png", frame: "var(--color-morado)", decoration: "pin" },
  { name: "Ryan Migeed", linkedin: "https://www.linkedin.com/in/ryanmigeed/", role: "Director of Financial Affairs", photo: "Ryan.png", frame: "var(--color-rojo)" },
  { name: "Jordan Strickler", linkedin: "https://www.linkedin.com/in/jordan-s-147092134/", role: "Director of External Relations", photo: "Jordan.png", frame: "var(--color-azul)" },
  { name: "Santiago Gomez", linkedin: "https://www.linkedin.com/in/santiago1gomez/", role: "Director of Event Planning", photo: "Santiago.png", frame: "var(--color-amarillo)" },
];

const ADVISORS: Member[] = [
  { name: "Thomas Abrams", linkedin: "https://www.linkedin.com/in/thomas-abrams/", role: "Senior Advisor", photo: "Thomas.png", frame: "#ffffff" },
  { name: "Zachary Simmons", linkedin: "https://www.linkedin.com/in/zachary-simmons-69a30753/", role: "Senior Advisor", photo: "ZACHARY.png", frame: "#ffffff" },
];

// En desktop la junta llena el ancho de la carpeta en 4 columnas (los
// asesores usan las mismas) y la carpeta se desplaza a lo alto.
const CARD_GAP = "clamp(1rem, 2.2vw, 2.5rem)";

function BoardLabel({ className = "" }: { className?: string }) {
  return (
    <span className={`font-heading ${className}`}>
      The GATT DC{" "}
      <span className="font-script inline-block px-0.5 text-[1.3em] leading-none">
        Board
      </span>
    </span>
  );
}

function ArrowBadge({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full"
      style={{ backgroundColor: color }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ffffff"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3 w-3"
      >
        <path d="M7 17 17 7M9 7h8v8" />
      </svg>
    </span>
  );
}

function MemberCard({
  member,
  delay,
  advisor = false,
  onSelect,
}: {
  member: Member;
  delay: number;
  advisor?: boolean;
  // Abre el perfil del miembro (solo si tiene).
  onSelect?: () => void;
}) {
  return (
    <li
      data-folder-enter="rise"
      data-folder-delay={delay}
      className="relative flex w-full flex-col items-center text-center lg:w-full"
    >
      <div
        className="group relative w-full rounded-[16px] p-[5px]"
        style={{ backgroundColor: member.frame }}
      >
        {/* Toda la foto abre el perfil; el enlace de LinkedIn queda encima. */}
        {onSelect && (
          <button
            type="button"
            data-member={member.name}
            onClick={onSelect}
            aria-label={`Read more about ${member.name}`}
            className="absolute inset-0 z-[1] rounded-[16px] transition-[box-shadow] hover:shadow-[0_0_0_3px_rgba(255,255,255,0.35)] focus-visible:shadow-[0_0_0_3px_rgba(255,255,255,0.6)] focus-visible:outline-none"
          />
        )}
        <div
          className="relative aspect-[984/1264] overflow-hidden rounded-[11px]"
          style={{ backgroundColor: member.frame }}
        >
          <Image
            src={`${IMAGE_DIR}/${member.photo}`}
            alt={`Portrait of ${member.name}`}
            fill
            sizes={MEMBER_PHOTO_SIZES}
            className="object-cover"
          />
        </div>
        <ArrowBadge color={advisor ? "#111111" : member.frame} />
        <a
          href={member.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`LinkedIn de ${member.name}`}
          className="absolute bottom-2 right-2 z-[2] flex h-7 w-7 items-center justify-center rounded transition-transform hover:scale-110 focus-visible:scale-110"
        >
          <Image
            src={`${IMAGE_DIR}/linkedin.png`}
            alt=""
            width={20}
            height={20}
            className="h-5 w-5"
          />
        </a>
      </div>
      {member.decoration === "pin" && (
        <Pushpin className="pointer-events-none absolute -left-3 -top-6 z-10 h-10 w-9 -rotate-12 drop-shadow-[0_3px_3px_rgba(0,0,0,0.4)]" />
      )}
      {member.decoration === "clip" && (
        <Paperclip className="pointer-events-none absolute -right-4 -top-5 z-10 h-20 w-7 rotate-[8deg]" />
      )}
      <p className="font-heading mt-2 text-[16px] uppercase leading-tight text-texto lg:mt-2.5 lg:text-[18px]">
        {member.name}
      </p>
      <p className="mt-1 w-full px-1 font-serif text-[16px] font-light leading-snug text-texto/90 lg:text-[16px] [overflow-wrap:anywhere]">
        {member.role}
      </p>
    </li>
  );
}

// Contenido de la carpeta: la junta y los asesores, o el perfil del miembro
// elegido. Se desmonta al cerrar la carpeta, asi que al volver a abrirla
// siempre arranca en la junta.
function BoardContent() {
  // Miembro abierto y donde estaba la foto de su tarjeta al tocarla.
  const [selected, setSelected] = useState<{ member: Member; from: DOMRect | null } | null>(null);
  // Miembro del que se volvio y donde estaba su foto en el perfil: la foto
  // regresa a su tarjeta y la tarjeta recupera el foco.
  const returnTo = useRef<{ name: string; from: DOMRect } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const member = selected?.member;
  const profile = member ? BOARD_PROFILES[member.name] : undefined;

  // Marco de la foto de una tarjeta (el padre de su boton).
  const cardFrame = (name: string) =>
    gridRef.current?.querySelector<HTMLElement>(`[data-member="${CSS.escape(name)}"]`)
      ?.parentElement ?? null;

  // Al volver a la junta (antes de pintarla).
  useLayoutEffect(() => {
    const back = returnTo.current;
    if (selected || !back) return;
    returnTo.current = null;
    const frame = gridRef.current?.querySelector<HTMLElement>(
      `[data-member="${CSS.escape(back.name)}"]`,
    )?.parentElement;
    if (!frame) return;
    frame.scrollIntoView({ block: "center" });
    frame.querySelector<HTMLElement>("[data-member]")?.focus({ preventScroll: true });
    if (prefersReducedMotion() || !gridRef.current) return;
    flyFrom(frame, back.from);
    const others = [...gridRef.current.querySelectorAll("[data-folder-enter]")].filter(
      (el) => !el.contains(frame),
    );
    riseIn(others, 120, 25);
  }, [selected]);

  const select = (member: Member) =>
    BOARD_PROFILES[member.name]
      ? () =>
          setSelected({
            member,
            from: cardFrame(member.name)?.getBoundingClientRect() ?? null,
          })
      : undefined;

  if (member && profile) {
    return (
      <div className="relative px-6 py-10 sm:px-10 lg:px-[5%] lg:pb-16 lg:pt-14">
        {/* El titulo de la carpeta sigue nombrando el dialogo. */}
        <h2 id="board-title" className="sr-only">
          The GATT DC Board
        </h2>
        <BoardMemberProfile
          name={member.name}
          photo={member.photo}
          frame={member.frame}
          linkedin={member.linkedin}
          profile={profile}
          fromRect={selected?.from ?? null}
          onBack={(photoRect) => {
            returnTo.current = { name: member.name, from: photoRect };
            setSelected(null);
          }}
        />
      </div>
    );
  }

  return (
    <div ref={gridRef} className="relative px-6 py-10 sm:px-10 lg:px-[5%] lg:pb-16 lg:pt-14">
      <div style={{ "--gap": CARD_GAP } as CSSProperties}>
        <div data-folder-enter="rise" className="text-center">
          <h2
            id="board-title"
            className="font-heading text-[40px] font-normal leading-none text-texto lg:text-[length:clamp(52px,5vw,80px)]"
          >
            The GATT DC{" "}
            <span className="font-script inline-block px-1 text-[1.25em] leading-[0.9]">
              Board
            </span>
          </h2>
          <p className="font-serif text-[16px] font-light text-texto lg:-mt-1 lg:text-[17px]">2026</p>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-6 lg:mt-8 lg:grid-cols-4 lg:gap-x-[var(--gap)] lg:gap-y-8">
          {BOARD.map((member, i) => (
            <MemberCard
              key={member.name}
              member={member}
              delay={80 + i * 60}
              onSelect={select(member)}
            />
          ))}
        </ul>

        <hr
          data-folder-enter="rise"
          data-folder-delay={300}
          className="mt-8 border-dashed border-texto/25 lg:mt-12"
        />

        <h3
          data-folder-enter="rise"
          data-folder-delay={320}
          className="font-heading mt-6 text-[22px] font-normal text-texto lg:mt-10 lg:text-[28px]"
        >
          Advisors to the{" "}
          <span className="font-script inline-block px-1 text-[1.3em] leading-none">
            Board
          </span>
        </h3>

        <ul className="mt-5 grid grid-cols-2 gap-x-5 gap-y-6 lg:mt-6 lg:grid-cols-4 lg:gap-x-[var(--gap)] lg:gap-y-8">
          {ADVISORS.map((member, i) => (
            <MemberCard
              key={member.name}
              member={member}
              delay={380 + i * 60}
              advisor
              onSelect={select(member)}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function BoardOverlay({
  open,
  onClose,
  origin,
  highlighted,
}: {
  open: boolean;
  onClose: () => void;
  origin: BackFolderOrigin;
  highlighted: boolean;
}) {
  return (
    <BackFolderOverlay
      open={open}
      onClose={onClose}
      origin={origin}
      highlighted={highlighted}
      titleId="board-title"
      closeLabel="Cerrar The GATT DC Board"
      renderLabel={(className) => <BoardLabel className={className} />}
      closedTabFill="var(--color-carpeta-2)"
      accent="var(--color-naranja)"
      texture="board"
      coverColor={COVER_COLOR}
      interiorColor={INTERIOR_COLOR}
      coveringTab={
        <FolderTab fill="var(--color-carpeta-3)">
          <span className="font-heading text-[18px] text-verde lg:text-[22px]">
            Our{" "}
            <span className="font-script inline-block px-0.5 text-[1.3em] leading-none">
              Mission
            </span>
          </span>
        </FolderTab>
      }
      scroll
      sideTabs={
        <div aria-hidden="true">
          {PAST_BOARDS.map((years, i) => (
            <span
              key={years}
              className="absolute left-full h-14"
              style={{ top: `calc(3% + 20rem + ${i} * 11.5rem)` }}
            >
              <span
                className="block origin-top-left"
                style={{ transform: "rotate(90deg) translateY(-100%)" }}
              >
                <FolderTab fill={PAST_BOARD_COLOR} size="lg">
                  <span className="font-heading text-[22px] text-white">
                    {years}
                  </span>
                </FolderTab>
              </span>
            </span>
          ))}
        </div>
      }
    >
      <BoardContent />
    </BackFolderOverlay>
  );
}
