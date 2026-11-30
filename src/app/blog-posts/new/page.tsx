import type { Metadata } from "next";
import ArticleEditor from "@/components/articles/ArticleEditor";
import MemberHeader from "@/components/member/MemberHeader";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "New post — GATT DC" };

export default async function NewBlogPostPage() {
  const { name } = await requireAdmin("/blog-posts/new");
  return (
    <div className="min-h-svh bg-fondo">
      <MemberHeader name={name}>
        <div className="h-10" />
      </MemberHeader>
      <main className="member-area mx-auto max-w-[900px] px-4 py-12 sm:px-6">
        <ArticleEditor />
      </main>
    </div>
  );
}
