import type { Metadata } from "next";
import Link from "next/link";
import LandingEditor from "@/components/admin/LandingEditor";
import MemberShell from "@/components/member/MemberShell";
import { requireAdmin } from "@/lib/admin";
import { getLandingAdminContent } from "@/lib/session";

export const metadata: Metadata = {
  title: "Landing content — GATT DC",
};

// Contenido basico del inicio que editan los admins: la meta de recaudacion
// y los comentarios de miembros (hasta 3, con foto opcional).
export default async function LandingContentPage() {
  const { name } = await requireAdmin("/admin/landing");
  const content = await getLandingAdminContent();

  return (
    <MemberShell name={name} current="/admin/users" isAdmin>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-heading text-[40px] font-normal leading-none text-texto lg:text-[48px]">
          <span className="font-script mr-4 text-[1.15em] text-modulo">Landing</span>Content
        </h1>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <Link href="/admin/users" className="rounded-full bg-primario px-4 py-1.5 font-ui text-[16px] text-white transition-colors hover:bg-primario-hover">
            Manage members
          </Link>
          <Link href="/" target="_blank" className="rounded-full bg-primario px-4 py-1.5 font-ui text-[16px] text-white transition-colors hover:bg-primario-hover">
            View home page
          </Link>
        </div>
      </div>
      <p className="mb-8 max-w-3xl font-ui text-[16px] text-texto/65">
        What visitors see on the home page. Changes show up there as soon as you save.
      </p>
      <LandingEditor content={content} />
    </MemberShell>
  );
}
