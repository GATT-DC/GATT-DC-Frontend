import Image from "next/image";
import Link from "next/link";
import { SOCIAL_LINKS } from "@/lib/site";

const ILLUSTRATION_ALT =
  "Illustration of Washington, D.C. landmarks reflected on the water: the Lincoln Memorial, the Washington Monument, the U.S. Capitol and the Jefferson Memorial";

// Logos de las redes (public/images/social): negros en modo claro y blancos
// en modo oscuro. Los enlaces vienen de lib/site.ts.
const SOCIALS = [
  { name: "Instagram", icon: "instagram" },
  { name: "Facebook", icon: "facebook" },
  { name: "LinkedIn", icon: "linkedin" },
];

export default function Footer() {
  return (
    <footer className="relative bg-fondo">
      {/* Cada ilustracion tiene el mismo fondo que la pagina en su tema
          (#141414 en oscuro, blanco en claro). */}
      <Image
        src="/images/fotter/washington-negro-refinado.png"
        alt={ILLUSTRATION_ALT}
        width={3840}
        height={1645}
        sizes="100vw"
        className="hidden h-auto w-full dark:block"
      />
      <Image
        src="/images/fotter/washington_white.png"
        alt={ILLUSTRATION_ALT}
        width={1916}
        height={821}
        sizes="100vw"
        className="h-auto w-full dark:hidden"
      />

      <div className="grid grid-cols-1 items-center gap-6 px-6 pb-8 pt-10 text-center sm:grid-cols-3 sm:px-8 sm:text-left lg:pt-14">
        <p className="order-3 font-ui text-[16px] text-texto sm:order-none">
          © GATT DC 2026 |{" "}
          <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-texto/80">
            Privacy Policy
          </Link>
        </p>

        <Link href="/" className="order-1 justify-self-center sm:order-none">
          <Image
            src="/images/landing/hero/Logo-gatt.png"
            alt="GATT DC"
            width={120}
            height={36}
            unoptimized
          />
        </Link>

        <ul className="order-2 flex items-center justify-center gap-4 sm:order-none sm:justify-end">
          {SOCIALS.map((social) => (
            <li key={social.name}>
              {/* Sin direccion todavia, el icono se muestra sin enlace. */}
              {(() => {
                const href = SOCIAL_LINKS.find((link) => link.name === social.name)?.href;
                const icon = (
                  <>
                    <Image src={`/images/social/${social.icon}-logo-black.png`} alt="" width={192} height={192} className="h-6 w-6 dark:hidden" />
                    <Image src={`/images/social/${social.icon}-logo-white.png`} alt="" width={192} height={192} className="hidden h-6 w-6 dark:block" />
                  </>
                );
                return href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="block text-texto transition-opacity hover:opacity-80"
                  >
                    {icon}
                  </a>
                ) : (
                  <span title={social.name} className="block text-texto">
                    {icon}
                    <span className="sr-only">{social.name}</span>
                  </span>
                );
              })()}
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
