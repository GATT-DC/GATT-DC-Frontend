import Image from "next/image";
import Link from "next/link";
import FooterSubscribe from "@/components/layout/FooterSubscribe";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site";

const ILLUSTRATION_ALT =
  "Illustration of Washington, D.C. landmarks reflected on the water: the Lincoln Memorial, the Washington Monument, the U.S. Capitol and the Jefferson Memorial";

// Logos de las redes (public/images/social): negros en modo claro y blancos
// en modo oscuro. Los enlaces vienen de lib/site.ts.
const SOCIALS = [
  { name: "Instagram", icon: "instagram" },
  { name: "Facebook", icon: "facebook" },
  { name: "LinkedIn", icon: "linkedin" },
] as const;

const MENU = [
  { label: "GATT DC History", href: "/#history" },
  { label: "Events", href: "/#monthly-networking" },
  { label: "Donations", href: "/donate" },
  { label: "Blog Posts", href: "/blog-posts" },
  { label: "Become a Member", href: "/register" },
];

const DISCOVER = ["About Us", "What We Do", "Our Mission", "The GATT DC Board", "Our Community"];

const HEADING = "font-heading text-[18px] font-normal text-texto";
const LINK = "font-serif font-light text-[16px] text-texto/85 transition-colors hover:text-texto hover:underline";

function SocialIcon({ name, icon }: (typeof SOCIALS)[number]) {
  const href = SOCIAL_LINKS.find((link) => link.name === name)?.href;
  const image = (
    <>
      <Image src={`/images/social/${icon}-logo-black.png`} alt="" width={192} height={192} className="h-6 w-6 dark:hidden" />
      <Image src={`/images/social/${icon}-logo-white.png`} alt="" width={192} height={192} className="hidden h-6 w-6 dark:block" />
    </>
  );
  // Sin direccion todavia, el icono se muestra sin enlace.
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className="block transition-opacity hover:opacity-80">
      {image}
    </a>
  ) : (
    <span title={name} className="block">
      {image}
      <span className="sr-only">{name}</span>
    </span>
  );
}

// Pie de todas las paginas: logo, contacto y redes; los menus; la
// suscripcion a Blog Posts; y debajo la ilustracion de Washington.
export default function Footer() {
  return (
    <footer className="relative bg-fondo">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-6 pb-4 pt-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:pt-20">
        <div>
          <Link href="/" className="inline-block">
            <Image src="/images/landing/hero/Logo-gatt.png" alt="GATT DC" width={130} height={39} unoptimized />
          </Link>
          <p className="mt-5 font-heading text-[18px] text-texto">Contact Info</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className={`mt-1 block ${LINK}`}>
            {CONTACT_EMAIL}
          </a>
          <ul className="mt-6 flex items-center gap-3">
            {SOCIALS.map((social) => (
              <li key={social.name}>
                <SocialIcon {...social} />
              </li>
            ))}
          </ul>
          <p className="mt-6 font-ui text-[16px] text-texto">
            © GATT DC 2026 |{" "}
            <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-texto/80">
              Privacy Policy
            </Link>
          </p>
        </div>

        <nav aria-label="Menu">
          <p className={HEADING}>Menu</p>
          <ul className="mt-4 space-y-1.5">
            {MENU.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className={LINK}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Discover GATT DC">
          <p className={HEADING}>Discover</p>
          <ul className="mt-4 space-y-1.5">
            {DISCOVER.map((item) => (
              <li key={item}>
                <Link href="/#discover-gatt" className={LINK}>
                  {item}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <Link href="/blog-posts" className={`${HEADING} hover:underline`}>
            Blog Posts
          </Link>
          <p className="mt-4 font-serif font-light text-[16px] leading-snug text-texto/85">
            Get the latest analysis on international trade and tax from GATT DC members.
          </p>
          <FooterSubscribe />
        </div>
      </div>

      {/* Cada ilustracion tiene el mismo fondo que la pagina en su tema
          (#141414 en oscuro, blanco en claro). En celular va la version
          vertical; desde sm, la horizontal. */}
      <Image
        src="/images/fotter/washington-negro-refinado.png"
        alt={ILLUSTRATION_ALT}
        width={3840}
        height={1645}
        sizes="100vw"
        className="hidden h-auto w-full sm:dark:block"
      />
      <Image
        src="/images/fotter/washington_white.png"
        alt={ILLUSTRATION_ALT}
        width={1916}
        height={821}
        sizes="100vw"
        className="hidden h-auto w-full sm:block sm:dark:hidden"
      />
      {/* mix-blend-lighten: el negro de la imagen toma el fondo de la pagina. */}
      <Image
        src="/images/fotter/washington-mobile-dark.webp"
        alt={ILLUSTRATION_ALT}
        width={948}
        height={1272}
        sizes="100vw"
        className="hidden h-auto w-full mix-blend-lighten max-sm:dark:block"
      />
      <Image
        src="/images/fotter/washington-mobile-light.webp"
        alt={ILLUSTRATION_ALT}
        width={941}
        height={1156}
        sizes="100vw"
        className="h-auto w-full sm:hidden dark:hidden"
      />
    </footer>
  );
}
