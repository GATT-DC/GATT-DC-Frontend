"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FocusEvent, ReactNode, RefObject } from "react";
import Tape from "@/components/layout/Tape";
import FolderTab from "@/components/layout/FolderTab";
import Paperclip from "@/components/layout/Paperclip";
import PaperTexture, { type FolderTexture } from "@/components/layout/PaperTexture";
import AboutUsPhoto from "@/components/layout/AboutUsPhoto";
import { CAPITOL_ASPECT } from "@/components/layout/CapitolPhoto";
import DiscoverCard from "@/components/sections/DiscoverCard";
import AboutUsOverlay from "@/components/sections/AboutUsOverlay";
import type { BackFolderOrigin } from "@/components/layout/BackFolderOverlay";
import type { BoardMember } from "@/lib/api";
import { DISCOVER_OPEN_EVENT, folderFromHash, type DiscoverFolderId } from "@/lib/discover";
import BoardOverlay from "@/components/sections/BoardOverlay";
import CommunityOverlay, { COMMUNITY_PREVIEW } from "@/components/sections/CommunityOverlay";
import MissionOverlay from "@/components/sections/MissionOverlay";
import WhatWeDoOverlay from "@/components/sections/WhatWeDoOverlay";
import {
  SHEET_BACKGROUND,
  type FolderOrigin,
} from "@/components/sections/AboutUsOverlay";

type BackFolder = {
  id: string;
  lead: string;
  accent: string;
  trail?: string;
  color: string;
  shade: string;
  offset: string;
  texture: FolderTexture;
  // Inicio del contenido, que se muestra en la carpeta al resaltarla.
  preview?: string;
  // Lo que hay guardado en la carpeta (fotos, clips...): asoma por su borde
  // superior al resaltarla. className: posicion, ancho y giro.
  peek?: { className: string; content: ReactNode };
};

// About us cuando se resalta otra carpeta: cuerpo y pestaña oscuros como las
// de atras, y la hoja un poco mas clara.
const ABOUT_DIMMED = "var(--color-carpeta-atenuada)";
const ABOUT_SHEET_DIMMED = "var(--color-hoja-atenuada)";
// Aclarado de la hoja del frente de una carpeta resaltada (el mismo de la hoja
// de About us), para que se vea el borde mas oscuro del fondo.
const SHEET_TINT = "rgb(200 204 216 / 0.25)";

