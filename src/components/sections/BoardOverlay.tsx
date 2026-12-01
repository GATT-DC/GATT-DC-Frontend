"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import BoardMemberProfile from "@/components/sections/BoardMemberProfile";
import { BoardPhoto, FRAME_COLORS } from "@/components/sections/board-ui";
import type { BoardMember } from "@/lib/api";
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
// Hoja y pestaña de las juntas anteriores ("Our Board Through the Years"),
// en naranja suave. Mientras se ven, la pestaña principal tambien.
const PAST_BOARD_COLOR = "#f8a47e";

// "2025-2026" -> "2025 to 2026"; un solo año queda igual.
const formatPeriod = (period: string) => period.replace(/\s*[-–]\s*/, " to ");

function PastLabel({ className = "" }: { className?: string }) {
  return (
    <span className={`font-heading ${className}`}>
      Our Board{" "}
      <span className="font-script inline-block px-0.5 text-[1.3em] leading-none">Through</span> the Years
    </span>
  );
}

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
  member: BoardMember;
  delay: number;
  advisor?: boolean;
  // Abre el perfil del miembro (solo si tiene).
  onSelect?: () => void;
}) {
  const frame = FRAME_COLORS[member.frameColor];
  return (
    <li
      data-folder-enter="rise"
      data-folder-delay={delay}
      className="relative flex w-full flex-col items-center text-center lg:w-full"
    >
      <div
        className="group relative w-full rounded-[16px] p-[5px]"
        style={{ backgroundColor: frame }}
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
          style={{ backgroundColor: frame }}
        >
          <BoardPhoto path={member.photoUrl} alt={`Portrait of ${member.name}`} sizes={MEMBER_PHOTO_SIZES} />
        </div>
        {onSelect && <ArrowBadge color={advisor ? "#111111" : frame} />}
        {member.linkedinUrl && (
          <a
            href={member.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${member.name} on LinkedIn`}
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
        )}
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
      {/* Juntas anteriores: el periodo, si lo tiene. */}
      {member.group === "past" && member.period && (
        <p className="w-full px-1 font-serif text-[16px] font-light leading-snug text-texto/70">{formatPeriod(member.period)}</p>
      )}
    </li>
  );
}

// Contenido de la carpeta: la junta y los asesores (o todas las juntas
// anteriores, segun la pestaña elegida), o el perfil del miembro elegido. Se
// desmonta al cerrar la carpeta, asi que al volver a abrirla siempre arranca
// en la junta actual.
function BoardContent({ members, past }: { members: BoardMember[]; past: boolean }) {
  // Miembro abierto y donde estaba la foto de su tarjeta al tocarla.
  const [selected, setSelected] = useState<{ member: BoardMember; from: DOMRect | null } | null>(null);
  // Miembro del que se volvio y donde estaba su foto en el perfil: la foto
  // regresa a su tarjeta y la tarjeta recupera el foco.
  const returnTo = useRef<{ name: string; from: DOMRect } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const member = selected?.member;
  const profile = member?.profile ?? null;
  const board = members.filter((m) => m.group === (past ? "past" : "board"));
  const advisors = past ? [] : members.filter((m) => m.group === "advisor");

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

  const select = (member: BoardMember) =>
    member.profile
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
          member={member}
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
            {past ? (
              <>
                Our Board{" "}
                <span className="font-script inline-block px-1 text-[1.25em] leading-[0.9]">Through</span> the Years
              </>
            ) : (
              <>
                The GATT DC{" "}
                <span className="font-script inline-block px-1 text-[1.25em] leading-[0.9]">
                  Board
                </span>
              </>
            )}
          </h2>
          {!past && (
            <p className="font-serif text-[16px] font-light text-texto lg:-mt-1 lg:text-[17px]">
              {new Date().getFullYear()}
            </p>
          )}
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-6 lg:mt-8 lg:grid-cols-4 lg:gap-x-[var(--gap)] lg:gap-y-8">
          {board.map((member, i) => (
            <MemberCard
              key={member.id}
              member={member}
              delay={80 + i * 60}
              onSelect={select(member)}
            />
          ))}
        </ul>

        {advisors.length > 0 && (
          <>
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
          {advisors.map((member, i) => (
            <MemberCard
              key={member.id}
              member={member}
              delay={380 + i * 60}
              advisor
              onSelect={select(member)}
            />
          ))}
        </ul>
          </>
        )}
      </div>
    </div>
  );
}

export default function BoardOverlay({
  members,
  open,
  onClose,
  origin,
  highlighted,
}: {
  members: BoardMember[];
  open: boolean;
  onClose: () => void;
  origin: BackFolderOrigin;
  highlighted: boolean;
}) {
  // Viendo las juntas anteriores (la pestaña "Our Board Through the Years").
  const [past, setPast] = useState(false);
  const hasPast = members.some((m) => m.group === "past");
  // Al cerrar la carpeta vuelve a la junta actual.
  const close = () => {
    setPast(false);
    onClose();
  };

  return (
    <BackFolderOverlay
      open={open}
      onClose={close}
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
      // Viendo las anteriores, la pestaña principal vuelve a la junta actual.
      tabAction={past ? { label: "Back to the current board", onClick: () => setPast(false), fill: PAST_BOARD_COLOR } : null}
      sideTabs={
        hasPast && (
          <>
            {/* En lg, como en el diseño, las juntas anteriores son otra hoja:
                asoma 0.625rem detras de la hoja oscura (empieza un poco mas abajo
                y llega hasta el fondo) y de ella sale su solapa. */}
            <span
              aria-hidden="true"
              className="absolute bottom-0 hidden w-[2.125rem] rounded-tr-[14px] lg:block"
              style={{
                left: `calc(100% - var(--sheet-gap) - 1.5rem)`,
                // Arranca a media altura de la pestaña principal.
                top: "calc(3% + var(--main-tab-length, 20rem) * 0.6)",
                backgroundColor: PAST_BOARD_COLOR,
              }}
            />
            {/* Justo debajo de la pestaña principal: en lg sale de esa hoja;
                en celular va al nivel de la principal. Solo abre las
                anteriores (volver es con la pestaña principal). */}
            <button
              type="button"
              onClick={() => setPast(true)}
              aria-pressed={past}
              aria-label="Our Board Through the Years"
              // En lg empieza a tres cuartos de la pestaña principal (queda
              // debajo de ella), como en el diseño. En celular van al mismo
              // nivel: arranca donde termina la principal, sin encimarse.
              className="absolute left-full top-[calc(3%+var(--main-tab-length,20rem))] h-10 lg:left-[calc(100%-var(--sheet-gap)+0.625rem)] lg:top-[calc(3%+var(--main-tab-length,20rem)*0.75)] lg:h-14"
            >
              <span className="block origin-top-left" style={{ transform: "rotate(90deg) translateY(-100%)" }}>
                <FolderTab fill={PAST_BOARD_COLOR} size="lg" className="max-lg:h-10">
                  <PastLabel className="text-[17px] text-white lg:text-[22px]" />
                </FolderTab>
              </span>
            </button>
          </>
        )
      }
    >
      {/* Se vuelve a montar al cambiar de vista (cierra el perfil abierto) y
          aparece con un fundido suave. */}
      <div key={past ? "past" : "current"} className="motion-safe:animate-[board-swap_350ms_ease-out]">
        <BoardContent members={members} past={past} />
      </div>
    </BackFolderOverlay>
  );
}
