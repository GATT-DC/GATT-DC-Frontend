import { ADMIN_SECTION, SECTIONS } from "@/components/member/MemberSidebar";

// Pinta los botones, toggles y focos de un modulo con el color de su carpeta
// (--color-modulo). Se define en :root para que llegue tambien a los modales,
// que se renderizan fuera del contenido.
// Texto sobre el boton: oscuro en el amarillo; en los demas, el color del
// fondo (oscuro sobre los tonos pastel del modo oscuro, blanco sobre los
// tonos fuertes del modo claro).
export default function ModuleColor({ current }: { current: string }) {
  const section = [...SECTIONS, ADMIN_SECTION].find((s) => s.href === current);
  if (!section) return null;
  const text = section.color === "var(--color-amarillo)" ? "#141414" : "var(--color-fondo)";
  return <style>{`:root{--color-modulo:${section.color};--color-modulo-texto:${text}}`}</style>;
}
