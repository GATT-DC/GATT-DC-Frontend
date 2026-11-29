import Image from "next/image";
import type { BoardFrame } from "@/lib/api";
import { mediaUrl } from "@/lib/media";

// Color de cada marco de tarjeta (los de la paleta del sitio).
export const FRAME_COLORS: Record<BoardFrame, string> = {
  morado: "var(--color-morado)",
  rojo: "var(--color-rojo)",
  azul: "var(--color-azul)",
  amarillo: "var(--color-amarillo)",
  naranja: "var(--color-naranja)",
  verde: "var(--color-verde)",
  blanco: "#ffffff",
};

export const FRAME_LABELS: Record<BoardFrame, string> = {
  morado: "Purple",
  rojo: "Red",
  azul: "Blue",
  amarillo: "Yellow",
  naranja: "Orange",
  verde: "Green",
  blanco: "White",
};

// Marcos claros: lo que va encima (flechas) se pinta oscuro para leerse.
export const isLightFrame = (frame: BoardFrame) => frame === "amarillo" || frame === "blanco";

// URL de una imagen del Board: las rutas que empiezan con "/" estan en
// /public del front; las demas, en S3 (CloudFront).
export function boardImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return path.startsWith("/") ? path : mediaUrl(path);
}

// Foto de una tarjeta o del perfil, llenando su contenedor. Las de /public
// se optimizan con next/image; las de S3 se muestran tal cual.
export function BoardPhoto({ path, alt, sizes }: { path: string | null; alt: string; sizes: string }) {
  const src = boardImageUrl(path);
  if (!src) {
    return (
      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-neutral-300 to-neutral-500 font-heading text-[48px] text-white/90">
        {alt.replace(/^Portrait of /, "").charAt(0)}
      </span>
    );
  }
  if (path?.startsWith("/")) return <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" />;
}
