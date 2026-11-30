import QRCode from "qrcode";
import { plainText } from "@/components/blog/ScriptText";
import { PinIcon, shortPlace } from "@/components/events/EventParts";
import type { GattEvent } from "@/lib/api";
import { eventDate, eventHours } from "@/lib/event-time";

// Enlace que abre el QR: la pagina del evento con el pase del miembro.
export function ticketUrl(origin: string, slug: string, registrationId: string) {
  return `${origin}/events/${slug}?ticket=${registrationId}`;
}

// Pase personal del miembro inscrito: su nombre, el evento y un QR que, al
// escanearlo, abre el evento con su pase. El QR se genera en el servidor
// como SVG (nitido a cualquier tamaño).
export default async function EventPass({ event, holderName, origin }: { event: GattEvent; holderName: string; origin: string }) {
  if (!event.registrationId) return null;
  const url = ticketUrl(origin, event.slug, event.registrationId);
  const svg = await QRCode.toString(url, {
    type: "svg",
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#141414", light: "#ffffff" },
  });

  return (
    <section aria-labelledby="pass-title" className="overflow-hidden rounded-[18px] bg-superficie shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
      <div className="flex flex-col sm:flex-row">
        <div className="min-w-0 flex-1 p-5 sm:p-6">
          <p id="pass-title" className="font-ui text-[16px] uppercase tracking-[0.14em] text-verde">
            Your pass
          </p>
          <p className="font-heading mt-2 text-[24px] leading-tight text-texto">{holderName}</p>
          <p className="mt-3 font-heading text-[17px] leading-snug text-texto/90">{plainText(event.name)}</p>
          <p className="mt-1 font-ui text-[16px] text-texto/65">
            {eventDate(event.startsAt)} · {eventHours(event.startsAt, event.endsAt)}
          </p>
          <p className="mt-1 flex items-center gap-1 font-ui text-[16px] uppercase tracking-[0.1em] text-morado">
            <PinIcon className="h-3 w-3" />
            {shortPlace(event)}
          </p>
          <p className="mt-4 font-ui text-[16px] text-texto/55">Show this QR at the entrance. It opens this event with your pass.</p>
        </div>
        {/* Borde perforado de boleto entre los datos y el QR. */}
        <div aria-hidden="true" className="relative hidden w-0 border-l-2 border-dashed border-texto/20 sm:block">
          <span className="absolute -left-[11px] -top-[11px] h-5 w-5 rounded-full bg-fondo" />
          <span className="absolute -bottom-[11px] -left-[11px] h-5 w-5 rounded-full bg-fondo" />
        </div>
        <div className="flex items-center justify-center border-t-2 border-dashed border-texto/20 p-5 sm:border-t-0 sm:p-6">
          <div
            role="img"
            aria-label={`QR code of your pass for ${plainText(event.name)}`}
            className="h-40 w-40 rounded-[10px] bg-white p-2 [&_svg]:h-full [&_svg]:w-full"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </div>
      </div>
    </section>
  );
}
