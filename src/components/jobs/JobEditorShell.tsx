import Link from "next/link";
import type { ReactNode } from "react";
import Footer from "@/components/layout/Footer";
import MemberHeader from "@/components/member/MemberHeader";
import ModuleColor from "@/components/member/ModuleColor";

// Marco de las paginas para crear y editar ofertas.
export default function JobEditorShell({ name, verb, children }: { name: string; verb: string; children: ReactNode }) {
  return (
    <div className="min-h-svh bg-fondo">
      <ModuleColor current="/jobs" />
      <MemberHeader name={name} />
      <main className="member-area mx-auto max-w-[960px] px-4 py-10 sm:px-6 lg:py-14">
        <Link href="/jobs#jobs" className="font-ui text-[16px] text-texto/70 hover:text-texto hover:underline">
          ← Job Board
        </Link>
        <h1 className="mb-8 mt-3 font-heading text-[40px] font-normal leading-none text-texto lg:text-[48px]">
          <span className="font-script mr-4 text-[1.15em] text-modulo">{verb}</span>Job
        </h1>
        {children}
      </main>
      <Footer />
    </div>
  );
}
