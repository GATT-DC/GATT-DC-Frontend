"use client";

import { useRef, useState } from "react";
import { ApiError, MAX_UPLOAD_MB, uploadImage, type UploadPurpose } from "@/lib/api";

// Boton "Upload image": elige un archivo, lo sube a S3 y devuelve su ruta.
// onDark: sobre un panel oscuro (texto claro).
export default function UploadButton({
  purpose,
  onUploaded,
  onDark = false,
  label = "Upload image",
  className = "",
}: {
  purpose: UploadPurpose;
  onUploaded: (path: string) => void;
  onDark?: boolean;
  label?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onUploaded(await uploadImage(file, purpose));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The image couldn't be uploaded. Try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <span className={`inline-flex flex-col items-start gap-1 ${className}`}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => pick(e.target.files?.[0])}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className={`inline-flex items-center rounded-full border px-4 py-1.5 font-ui text-[16px] transition-colors disabled:opacity-60 ${
          onDark ? "border-white/50 text-white hover:bg-white/10" : "border-texto/30 text-texto hover:bg-texto/[0.06]"
        }`}
      >
        {busy ? "Uploading…" : label}
      </button>
      <span className={`font-ui text-[16px] ${onDark ? "text-white/60" : "text-texto/50"}`}>JPG, PNG or WebP, up to {MAX_UPLOAD_MB} MB.</span>
      {error && (
        <span role="alert" className="font-ui text-[16px] text-rojo">
          {error}
        </span>
      )}
    </span>
  );
}
