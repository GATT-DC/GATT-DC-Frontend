import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArticleRow, TagChip } from "@/components/articles/ArticleParts";
import SubscribeForm from "@/components/articles/SubscribeForm";
import Footer from "@/components/layout/Footer";
import MemberHeader from "@/components/member/MemberHeader";
import { getArticles, getArticleTags, getMyProfile, getSessionUser } from "@/lib/session";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog Posts — GATT DC",
  description: "Articles, analysis and news from the GATT DC trade law community.",
};

function PageArrow({ href, label, flip = false }: { href: string | null; label: string; flip?: boolean }) {
  const icon = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={`h-8 w-8 ${flip ? "rotate-180" : ""}`} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12h8M13 8.5 16.5 12 13 15.5" />
    </svg>
  );
  if (!href) return <span className="text-texto/25">{icon}</span>;
  return (
    <Link href={href} aria-label={label} className="text-texto transition-opacity hover:opacity-70">
      {icon}
    </Link>
  );
}

// Blog Posts (publico): articulos que publican los admins. ?tag= filtra por
// tema y ?page= pagina. Los admins ven tambien los borradores.
export default async function BlogPostsPage({ searchParams }: PageProps<"/blog-posts">) {
  const params = await searchParams;
  const tag = typeof params.tag === "string" ? params.tag.trim().slice(0, 30) : "";
  const page = Math.max(1, Number(typeof params.page === "string" ? params.page : 1) || 1);

  const user = await getSessionUser();
  const isAdmin = user?.isAdmin === true;
  const [profile, articles, tags] = await Promise.all([
    user ? getMyProfile().catch(() => null) : null,
    getArticles({ tag: tag || undefined, page, includeDrafts: isAdmin }),
    getArticleTags(),
  ]);
  const name = user ? (profile ? `${profile.firstName} ${profile.lastName}` : user.name) : null;

  const pages = Math.max(1, Math.ceil(articles.total / articles.pageSize));
  const pageUrl = (n: number) => {
    const query = new URLSearchParams();
    if (tag) query.set("tag", tag);
    if (n > 1) query.set("page", String(n));
    return `/blog-posts${query.size ? `?${query}` : ""}#recent`;
  };

  return (
    <div className="min-h-svh bg-fondo">
      <MemberHeader
        name={name}
        signInNext="/blog-posts"
        background={
          <Image src="/images/blog-posts/hero.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[center_40%]" />
        }
      >
        <div className="px-4 pb-14 pt-24 text-center sm:pb-20 sm:pt-40">
          <h1 className="font-heading text-[52px] font-normal leading-none text-white sm:text-[72px]">
            Blog <span className="font-script text-[1.2em]">Posts</span>
          </h1>
          <p className="mt-3 font-serif font-light text-[16px] text-white/90 sm:text-[18px]">
            Find articles, analysis and news from the GATT DC trade law community.
          </p>
        </div>
      </MemberHeader>

      <main className="member-area mx-auto grid max-w-[1200px] gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8 lg:py-16">
        <section id="recent" aria-labelledby="recent-title" className="min-w-0 scroll-mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-texto/15 pb-3">
            <h2 id="recent-title" className="font-heading text-[24px] font-normal text-texto">
              {tag ? (
                <>
                  Topic: <span className="text-primario">{tag}</span>
                </>
              ) : (
                "Recent Posts"
              )}
            </h2>
            <div className="flex items-center gap-4">
              {tag && (
                <Link href="/blog-posts#recent" className="font-ui text-[16px] text-primario hover:underline">
                  All posts
                </Link>
              )}
              {isAdmin && (
                <Link href="/blog-posts/new" className="rounded-full bg-primario px-4 py-1.5 font-ui text-[16px] text-white transition-colors hover:bg-primario-hover">
                  + New post
                </Link>
              )}
            </div>
          </div>

          {articles.items.length === 0 ? (
            <p className="mt-6 rounded-[18px] bg-superficie p-6 font-serif font-light text-[16px] text-texto/70">
              {tag ? "There are no posts on this topic yet." : "There are no posts yet. Check back soon."}
            </p>
          ) : (
            <ul>
              {articles.items.map((article) => (
                <ArticleRow key={article.id} article={article} />
              ))}
            </ul>
          )}

          {pages > 1 && (
            <nav aria-label="Pages" className="mt-5 flex items-center justify-end gap-3">
              <PageArrow href={page > 1 ? pageUrl(page - 1) : null} label="Newer posts" flip />
              <span className="font-ui text-[16px] text-texto/60">
                {page} / {pages}
              </span>
              <PageArrow href={page < pages ? pageUrl(page + 1) : null} label="Older posts" />
            </nav>
          )}
        </section>

        <aside className="space-y-12">
          <section aria-labelledby="submit-title" className="rounded-[10px] border border-texto/20 p-6">
            <h2 id="submit-title" className="font-heading text-[24px] font-normal leading-tight text-texto">
              Want to submit an article?
            </h2>
            <p className="mt-3 font-serif text-[16px] font-light leading-snug text-texto/85">
              Share your analysis with the GATT DC community. Send us your draft and we&apos;ll get back to you.
            </p>
            <p className="mt-3 font-ui text-[16px] text-texto/70">{CONTACT_EMAIL}</p>
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Article submission for the GATT DC Blog")}`}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#2b2b2b] py-2.5 font-ui text-[16px] text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-[#141414]"
            >
              Email Your Article <span aria-hidden="true">↗</span>
            </a>
          </section>

          {tags.length > 0 && (
            <section aria-labelledby="topics-title">
              <h2 id="topics-title" className="border-b border-texto/15 pb-2 font-heading text-[22px] font-normal text-texto">
                Featured Topics
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {tags.map((t) => (
                  <li key={t.tag}>
                    <TagChip tag={t.tag} active={t.tag.toLowerCase() === tag.toLowerCase()} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="subscribe-title">
            <h2 id="subscribe-title" className="border-b border-texto/15 pb-2 font-heading text-[22px] font-normal text-texto">
              Subscribe to the GATT DC Blog
            </h2>
            <SubscribeForm />
          </section>
        </aside>
      </main>
      <Footer />
    </div>
  );
}
