import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleEditor from "@/components/articles/ArticleEditor";
import MemberHeader from "@/components/member/MemberHeader";
import { requireAdmin } from "@/lib/admin";
import { getArticle } from "@/lib/session";

export const metadata: Metadata = { title: "Edit post — GATT DC" };

export default async function EditBlogPostPage({ params }: PageProps<"/blog-posts/[slug]/edit">) {
  const { slug } = await params;
  const { name } = await requireAdmin(`/blog-posts/${slug}/edit`);
  const article = await getArticle(slug);
  if (!article) notFound();
  return (
    <div className="min-h-svh bg-fondo">
      <MemberHeader name={name}>
        <div className="h-10" />
      </MemberHeader>
      <main className="member-area mx-auto max-w-[900px] px-4 py-12 sm:px-6">
        <ArticleEditor article={article} />
      </main>
    </div>
  );
}
