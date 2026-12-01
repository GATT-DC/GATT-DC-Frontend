import type { Metadata } from "next";
import Link from "next/link";
import BlogSubscribers from "@/components/admin/BlogSubscribers";
import MemberShell from "@/components/member/MemberShell";
import { requireAdmin } from "@/lib/admin";
import { getBlogSubscribers } from "@/lib/session";

export const metadata: Metadata = {
  title: "Blog subscribers — GATT DC",
};

// Quienes se suscribieron a Blog Posts (desde el blog o el footer).
export default async function BlogSubscribersPage() {
  const { name } = await requireAdmin("/admin/blog-subscribers");
  const subscribers = await getBlogSubscribers();

  return (
    <MemberShell name={name} current="/admin/users" isAdmin>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-heading text-[40px] font-normal leading-none text-texto lg:text-[48px]">
          Blog <span className="font-script text-[1.15em] text-modulo">Subscribers</span>
        </h1>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <Link href="/admin/users" className="rounded-full bg-primario px-4 py-1.5 font-ui text-[16px] text-white transition-colors hover:bg-primario-hover">
            Manage members
          </Link>
          <Link href="/blog-posts" className="rounded-full bg-primario px-4 py-1.5 font-ui text-[16px] text-white transition-colors hover:bg-primario-hover">
            Blog Posts
          </Link>
        </div>
      </div>
      <p className="mb-8 max-w-3xl font-ui text-[16px] text-texto/65">
        People who subscribed to the GATT DC Blog. Export the list to send them new posts (for example, from Mailchimp).
      </p>
      <BlogSubscribers initial={subscribers} />
    </MemberShell>
  );
}
