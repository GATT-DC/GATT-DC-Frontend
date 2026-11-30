import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleImage, TagChip, articleImageUrl } from "@/components/articles/ArticleParts";
import Footer from "@/components/layout/Footer";
import MemberHeader from "@/components/member/MemberHeader";
import { formatDate } from "@/lib/format";
import { getArticle, getMyProfile, getSessionUser } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/blog-posts/[slug]">): Promise<Metadata> {
  const article = await getArticle((await params).slug).catch(() => null);
  if (!article) return { title: "Blog Posts — GATT DC" };
  const image = articleImageUrl(article.imageUrl);
  return {
    title: `${article.title} — GATT DC`,
    description: article.summary,
    openGraph: { title: article.title, description: article.summary, images: image ? [image] : undefined },
  };
}

// Un post de Blog Posts: imagen, titulo, temas y el texto completo.
export default async function BlogPostPage({ params }: PageProps<"/blog-posts/[slug]">) {
  const { slug } = await params;
  const user = await getSessionUser();
  const [profile, article] = await Promise.all([user ? getMyProfile().catch(() => null) : null, getArticle(slug)]);
  if (!article) notFound();
  const name = user ? (profile ? `${profile.firstName} ${profile.lastName}` : user.name) : null;
  const isAdmin = user?.isAdmin === true;
  const date = article.publishedAt ?? article.createdAt;

  return (
    <div className="min-h-svh bg-fondo">
      <MemberHeader name={name} signInNext={`/blog-posts/${slug}`}>
        <div className="h-10 sm:h-14" />
      </MemberHeader>

      <main className="member-area mx-auto max-w-[860px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/blog-posts" className="font-ui text-[16px] text-primario hover:underline">
            ← All posts
          </Link>
          {isAdmin && (
            <Link href={`/blog-posts/${slug}/edit`} className="rounded-full border border-texto/40 px-4 py-1.5 font-ui text-[16px] text-texto hover:bg-texto/[0.06]">
              Edit post
            </Link>
          )}
        </div>

        <article className="mt-6">
          {article.status === "draft" && (
            <p className="mb-4 rounded-[12px] bg-amarillo/20 px-4 py-2 font-ui text-[16px] text-texto">
              Draft: only admins can see this post.
            </p>
          )}
          <h1 className="font-heading text-[36px] font-normal leading-tight text-texto sm:text-[46px]">{article.title}</h1>
          <p className="mt-3 font-serif text-[18px] font-light leading-snug text-texto/85">{article.summary}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <time dateTime={date} className="font-ui text-[16px] text-texto/60">
              {formatDate(date)}
            </time>
            {article.tags.map((tag) => (
              <TagChip key={tag} tag={tag} />
            ))}
          </div>

          {article.imageUrl && <ArticleImage article={article} className="mt-8 aspect-[16/9] w-full rounded-[14px]" />}

          <div className="mt-8 space-y-5 font-serif text-[17px] font-light leading-[1.65] text-texto sm:text-[18px]">
            {article.body.split(/\n\s*\n/).map((paragraph, i) => (
              <p key={i} className="whitespace-pre-line">
                {paragraph.trim()}
              </p>
            ))}
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
