import Image from "next/image";
import type { CSSProperties } from "react";

type Photo = {
  src: string;
  width: number;
  height: number;
  // Posicion y tamaño en el hero (desktop).
  className: string;
  // Tarjeta de color que asoma detras de la foto: en modo oscuro un tono
  // profundo; en claro, un pastel suave.
  backing: { dark: string; light: string };
  backingClass: string;
  label?: { text: string; className: string };
};

// Fotos del hero. TEMPORAL: la del Capitolio es una foto de la landing
// mientras llega la del diseño.
const PHOTOS: Photo[] = [
  {
    src: "/images/landing/discover-gatt/capitolio.png",
    width: 1544,
    height: 1444,
    className: "left-[13%] top-[9%] aspect-square w-[11.5%]",
    backing: { dark: "#1c2a44", light: "#dfe8fb" },
    backingClass: "translate-x-[7%] translate-y-[6%]",
    label: { text: "Shape Global Trade", className: "-left-[45%] -top-[11%]" },
  },
  {
    src: "/images/jobs/office.png",
    width: 752,
    height: 600,
    className: "right-[8%] top-[9%] aspect-[752/600] w-[13.5%]",
    backing: { dark: "#3b3048", light: "#efe5fc" },
    backingClass: "translate-x-[7%] translate-y-[9%]",
  },
  {
    src: "/images/jobs/meeting.png",
    width: 924,
    height: 516,
    className: "left-[8%] top-[63%] aspect-[924/516] w-[17%]",
    backing: { dark: "#1f3a2a", light: "#ddf3e5" },
    backingClass: "-translate-x-[4%] -translate-y-[7%]",
    label: { text: "Connect Global Markets", className: "-bottom-[11%] left-[57%]" },
  },
  {
    src: "/images/jobs/building.png",
    width: 728,
    height: 728,
    className: "right-[3.5%] top-[62%] aspect-square w-[13%]",
    backing: { dark: "#3a2a22", light: "#fde6da" },
    backingClass: "-translate-x-[5%] translate-y-[10%]",
    label: { text: "Discover Trade Opportunities", className: "-left-[50%] -top-[5%]" },
  },
];

// Anillos concentricos detras del titulo.
function Rings() {
  return (
    <svg viewBox="0 0 400 400" aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[min(420px,80vw)] w-[min(420px,80vw)] -translate-x-1/2 -translate-y-1/2">
      {[60, 100, 140, 180, 198].map((r) => (
        <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="var(--color-verde)" strokeOpacity={0.14} strokeWidth={1} />
      ))}
    </svg>
  );
}

// Encabezado del Job Board: titulo con fotos alrededor y el boton que baja
// al listado.
export default function JobsHero() {
  return (
    <section className="relative mx-auto mt-8 max-w-[1440px] overflow-hidden px-4 py-20 lg:mt-16 lg:min-h-[600px] lg:py-28">
      <div aria-hidden="true" className="absolute inset-0 hidden lg:block">
        {PHOTOS.map((photo) => (
          <div key={photo.src} className={`absolute ${photo.className}`}>
            <div
              className={`absolute inset-0 rounded-[10px] bg-[var(--light)] dark:bg-[var(--dark)] ${photo.backingClass}`}
              style={{ "--light": photo.backing.light, "--dark": photo.backing.dark } as CSSProperties}
            />
            <Image
              src={photo.src}
              alt=""
              width={photo.width}
              height={photo.height}
              sizes="240px"
              className="relative h-full w-full rounded-[10px] object-cover grayscale"
            />
            {photo.label && (
              <span className={`absolute whitespace-nowrap rounded-full bg-white px-4 py-1.5 font-serif font-light text-[16px] text-[#141414] shadow-[0_2px_8px_rgba(0,0,0,0.18)] dark:bg-[#3a3a3a] dark:text-white/90 dark:shadow-none ${photo.label.className}`}>
                {photo.label.text}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="relative mx-auto flex max-w-[560px] flex-col items-center text-center">
        <Rings />
        <p className="relative font-serif font-light text-[16px] text-verde">Welcome</p>
        <h1 className="relative mt-4 font-heading text-[44px] font-normal leading-[1.05] text-texto sm:text-[56px] lg:text-[64px]">
          Find Your Next
          <br />
          Job <span className="font-script text-[1.15em] leading-none">Opportunity</span>
        </h1>
        <p className="relative mt-10 font-serif text-[16px] font-light leading-[1.35] text-texto/90 lg:text-[17px]">
          Explore career opportunities in tax and international trade shared by the GATT DC community. Whether you&apos;re entering the field or bringing
          years of experience to a new role, discover openings that fit your interests and goals.
        </p>
        <a
          href="#jobs"
          className="relative mt-10 rounded-full bg-texto px-5 py-2 font-ui text-[16px] text-fondo shadow-sm transition-opacity hover:opacity-85"
        >
          Find your Next Job
        </a>
      </div>
    </section>
  );
}
