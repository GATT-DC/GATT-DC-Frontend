// Carpetas de Discover GATT DC (landing): el menu lateral las lista y, al
// elegir una, la seccion baja hasta ella y la abre.

export type DiscoverFolderId = "about" | "what-we-do" | "mission" | "board" | "community";

// En el orden del menu; hover: el color de cada carpeta (clases completas
// para que Tailwind las genere).
export const DISCOVER_FOLDERS: { id: DiscoverFolderId; label: string; hover: string }[] = [
  { id: "about", label: "About Us", hover: "hover:border-azul hover:text-azul focus-visible:border-azul focus-visible:text-azul" },
  { id: "what-we-do", label: "What We Do", hover: "hover:border-amarillo hover:text-amarillo focus-visible:border-amarillo focus-visible:text-amarillo" },
  { id: "mission", label: "Our Mission", hover: "hover:border-verde hover:text-verde focus-visible:border-verde focus-visible:text-verde" },
  { id: "board", label: "The GATT DC Board", hover: "hover:border-naranja hover:text-naranja focus-visible:border-naranja focus-visible:text-naranja" },
  { id: "community", label: "Our Community", hover: "hover:border-rojo hover:text-rojo focus-visible:border-rojo focus-visible:text-rojo" },
];

// Aviso a la seccion (ya en la landing) para abrir una carpeta.
export const DISCOVER_OPEN_EVENT = "discover:open";

// Enlace desde otra pagina: /#discover-<carpeta>.
export const discoverHash = (id: DiscoverFolderId) => `#discover-${id}`;

export function folderFromHash(hash: string): DiscoverFolderId | null {
  const match = hash.match(/^#discover-(about|what-we-do|mission|board|community)$/);
  return match ? (match[1] as DiscoverFolderId) : null;
}