// Carpetas de atras: pestaña oscura con la etiqueta en su color de la paleta.
// El orden es de atras hacia adelante.
const BACK_FOLDERS: BackFolder[] = [
  {
    id: "community", lead: "Our", accent: "Community", color: "var(--color-rojo)", shade: "var(--color-carpeta-1)", offset: "12px", texture: "community",
    preview: COMMUNITY_PREVIEW,
    peek: {
      // Anclada por abajo: en pantallas angostas (min-w) las fotos quedan mas
      // bajas que el borde y se verian flotando; asi siempre se meten en la
      // carpeta como las demas.
      className: "!top-auto bottom-[calc(100%-80px)] left-[59%] w-[29%] min-w-[230px] max-w-[340px]",
      content: (
        <div className="relative">
          <div className="w-[56%] -rotate-2 bg-white p-[3%] shadow-lg">
            <Image src="/images/landing/community/community-award-straight.jpg" alt="" width={900} height={616} sizes="(min-width: 1024px) 16vw, 140px" className="h-auto w-full" />
          </div>
          <div className="absolute left-[50%] top-[-14%] w-[46%] rotate-[8deg] bg-white p-[3%] shadow-lg">
            <Image src="/images/landing/community/holiday-party-straight.jpg" alt="" width={900} height={1162} sizes="(min-width: 1024px) 13vw, 110px" className="aspect-[4/3] h-auto w-full object-cover" />
          </div>
          <Paperclip className="absolute -left-1 -top-4 h-16 w-6 -rotate-6" />
        </div>
      ),
    },
  },
  {
    id: "board", lead: "The GATT DC", accent: "Board", color: "var(--color-naranja)", shade: "var(--color-carpeta-2)", offset: "10%", texture: "board",
    peek: {
      className: "left-[44%] w-[7%] min-w-[60px]",
      content: (
        <Image src="/images/landing/discover-gatt/binder-clip.png" alt="" width={360} height={328} sizes="(min-width: 1024px) 7vw, 60px" className="h-auto w-full translate-y-[44px] drop-shadow-[0_4px_5px_rgba(0,0,0,0.45)]" />
      ),
    },
  },
  {
    id: "mission", lead: "Our", accent: "Mission", color: "var(--color-verde)", shade: "var(--color-carpeta-3)", offset: "12px", texture: "about-us",
    preview: "To bring together LGBTQ+ professionals and allies in international trade, fostering a community built on meaningful connections, professional development, and the exchange of knowledge.",
    peek: {
      className: "left-[59%] w-[15%] min-w-[150px] rotate-[3deg]",
      content: (
        <div className="relative bg-white p-[4%] shadow-lg">
          <Image src="/images/landing/discover-gatt/our-mission-meeting.jpg" alt="" width={1600} height={1067} sizes="(min-width: 1024px) 15vw, 150px" className="h-auto w-full" />
          <Tape className="absolute -right-3 top-[28%] h-[44%] w-6 rotate-[4deg]" />
        </div>
      ),
    },
  },
  {
    id: "what-we-do", lead: "What We", accent: "Do", color: "var(--color-amarillo)", shade: "var(--color-carpeta-4)", offset: "14%", texture: "what-we-do",
    preview: "We bring together LGBTQ+ professionals and allies in international trade through conversations, professional connections, and opportunities to learn and grow. Our programs create space to exchange ideas, advance careers, and build lasting relationships across Washington’s trade community.",
    peek: {
      className: "left-[36%] w-[10%] min-w-[95px] -rotate-[8deg]",
      content: (
        <div className="relative">
          <Image src="/images/landing/discover-gatt/what-we-do-card.png" alt="" width={1152} height={3020} sizes="(min-width: 1024px) 10vw, 95px" className="h-auto w-full" />
          <Image src="/images/landing/discover-gatt/clipboard-clip.png" alt="" width={132} height={86} className="absolute -right-[30%] top-[10%] h-auto w-[52%] rotate-90 drop-shadow-[0_3px_3px_rgba(0,0,0,0.3)] translate-y-[50%]" />
        </div>
      ),
    },
  },
];

function TabLabel({
  lead,
  accent,
  trail,
  color,
}: {
  lead: string;
  accent: string;
  trail?: string;
  color: string;
}) {
  return (
    <span
      className="font-heading text-[18px] transition-colors duration-300 lg:text-[22px]"
      style={{ color }}
    >
      {lead}{" "}
      <span className="font-script inline-block px-0.5 text-[1.3em] leading-none">
        {accent}
      </span>
      {trail && <> {trail}</>}
    </span>
  );
}

// Titulo bajo cada tarjeta de celular: texto del tema y la palabra en
// cursiva en el color de la carpeta.
function CardTitle({
  lead,
  accent,
  trail,
  color,
}: {
  lead: string;
  accent: string;
  trail?: string;
  color: string;
}) {
  return (
    <>
      {lead}{" "}
      <span className="font-script inline-block px-1 text-[1.3em] leading-none" style={{ color }}>
        {accent}
      </span>
      {trail && <> {trail}</>}
    </>
  );
}

