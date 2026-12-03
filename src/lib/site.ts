// Datos de contacto y redes de GATT DC, compartidos por el menu lateral y el
// footer.
export const CONTACT_EMAIL = "gattdc@gmail.com";

// Perfiles de GATT DC en redes (footer y menu lateral). Sin `href`, el
// icono se muestra sin enlace.
export const SOCIAL_LINKS: { name: "Instagram" | "Facebook" | "LinkedIn"; href: string | null }[] = [
  { name: "Instagram", href: "https://www.instagram.com/gatt.dc/" },
  { name: "Facebook", href: "https://www.facebook.com/groups/96600449159/" },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/gatt-dc/" },
];

// ---- Donaciones ----
// Solo por GoFundMe: el link de la campaña del año lo guarda un admin en
// Landing content (viene del backend). Las donaciones no se sincronizan
// solas: el equipo las registra en "Manage members".

// Niveles de patrocinio segun el aporte anual (los mismos tipos de miembro
// del backend).
export const SPONSOR_TIERS = [
  { name: "Bronze", amount: 1500, color: "#d9925f" },
  { name: "Silver", amount: 3000, color: "#8c8c8c" },
  { name: "Gold", amount: 5000, color: "var(--color-amarillo)" },
  { name: "Platinum", amount: 10000, color: "var(--color-texto)" },
] as const;
