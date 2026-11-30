import type { NextConfig } from "next";
import { BACKEND_URL } from "./src/lib/backend";

// Cabeceras de seguridad para todas las paginas.
const SECURITY_HEADERS = [
  // Solo HTTPS durante dos años (incluye subdominios).
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Otros sitios no pueden mostrarlo dentro de un iframe (clickjacking); el
  // propio sitio si (vista previa de los correos en el admin).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // El sitio no usa camara, microfono ni ubicacion.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // El backend de Nest se sirve bajo /api de este mismo sitio. Asi la cookie
  // de sesion queda en el dominio del front y no hace falta CORS.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }];
  },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