// Hoja de papel dentro de la carpeta, entre su fondo (con la pestaña) y su
// hoja del frente. Solo asoma en la carpeta resaltada.
function FolderPaper({ left, right, visible }: { left: string; right: string; visible: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-2 h-10 rounded-t-[6px] bg-[var(--color-hoja-carpeta)] shadow-[0_-1px_4px_rgba(0,0,0,0.18)] transition-[opacity,translate] duration-300 ease-out ${
        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
      style={{ left, right }}
    />
  );
}

// board: integrantes de The GATT DC Board (los carga la pagina de inicio).
export default function DiscoverGatt({ board = [] }: { board?: BoardMember[] }) {
  const [openFolder, setOpenFolder] = useState<
    "about" | "what-we-do" | "board" | "mission" | "community" | null
  >(null);
  const open = openFolder === "about";
  // Tarjeta del Board en celular: las fotos de los primeros de la junta
  // actual (las de /public; las subidas a S3 no pasan por next/image).
  const boardPreview = useMemo(
    () =>
      board
        .filter((m) => m.group === "board" && m.photoUrl?.startsWith("/"))
        .slice(0, 3)
        .map((m) => ({ src: m.photoUrl!, alt: "" })),
    [board],
  );
  const whatWeDoOpen = openFolder === "what-we-do";
  const openerRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const whatWeDoTabRef = useRef<HTMLButtonElement>(null);
  const whatWeDoBodyRef = useRef<HTMLDivElement>(null);
  const boardTabRef = useRef<HTMLButtonElement>(null);
  const boardBodyRef = useRef<HTMLDivElement>(null);
  const missionTabRef = useRef<HTMLButtonElement>(null);
  const missionBodyRef = useRef<HTMLDivElement>(null);
  const communityTabRef = useRef<HTMLButtonElement>(null);
  const communityBodyRef = useRef<HTMLDivElement>(null);
  // Tarjetas de celular: la vista abierta se anima desde ellas en vez del stack.
  const [fromCards, setFromCards] = useState(false);
  const cardAboutTabRef = useRef<HTMLButtonElement>(null);
  const cardAboutBodyRef = useRef<HTMLDivElement>(null);
  const cardAboutSheetRef = useRef<HTMLDivElement>(null);
  const cardAboutPhotoRef = useRef<HTMLDivElement>(null);
  const cardWhatWeDoTabRef = useRef<HTMLButtonElement>(null);
  const cardWhatWeDoBodyRef = useRef<HTMLDivElement>(null);
  const cardMissionTabRef = useRef<HTMLButtonElement>(null);
  const cardMissionBodyRef = useRef<HTMLDivElement>(null);
  const cardBoardTabRef = useRef<HTMLButtonElement>(null);
  const cardBoardBodyRef = useRef<HTMLDivElement>(null);
  const cardCommunityTabRef = useRef<HTMLButtonElement>(null);
  const cardCommunityBodyRef = useRef<HTMLDivElement>(null);
  const bodyRefs: Record<string, RefObject<HTMLDivElement | null>> = {
    "what-we-do": whatWeDoBodyRef,
    board: boardBodyRef,
    mission: missionBodyRef,
    community: communityBodyRef,
  };
  const tabRefs = {
    "what-we-do": whatWeDoTabRef,
    board: boardTabRef,
    mission: missionTabRef,
    community: communityTabRef,
  };
  // Carpeta bajo el mouse o con foco de teclado: se pinta de su color y About
  // us pasa a oscuro. Mouse y foco se llevan por separado para que perder el
  // foco (p. ej. al hacer clic en otra carpeta) no borre el resaltado del
  // mouse. Mientras hay una carpeta abierta no cambian, para que la animacion
  // de cierre termine sobre el mismo estado. Sin mouse ni foco queda resaltada
  // la ultima carpeta elegida (al principio, About us).
  const [mouseOver, setMouseOver] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const hovered = mouseOver ?? focused ?? selected;
  const highlight = (id: string | null) => {
    if (openFolder) return;
    setMouseOver(id);
    if (id) setSelected(id);
  };
  // Con foco solo se resalta si viene del teclado (al cerrar una carpeta el
  // foco vuelve a su pestaña y no debe dejarla resaltada).
  const focusHighlight = (e: FocusEvent<HTMLElement>, id: string) => {
    if (!openFolder && e.currentTarget.matches(":focus-visible")) {
      setFocused(id);
      setSelected(id);
    }
  };
  const focusClear = () => {
    if (!openFolder) setFocused(null);
  };
  const aboutDimmed = hovered !== null && hovered !== "about";
  // La foto de About us se guarda en su carpeta cuando otra carpeta esta
  // resaltada o abierta.
  const photoTucked = aboutDimmed || whatWeDoOpen;
  // Al resaltar una carpeta con texto, las de adelante bajan su borde superior
  // (--reveal) para dejar ver el inicio de su contenido.
  const revealIndex = BACK_FOLDERS.findIndex(
    (folder) => folder.id === hovered && folder.preview,
  );
  const shifted = (index: number) => revealIndex !== -1 && index > revealIndex;
  // Con una carpeta abierta, el menu del encabezado queda bloqueado (se
  // abriria detras de la carpeta). El Navbar lo lee de este atributo.
  useEffect(() => {
    if (!openFolder) return;
    const root = document.documentElement;
    root.dataset.folderOpen = "";
    return () => {
      delete root.dataset.folderOpen;
    };
  }, [openFolder]);

  const close = useCallback(() => {
    setOpenFolder(null);
    setFromCards(false);
    setMouseOver(null);
    setFocused(null);
  }, []);
  const origin = useMemo<FolderOrigin>(
    () => ({ body: bodyRef, sheet: sheetRef, tab: openerRef, photo: photoRef }),
    [],
  );
  const whatWeDoOrigin = useMemo<BackFolderOrigin>(
    () => ({
      body: whatWeDoBodyRef,
      tab: whatWeDoTabRef,
      coveredBy: bodyRef,
      coveredByTab: openerRef,
    }),
    [],
  );
  const boardOrigin = useMemo<BackFolderOrigin>(
    () => ({
      body: boardBodyRef,
      tab: boardTabRef,
      coveredBy: missionBodyRef,
      coveredByTab: missionTabRef,
    }),
    [],
  );
  const missionOrigin = useMemo<BackFolderOrigin>(
    () => ({
      body: missionBodyRef,
      tab: missionTabRef,
      coveredBy: whatWeDoBodyRef,
      coveredByTab: whatWeDoTabRef,
    }),
    [],
  );

  const communityOrigin = useMemo<BackFolderOrigin>(
    () => ({
      body: communityBodyRef,
      tab: communityTabRef,
      coveredBy: boardBodyRef,
      coveredByTab: boardTabRef,
    }),
    [],
  );

  const cardAboutOrigin = useMemo<FolderOrigin>(
    () => ({
      body: cardAboutBodyRef,
      sheet: cardAboutSheetRef,
      tab: cardAboutTabRef,
      photo: cardAboutPhotoRef,
      card: true,
    }),
    [],
  );
  const cardWhatWeDoOrigin = useMemo<BackFolderOrigin>(
    () => ({ body: cardWhatWeDoBodyRef, tab: cardWhatWeDoTabRef, card: true }),
    [],
  );
  const cardMissionOrigin = useMemo<BackFolderOrigin>(
    () => ({ body: cardMissionBodyRef, tab: cardMissionTabRef, card: true }),
    [],
  );
  const cardBoardOrigin = useMemo<BackFolderOrigin>(
    () => ({ body: cardBoardBodyRef, tab: cardBoardTabRef, card: true }),
    [],
  );
  const cardCommunityOrigin = useMemo<BackFolderOrigin>(
    () => ({ body: cardCommunityBodyRef, tab: cardCommunityTabRef, card: true }),
    [],
  );
  const openFromCard = (id: "about" | "what-we-do" | "mission" | "board" | "community") => {
    setFromCards(true);
    setOpenFolder(id);
  };

  // Desde el menu lateral (o un enlace /#discover-<carpeta>): baja hasta la
  // seccion y abre esa carpeta. En celular baja hasta su tarjeta y la abre
  // desde ahi, como al tocarla.
  useEffect(() => {
    const cards: Record<DiscoverFolderId, RefObject<HTMLDivElement | null>> = {
      about: cardAboutBodyRef,
      "what-we-do": cardWhatWeDoBodyRef,
      mission: cardMissionBodyRef,
      board: cardBoardBodyRef,
      community: cardCommunityBodyRef,
    };
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
    const openFromMenu = (id: DiscoverFolderId) => {
      timers.splice(0).forEach((t) => window.clearTimeout(t));
      const mobile = !window.matchMedia("(min-width: 768px)").matches;
      // Un instante para que el menu termine de cerrarse.
      later(() => {
        // Salto directo, sin desplazamiento suave: en el camino esta el
        // carrusel de Our History, que acomoda la pagina por su cuenta y
        // dejaba la carpeta abriendose desde otra posicion.
        const target = mobile ? cards[id].current : document.getElementById("discover-gatt");
        target?.scrollIntoView({ behavior: "instant", block: mobile ? "center" : "start" });
        if (mobile) {
          // Como al tocar la tarjeta.
          later(() => {
            setFromCards(true);
            setOpenFolder(id);
          }, 150);
          return;
        }
        // Como con el mouse: primero se resalta (toma su color y asoma lo
        // que guarda) y luego se abre.
        setSelected(id);
        later(() => setOpenFolder(id), 550);
      }, 120);
    };
    const onMenu = (e: Event) => openFromMenu((e as CustomEvent<DiscoverFolderId>).detail);
    // El enlace /#discover-<carpeta>, al cargar o si cambia sin recargar.
    const onHash = () => {
      const fromHash = folderFromHash(window.location.hash);
      if (fromHash) openFromMenu(fromHash);
    };
    window.addEventListener(DISCOVER_OPEN_EVENT, onMenu);
    window.addEventListener("hashchange", onHash);
    onHash();
    return () => {
      window.removeEventListener(DISCOVER_OPEN_EVENT, onMenu);
      window.removeEventListener("hashchange", onHash);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return (
    <section
      id="discover-gatt"
      className="relative bg-fondo py-24 lg:py-32"
      // Las imagenes que asoman de las carpetas no deben generar scroll
      // horizontal en pantallas angostas.
      style={{ overflowX: "clip" }}
    >
      <div className="flex flex-col gap-10 lg:flex-row lg:items-end">
        <h2 className="font-heading px-6 text-[36px] font-normal leading-none text-texto min-[400px]:text-[42px] sm:text-[48px] lg:flex lg:shrink-0 lg:justify-center lg:pl-10 lg:pr-2 lg:text-[72px]">
          {/* En celular va en una sola linea. */}
          <span className="whitespace-nowrap lg:rotate-180 lg:whitespace-normal lg:[writing-mode:vertical-rl]">
            {/* En vertical el interlineado se vuelve ancho: en lg se ajusta
                para que no separe el titulo de las carpetas. */}
            <span className="font-script inline-block px-1 text-[1.3em] leading-normal lg:leading-none">
              Discover
            </span>{" "}
            <span className="whitespace-nowrap">GATT DC</span>
          </span>
        </h2>

        {/* Stack de carpetas: cada una se superpone a la anterior y deja ver
            su pestaña. --step es la separacion entre carpetas y --front el
            alto del cuerpo de la carpeta del frente. */}
        <div
          className="relative hidden w-full md:block lg:w-auto lg:flex-1 [--front:360px] [--reveal:130px] [--step:64px] lg:[--front:290px] lg:[--reveal:140px] lg:[--step:88px]"
          style={{ height: "calc(var(--step) * 4 + 2.5rem + var(--front))" }}
        >
          {BACK_FOLDERS.map((folder, i) => {
            const openable =
              folder.id === "what-we-do" ||
              folder.id === "board" ||
              folder.id === "mission" ||
              folder.id === "community"
                ? folder.id
                : null;
            const isOpen = openable !== null && openFolder === openable;
            const lit = hovered === folder.id;
            const tab = (
              <FolderTab fill={lit ? folder.color : folder.shade}>
                <TabLabel {...folder} color={lit ? "#ffffff" : folder.color} />
              </FolderTab>
            );
            const hoverProps = {
              onMouseEnter: () => highlight(folder.id),
              onMouseLeave: () => highlight(null),
            };
            return (
              <div
                key={folder.id}
                aria-hidden={openable ? undefined : true}
                {...hoverProps}
                className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col transition-[top] duration-500 ease-out"
                style={{
                  top: shifted(i)
                    ? `calc(var(--step) * ${i} + var(--reveal))`
                    : `calc(var(--step) * ${i})`,
                  zIndex: i,
                  // Mientras esta abierta, la vista abierta toma su lugar.
                  visibility: isOpen ? "hidden" : undefined,
                  // La imagen guardada puede asomar por arriba, no por abajo.
                  clipPath: "inset(-400px -80px 0 -80px)",
                }}
              >
                <div className="relative z-[1]" style={{ paddingLeft: folder.offset }}>
                  {openable ? (
                    <button
                      ref={tabRefs[openable]}
                      type="button"
                      onClick={() => setOpenFolder(openable)}
                      onFocus={(e) => focusHighlight(e, folder.id)}
                      onBlur={focusClear}
                      aria-haspopup="dialog"
                      aria-expanded={isOpen}
                      className="pointer-events-auto block"
                    >
                      {tab}
                    </button>
                  ) : (
                    <div className="pointer-events-auto w-fit">
                      {tab}
                    </div>
                  )}
                </div>
                <div
                  ref={bodyRefs[folder.id]}
                  onClick={openable ? () => setOpenFolder(openable) : undefined}
                  className={`pointer-events-auto relative flex-1 rounded-tl-lg transition-colors duration-300 ${
                    openable ? "cursor-pointer" : ""
                  }`}
                  style={{ backgroundColor: lit ? folder.color : folder.shade }}
                >
                  {/* Hoja de papel metida en la carpeta: asoma por arriba, detras de la
                      pestaña y de la hoja del frente. */}
                  <FolderPaper left={i % 2 ? "4%" : "2%"} right={i % 2 ? "2%" : "5%"} visible={lit} />
                  {/* Imagen guardada en la carpeta: entre el fondo y la hoja del
                      frente; al resaltarla sube y asoma por el borde superior. */}
                  {folder.peek && (
                    <div
                      aria-hidden="true"
                      className={`absolute -top-24 transition-[translate,opacity] ${folder.peek.className} ${
                        isOpen
                          ? "translate-y-[240px] opacity-0 ease-in [transition-duration:400ms,150ms]"
                          : lit
                            ? "translate-y-0 duration-500 ease-out"
                            : "translate-y-[240px] duration-400 ease-in"
                      }`}
                      // Mientras la carpeta esta abierta (oculta en el stack) la
                      // imagen sigue visible para guardarse con transicion, y se
                      // desvanece rapido: sin la hoja del frente se veria al bajar.
                      style={{ visibility: "visible" }}
                    >
                      {folder.peek.content}
                    </div>
                  )}
                  {/* Hoja del frente: al resaltarla se aclara y deja ver el borde
                      mas oscuro del fondo de la carpeta, como en About us. */}
                  <div
                    className="absolute inset-x-0 bottom-0 top-[26px] overflow-hidden transition-colors duration-300"
                    style={{ backgroundColor: lit ? folder.color : folder.shade }}
                  >
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 transition-opacity duration-300 ${lit ? "opacity-100" : "opacity-0"}`}
                      style={{ backgroundColor: SHEET_TINT }}
                    />
                    {/* En gris la textura apenas se nota; completa al resaltarla. */}
                    <PaperTexture
                      texture={folder.texture}
                      className={`transition-opacity duration-300 ${lit ? "" : "opacity-40"}`}
                    />
                    {/* Alineado como el texto de About us. */}
                    {folder.preview && (
                      <div className="relative px-6 pt-5 sm:px-10 lg:pl-[24%] lg:pr-10 lg:pt-12">
                        <p
                          aria-hidden="true"
                          className={`max-w-[560px] font-serif text-[16px] font-light leading-[1.3] text-white transition-opacity lg:text-[18px] ${
                            lit ? "opacity-100 delay-200 duration-400" : "opacity-0 duration-200"
                          }`}
                        >
                          {folder.preview}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Carpeta del frente: About us. Mientras esta abierta se oculta: la
              vista abierta toma su lugar con copias en la misma posicion. */}
          <div
            onMouseEnter={() => highlight("about")}
            onMouseLeave={() => highlight(null)}
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col transition-[top] duration-500 ease-out"
            style={{
              top: shifted(4)
                ? "calc(var(--step) * 4 + var(--reveal))"
                : "calc(var(--step) * 4)",
              opacity: open ? 0 : undefined,
            }}
          >
            <div className="relative z-[1] pl-[1%]">
              <button
                ref={openerRef}
                type="button"
                onClick={() => setOpenFolder("about")}
                onFocus={(e) => focusHighlight(e, "about")}
                onBlur={focusClear}
                aria-haspopup="dialog"
                aria-expanded={open}
                className="pointer-events-auto block"
              >
                <FolderTab fill={aboutDimmed ? ABOUT_DIMMED : "var(--color-azul)"}>
                  <TabLabel
                    lead="About"
                    accent="Us"
                    color={aboutDimmed ? "var(--color-azul)" : "#ffffff"}
                  />
                </FolderTab>
              </button>
            </div>

            <div
              ref={bodyRef}
              onClick={() => setOpenFolder("about")}
              className="pointer-events-auto relative flex-1 cursor-pointer rounded-b-md rounded-tr-md transition-colors duration-300"
              style={{
                backgroundColor: aboutDimmed ? ABOUT_DIMMED : "var(--color-azul)",
                // La foto puede asomar por arriba, pero no salirse por abajo al
                // guardarse.
                clipPath: "inset(-400px -80px 0 -80px)",
              }}
            >
              {/* Hoja de papel metida en la carpeta: asoma por arriba, detras de la
                  pestaña y de la hoja del frente. */}
              <FolderPaper left="3%" right="3%" visible={!aboutDimmed} />
              {/* Foto metida en la carpeta: queda detras de la hoja. */}
              <div
                ref={photoRef}
                className={`absolute left-[58%] top-[-96px] w-[16%] min-w-[130px] bg-white p-[0.7%] shadow-lg transition-[opacity,translate] sm:left-[66%] sm:min-w-[150px] lg:left-[71%] ${
                  photoTucked
                    ? "translate-y-[150px] opacity-0 duration-400 ease-in"
                    : "opacity-100 duration-600 ease-out"
                }`}
              >
                <AboutUsPhoto
                  sizes="(min-width: 1024px) 17vw, (min-width: 640px) 140px, 115px"
                  className={`${CAPITOL_ASPECT} w-full`}
                />
              </div>

              <div
                ref={sheetRef}
                className="absolute inset-x-0 bottom-0 top-[26px] z-10 overflow-hidden rounded-b-md"
                style={{ background: SHEET_BACKGROUND }}
              >
                <PaperTexture texture="about-us" />
                {/* Hoja oscura cuando se resalta otra carpeta. */}
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-300 ${
                    aboutDimmed ? "opacity-100" : "opacity-0"
                  }`}
                  style={{ backgroundColor: ABOUT_SHEET_DIMMED }}
                />
                {/* El texto se oculta mientras otra carpeta esta resaltada. */}
                <div
                  className={`relative flex h-full flex-col justify-center px-6 pb-10 transition-opacity duration-300 sm:px-10 lg:pl-[24%] lg:pr-10 ${
                    aboutDimmed ? "opacity-0" : ""
                  }`}
                >
                  <p className="max-w-[560px] font-serif text-[17px] font-light leading-[1.3] text-white lg:text-[19px]">
                    GATT DC is a non-profit, non-partisan organization designed
                    to facilitate education, networking, and professional
                    development among lesbian, gay, bisexual, transgender, and
                    queer (LGBTQ+) professionals and allies in international
                    trade.
                  </p>
                </div>
              </div>

              {/* La foto y el clip sobresalen de la carpeta: al abrir What We do la
                  foto se guarda dentro (baja detras de la hoja) para no quedar
                  encima, y al cerrarla vuelve a salir y el clip se engancha. */}
              <Paperclip
                className={`absolute left-[calc(58%-12px)] top-[-34px] z-20 h-24 w-8 -rotate-6 transition-[opacity,translate] sm:left-[calc(66%-12px)] lg:left-[calc(71%-12px)] ${
                  photoTucked
                    ? "translate-y-6 opacity-0 duration-200 ease-in"
                    : "opacity-100 delay-350 duration-300 ease-out"
                }`}
              />
            </div>
          </div>
        </div>

        {/* En celular el stack no cabe: cada carpeta es una tarjeta. */}
        <div className="flex flex-col gap-12 px-6 md:hidden">
          <DiscoverCard
            color="var(--color-azul)"
            label={<TabLabel lead="About" accent="Us" color="#ffffff" />}
            title={<CardTitle lead="About" accent="Us" color="var(--color-azul)" />}
            tagline="Since 1986 in Washington, D.C."
            leadPhoto={
              <div
                ref={cardAboutPhotoRef}
                className="absolute left-[6%] top-5 w-[34%] -rotate-12 shadow-md"
              >
                <AboutUsPhoto
                  sizes="130px"
                  className={`${CAPITOL_ASPECT} w-full rounded-lg`}
                />
              </div>
            }
            // Las mismas fotos de adentro de cada carpeta.
            photos={[{ src: "capitolio.png", alt: "" }]}
            onOpen={() => openFromCard("about")}
            isOpen={fromCards && open}
            tabRef={cardAboutTabRef}
            bodyRef={cardAboutBodyRef}
            sheetRef={cardAboutSheetRef}
          />
          <DiscoverCard
            color="var(--color-amarillo)"
            label={<TabLabel lead="What We" accent="Do" color="#ffffff" />}
            title={<CardTitle lead="What We" accent="Do" color="var(--color-amarillo)" />}
            tagline="Dialogue, connections and career growth"
            photos={[{ src: "what-we-do-card.png", alt: "" }]}
            onOpen={() => openFromCard("what-we-do")}
            isOpen={fromCards && whatWeDoOpen}
            tabRef={cardWhatWeDoTabRef}
            bodyRef={cardWhatWeDoBodyRef}
          />
          <DiscoverCard
            color="var(--color-verde)"
            label={<TabLabel lead="Our" accent="Mission" color="#ffffff" />}
            title={<CardTitle lead="Our" accent="Mission" color="var(--color-verde)" />}
            tagline="Why we bring people together"
            photos={[{ src: "our-mission-meeting.jpg", alt: "" }]}
            onOpen={() => openFromCard("mission")}
            isOpen={fromCards && openFolder === "mission"}
            tabRef={cardMissionTabRef}
            bodyRef={cardMissionBodyRef}
          />
          <DiscoverCard
            color="var(--color-naranja)"
            label={<TabLabel lead="The GATT DC" accent="Board" color="#ffffff" />}
            title={<CardTitle lead="The GATT DC" accent="Board" color="var(--color-naranja)" />}
            tagline="Meet the 2026 board"
            photos={boardPreview}
            onOpen={() => openFromCard("board")}
            isOpen={fromCards && openFolder === "board"}
            tabRef={cardBoardTabRef}
            bodyRef={cardBoardBodyRef}
          />
          <DiscoverCard
            color="var(--color-rojo)"
            label={<TabLabel lead="Our" accent="Community" color="#ffffff" />}
            title={<CardTitle lead="Our" accent="Community" color="var(--color-rojo)" />}
            tagline="Four decades of connection"
            photos={[
              { src: "/images/landing/community/community-award.png", alt: "" },
              { src: "/images/landing/community/holiday-party.png", alt: "" },
              { src: "/images/landing/community/panel-discussion.png", alt: "" },
            ]}
            onOpen={() => openFromCard("community")}
            isOpen={fromCards && openFolder === "community"}
            tabRef={cardCommunityTabRef}
            bodyRef={cardCommunityBodyRef}
          />
        </div>
      </div>

      <AboutUsOverlay
        open={open}
        onClose={close}
        origin={fromCards ? cardAboutOrigin : origin}
      />
      <WhatWeDoOverlay
        open={whatWeDoOpen}
        onClose={close}
        origin={fromCards ? cardWhatWeDoOrigin : whatWeDoOrigin}
        highlighted={fromCards || hovered === "what-we-do"}
        aboutDimmed={aboutDimmed}
      />
      <BoardOverlay
        members={board}
        open={openFolder === "board"}
        onClose={close}
        origin={fromCards ? cardBoardOrigin : boardOrigin}
        highlighted={fromCards || hovered === "board"}
      />
      <MissionOverlay
        open={openFolder === "mission"}
        onClose={close}
        origin={fromCards ? cardMissionOrigin : missionOrigin}
        highlighted={fromCards || hovered === "mission"}
      />
      <CommunityOverlay
        open={openFolder === "community"}
        onClose={close}
        origin={fromCards ? cardCommunityOrigin : communityOrigin}
        highlighted={fromCards || hovered === "community"}
      />
    </section>
  );
}
