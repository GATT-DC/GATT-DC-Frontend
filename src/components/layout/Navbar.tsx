"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import SideMenu from "@/components/layout/SideMenu";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { authClient } from "@/lib/auth-client";

const PRIMARY_BUTTON =
  "flex items-center gap-2 whitespace-nowrap rounded-full bg-primario px-3 py-2 font-ui text-[16px] text-white transition-colors hover:bg-primario-hover sm:px-5 sm:py-2.5 sm:text-[16px]";

function PersonIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="hidden h-4 w-4 sm:block"
      aria-hidden="true"
    >
      <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.42 0-8 2.24-8 5v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2c0-2.76-3.58-5-8-5Z" />
    </svg>
  );
}

// onMedia: el navbar va sobre una imagen o video oscuro (Hero), asi que sus
// iconos son siempre blancos; si no, siguen el color de texto del tema.
export default function Navbar({ onMedia }: { onMedia?: boolean }) {
  const [overMedia, setOverMedia] = useState(onMedia ?? true);
  const iconColor = (onMedia ?? overMedia) ? "text-white" : "text-texto";
  // Solo en la landing (sin onMedia) y ya fuera del Hero.
  const darkLogo = onMedia === undefined && !overMedia;
  const { data: session } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // En la landing el color se deriva de si el Hero (video oscuro) sigue en
  // viewport. En overlays se pasa onMedia a mano y no se observa nada.
  useEffect(() => {
    if (onMedia !== undefined) return;
    const sections = ["hero", "description"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setOverMedia(visible.size > 0);
      },
      { threshold: 0.35 },
    );
    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, [onMedia]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 px-4 py-3 sm:px-10 sm:py-4">
      <Link href="/" className="pointer-events-auto flex h-9 shrink-0 items-center sm:h-16">
        <Image
          src="/images/landing/hero/Logo-gatt.png"
          alt="GATT DC"
          width={213}
          height={64}
          priority
          className={`h-9 w-auto sm:h-16 ${darkLogo ? "dark:hidden" : ""}`}
        />
        {/* En la landing, al bajar del Hero en modo oscuro: el logo blanco
            sin fondo, que se ve mejor sobre el fondo negro. */}
        {darkLogo && (
          <Image
            src="/images/landing/hero/Logo-gatt-dark.png"
            alt="GATT DC"
            width={3840}
            height={887}
            className="hidden h-[25px] w-auto sm:h-[40px] dark:block"
          />
        )}
      </Link>

      <div className="pointer-events-auto flex items-center gap-0.5 sm:gap-4">
        {/* Con sesion iniciada se cambia el par de botones por el nombre de
            la persona, que lleva a su perfil. */}
        {session ? (
          <Link href="/profile" className={`${PRIMARY_BUTTON} max-w-[160px] sm:max-w-[280px]`} title="My profile">
            <PersonIcon />
            <span className="truncate">{session.user.name?.trim() || "My Account"}</span>
          </Link>
        ) : (
          <>
            <Link
              href="/login"
              className={`whitespace-nowrap rounded-full border border-current px-2.5 py-[7px] font-ui text-[16px] transition-colors hover:bg-current/10 sm:px-5 sm:py-[9px] sm:text-[16px] ${iconColor}`}
            >
              Sign In
            </Link>
            <Link href="/register" className={PRIMARY_BUTTON}>
              <PersonIcon />
              <span className="sm:hidden">Join</span>
              <span className="hidden sm:inline">Become a Member</span>
            </Link>
          </>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menú"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          // Bloqueado mientras haya una carpeta de Discover GATT DC abierta.
          className={`flex h-10 w-10 items-center justify-center [html[data-folder-open]_&]:invisible ${iconColor}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <ThemeToggle className={iconColor} />
      </div>

      {/* Fijo a la pantalla: no ocupa lugar en la barra. */}
      <SideMenu open={menuOpen} onClose={closeMenu} signedIn={Boolean(session)} />
    </header>
  );
}
