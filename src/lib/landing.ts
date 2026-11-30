import type { BoardMember, LandingContent } from "@/lib/api";
import { BACKEND_URL } from "@/lib/backend";

// Contenido editable de la landing (recaudacion y comentarios). Es publico:
// se pide sin sesion y se refresca cada minuto, o al instante cuando un
// admin guarda cambios (refreshHomePage). null si el backend no
// responde (la landing usa entonces sus textos por defecto).
export async function getLandingContent(): Promise<LandingContent | null> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/v1/landing`, { next: { revalidate: 60, tags: ["landing"] } });
    return response.ok ? ((await response.json()) as LandingContent) : null;
  } catch {
    return null;
  }
}

// Integrantes visibles de The GATT DC Board (junta, asesores y juntas
// anteriores). Publico; se refresca cada minuto o cuando un admin guarda.
export async function getBoardMembers(): Promise<BoardMember[]> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/v1/board-members`, { next: { revalidate: 60, tags: ["board"] } });
    return response.ok ? ((await response.json()) as BoardMember[]) : [];
  } catch {
    return [];
  }
}
