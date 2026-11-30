"use client";

import { useState } from "react";
import type { NetworkMember } from "@/lib/api";
import { mediaUrl } from "@/lib/media";

const SIZES = {
  sm: "h-10 w-10 text-[16px]",
  md: "h-12 w-12 text-[16px]",
  lg: "h-20 w-20 text-[26px]",
};

// Foto del miembro (la suya en S3 o la de Google/LinkedIn) o sus iniciales.
// ring: borde blanco, para fotos encimadas; color: fondo de las iniciales.
export default function MemberAvatar({
  member,
  size,
  ring = false,
  color,
}: {
  member: Pick<NetworkMember, "firstName" | "lastName" | "photoUrl" | "image">;
  size: keyof typeof SIZES;
  ring?: boolean;
  color?: string;
}) {
  const url = mediaUrl(member.photoUrl) ?? member.image;
  const [failed, setFailed] = useState<string | null>(null);
  const src = url && url !== failed ? url : null;
  const initials = `${member.firstName.charAt(0)}${member.lastName.charAt(0)}`.toUpperCase();
  const frame = `${SIZES[size]} shrink-0 overflow-hidden rounded-full ${ring ? "border-2 border-white dark:border-superficie" : ""}`;

  if (src) {
    return (
      // Fotos de otros dominios (S3, Google, LinkedIn): sin optimizar.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        onError={() => setFailed(src)}
        referrerPolicy="no-referrer"
        className={`${frame} object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${frame} flex items-center justify-center font-ui font-medium ${color ? "text-white" : "bg-rojo/25 text-texto/70"}`}
      style={color ? { background: color } : undefined}
    >
      {initials}
    </span>
  );
}
