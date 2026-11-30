"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";

// Tras guardar en "Landing content", la pagina de inicio se vuelve a generar
// en la siguiente visita (sin esperar al refresco de cada minuto).
export async function refreshHomePage() {
  const user = await getSessionUser();
  if (!user?.isAdmin) return;
  revalidatePath("/");
}
