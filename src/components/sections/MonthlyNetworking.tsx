import Link from "next/link";
import { EventCard } from "@/components/events/EventParts";
import FeaturedEvent from "@/components/events/FeaturedEvent";
import type { GattEvent } from "@/lib/api";
import { BACKEND_URL } from "@/lib/backend";

// Proximos eventos publicados, el mas cercano primero. La landing es publica:
// se piden sin sesion y se refrescan cada minuto. Si no hay ninguno (o el
// backend no responde) la seccion no se muestra.
async function upcomingEvents(): Promise<GattEvent[]> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/v1/events?scope=upcoming&limit=4`, {
      next: { revalidate: 60 },
    });
    return response.ok ? ((await response.json()) as GattEvent[]) : [];
  } catch {
    return [];
  }
}

function ArrowIcon({ d }: { d: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

// Eventos en la landing: el mas proximo destacado y los siguientes en
// tarjetas. Sin eventos proximos no se muestra nada.
export default async function MonthlyNetworking() {
  const [featured, ...more] = await upcomingEvents();
  if (!featured) return null;

  return (
    <section id="monthly-networking" className="relative bg-fondo px-6 py-24 sm:px-10 lg:px-[9%] lg:py-32">
      <FeaturedEvent event={featured} cta="Registration" />

      <hr className="mt-16 border-texto/20 lg:mt-20" />

      <div className="mt-8 flex justify-end">
        <Link
          href="/events"
          className="flex items-center gap-2 rounded-full bg-primario-hover px-5 py-2 font-ui text-[16px] text-white transition-colors hover:bg-primario"
        >
          View Events
          <ArrowIcon d="M5 12h14M13 6l6 6-6 6" />
        </Link>
      </div>

      {/* Los siguientes eventos, despues del destacado. */}
      {more.length > 0 && (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {more.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
