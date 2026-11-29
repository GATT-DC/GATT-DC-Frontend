import type { ReactNode } from "react";

// Pestaña de carpeta: lado izquierdo con curva corta, centro recto y lado
// derecho con pendiente larga. Los extremos son SVG para que las curvas no se
// deformen sin importar el ancho del texto.
export default function FolderTab({
  fill,
  children,
  className = "",
  size = "md",
}: {
  fill: string;
  children: ReactNode;
  className?: string;
  // lg: las pestañas de una carpeta abierta (mas altas).
  size?: "md" | "lg";
}) {
  const lg = size === "lg";
  return (
    <div className={`flex w-fit ${lg ? "h-14" : "h-10"} ${className}`}>
      <svg
        viewBox="0 0 16 40"
        preserveAspectRatio="none"
        className={`-mr-px h-full shrink-0 ${lg ? "w-5" : "w-4"}`}
        aria-hidden="true"
      >
        <path
          d="M0 40 C8 40 8 0 16 0 V40 Z"
          className="transition-[fill] duration-300"
          style={{ fill }}
        />
      </svg>
      <div
        className={`flex items-center whitespace-nowrap transition-colors duration-300 ${lg ? "px-6" : "px-5"}`}
        style={{ backgroundColor: fill }}
      >
        {children}
      </div>
      <svg
        viewBox="0 0 32 40"
        preserveAspectRatio="none"
        className={`-ml-px h-full shrink-0 ${lg ? "w-11" : "w-8"}`}
        aria-hidden="true"
      >
        <path
          d="M0 0 C8 0 10 4 13 12 L19 28 C22 36 25 40 32 40 H0 Z"
          className="transition-[fill] duration-300"
          style={{ fill }}
        />
      </svg>
    </div>
  );
}
