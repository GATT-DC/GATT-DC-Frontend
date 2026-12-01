import type { Metadata } from "next";
import Link from "next/link";
import BoardEditor from "@/components/admin/BoardEditor";
import MemberShell from "@/components/member/MemberShell";
import { requireAdmin } from "@/lib/admin";
import { getAdminBoardMembers } from "@/lib/session";

export const metadata: Metadata = {
  title: "The GATT DC Board — GATT DC",
};

// The GATT DC Board de la landing: los admins agregan, editan, ordenan y
// ocultan a los integrantes (junta, asesores y juntas anteriores).
export default async function BoardAdminPage() {
  const { name } = await requireAdmin("/admin/board");
  const members = await getAdminBoardMembers();

  return (
    <MemberShell name={name} current="/admin/users" isAdmin>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-heading text-[40px] font-normal leading-none text-texto lg:text-[48px]">
          The GATT DC<span className="font-script ml-4 text-[1.15em] text-modulo">Board</span>
        </h1>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <Link href="/admin/users" className="rounded-full bg-primario px-4 py-1.5 font-ui text-[16px] text-white transition-colors hover:bg-primario-hover">
            Manage members
          </Link>
          <Link href="/#discover-gatt" target="_blank" className="rounded-full bg-primario px-4 py-1.5 font-ui text-[16px] text-white transition-colors hover:bg-primario-hover">
            View home page
          </Link>
        </div>
      </div>
      <p className="mb-8 max-w-3xl font-ui text-[16px] text-texto/65">
        The people in “The GATT DC Board” folder on the home page. Changes show up there as soon as you save.
      </p>
      <BoardEditor members={members} />
    </MemberShell>
  );
}
