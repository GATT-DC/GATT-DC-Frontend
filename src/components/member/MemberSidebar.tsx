import Link from "next/link";

export type Section = {
  script: string;
  word: string;
  // Color del modulo (botones, toggles, focos; ver ModuleColor). Cambia con
  // el tema.
  color: string;
  // Colores fijos de la carpeta: pestaña de atras y degradado del frente.
  folder: { back: string; top: string; bottom: string };
  href: string;
  // Parte el nombre en dos lineas (palabra en cursiva arriba).
  stacked?: boolean;
};

// Carpetas del area de miembros, en este orden.
export const SECTIONS: Section[] = [
  {
    script: "My",
    word: "profile",
    color: "var(--color-naranja)",
    folder: { back: "#E54A0D", top: "#F26B33", bottom: "#CA3E07" },
    href: "/profile",
  },
  {
    script: "Coming",
    word: "events",
    color: "var(--color-morado)",
    folder: { back: "#7E5BA0", top: "#C68CF8", bottom: "#7D5BA2" },
    href: "/events",
  },
  {
    script: "Our",
    word: "blog",
    color: "var(--color-amarillo)",
    folder: { back: "#EBB800", top: "#E2A800", bottom: "#FFC800" },
    href: "/blog",
  },
];

// Solo para admins: el panel para gestionar usuarios.
export const ADMIN_SECTION: Section = {
  script: "Manage",
  word: "members",
  color: "var(--color-azul)",
  folder: { back: "#0B3EA8", top: "#2272F4", bottom: "#0B3DA6" },
  href: "/admin/users",
  stacked: true,
};

// Carpeta de color con su pestaña. La de la seccion actual se ve abierta:
// asoma una hoja blanca y el frente se inclina hacia adelante.
function Folder({ section, active }: { section: Section; active: boolean }) {
  const { back, top, bottom } = section.folder;
  return (
    <span className="relative block h-[78px] w-[100px] shrink-0 lg:h-[92px] lg:w-[116px]">
      {/* Pestaña y fondo de la carpeta */}
      <span className="absolute left-0 top-0 h-4 w-[40%] rounded-t-lg" style={{ backgroundColor: back }} />
      <span className="absolute inset-x-0 bottom-0 top-[9px] rounded-lg" style={{ backgroundColor: back }} />
      {active && <span className="absolute inset-x-[7%] top-[16px] h-6 rounded-t-md bg-white" />}
      {/* Frente */}
      <span
        className="absolute bottom-0 flex items-center justify-center rounded-lg px-1 text-center text-white shadow-[0_3px_8px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.25)]"
        style={{
          background: `linear-gradient(180deg, ${top}, ${bottom})`,
          top: active ? "26px" : "18px",
          left: active ? "-5%" : "0",
          right: active ? "-5%" : "0",
          transform: active ? "perspective(220px) rotateX(-14deg)" : undefined,
          transformOrigin: "bottom",
        }}
      >
        <span className="font-heading leading-none text-[13px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.15)] lg:text-[15px]">
          <span className="font-script text-[1.3em]">{section.script}</span>
          {section.stacked ? <br /> : " "}
          {section.word}
        </span>
      </span>
    </span>
  );
}

export default function MemberSidebar({ current, isAdmin = false }: { current: string; isAdmin?: boolean }) {
  const sections = isAdmin ? [...SECTIONS, ADMIN_SECTION] : SECTIONS;
  return (
    <nav aria-label="Member sections">
      <ul className="flex gap-4 overflow-x-auto px-2 pb-2 pt-1 [scrollbar-width:none] lg:flex-col lg:gap-7 lg:overflow-visible lg:px-0 lg:pb-0">
        {sections.map((section) => {
          const active = section.href === current;
          return (
            <li key={section.href}>
              <Link
                href={section.href}
                aria-current={active ? "page" : undefined}
                className="block rounded-md transition-transform hover:-translate-y-0.5"
              >
                <Folder section={section} active={active} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
