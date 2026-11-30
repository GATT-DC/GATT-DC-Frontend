"use client";

import { useState } from "react";
import { initials } from "@/components/admin/UserBadges";
import { mediaUrl } from "@/lib/media";

// Foto del usuario: la que subio a su perfil; si no subio ninguna, la de
// Google o LinkedIn; y si no hay o no carga, sus iniciales.
export default function Avatar({
  name,
  image,
  photoUrl = null,
  size = 40,
}: {
  name: string;
  image: string | null;
  photoUrl?: string | null;
  size?: number;
}) {
  const src = mediaUrl(photoUrl) ?? image;
  const [failed, setFailed] = useState<string | null>(null);
  const style = { width: size, height: size, fontSize: size * 0.38 };
  if (src && src !== failed) {
    return (
      // Fotos de otros dominios: sin optimizar.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        style={style}
        onError={() => setFailed(src)}
        referrerPolicy="no-referrer"
        className="shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span aria-hidden="true" style={style} className="font-heading flex shrink-0 items-center justify-center rounded-full bg-texto/10 text-texto/70">
      {initials(name)}
    </span>
  );
}
