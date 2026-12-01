import type { ReactNode } from "react";
import Footer from "@/components/layout/Footer";
import MemberHeader from "@/components/member/MemberHeader";
import MemberSidebar from "@/components/member/MemberSidebar";
import ModuleColor from "@/components/member/ModuleColor";

// Marco comun de las paginas del area de miembros: cabecera, carpetas a la
// izquierda y el contenido. footer: el pie con la ilustracion de Washington
// (p. ej. al leer un blog).
export default function MemberShell({
  name,
  current,
  footer = false,
  isAdmin = false,
  children,
}: {
  name: string;
  current: string;
  footer?: boolean;
  // Muestra la carpeta del panel de admin.
  isAdmin?: boolean;
  children: ReactNode;
}) {
  return (
    // overflow-x-clip: nada del contenido puede hacer que la pagina se
    // desplace de lado en celular.
    <div className="min-h-svh overflow-x-clip bg-fondo">
      <ModuleColor current={current} />
      <MemberHeader name={name} />
      <main className="member-area mx-auto grid max-w-[1920px] grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[120px_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:py-12">
        <div className="lg:pt-24">
          <MemberSidebar current={current} isAdmin={isAdmin} />
        </div>
        <div className="min-w-0">{children}</div>
      </main>
      {footer && <Footer />}
    </div>
  );
}
