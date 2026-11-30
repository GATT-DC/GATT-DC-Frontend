import Link from "next/link";
import type { Article } from "@/lib/api";
import { mediaUrl } from "@/lib/media";

// URL de la imagen de un post: las rutas con "/" son de /public; las demas,
// de S3 (CloudFront).
export function articleImageUrl(path: string | null): string | null {
  if (!path) return null;
  return path.startsWith("/") ? path : mediaUrl(path);
}

// Imagen del post llenando su contenedor, o un recuadro gris sin imagen.
export function ArticleImage({ article, className = "" }: { article: Pick<Article, "imageUrl" | "title">; className?: string }) {
  const src = articleImageUrl(article.imageUrl);
  return (
    <div className={`relative overflow-hidden bg-texto/10 ${className}`}>
      {src && (
        // Imagenes de S3: sin optimizar.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
    </div>
  );
}

// Tema del post; enlaza al listado filtrado.
export function TagChip({ tag, active = false }: { tag: string; active?: boolean }) {
  return (
    <Link
      href={`/blog-posts?${new URLSearchParams({ tag })}#recent`}
      className={`inline-flex rounded-full border px-3 py-0.5 font-ui text-[16px] transition-colors ${
        active ? "border-primario bg-primario text-white" : "border-texto/25 text-texto/70 hover:border-texto/50 hover:text-texto"
      }`}
    >
      {tag}
    </Link>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

// Fila del listado "Recent": imagen, titulo, descripcion corta y temas.
export function ArticleRow({ article }: { article: Article }) {
  const href = `/blog-posts/${article.slug}`;
  return (
    <li className="relative flex flex-col gap-4 border-b border-texto/15 py-5 sm:flex-row sm:gap-7">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="shrink-0">
        <ArticleImage article={article} className="aspect-[3/2] w-full rounded-sm sm:w-[180px]" />
      </Link>
      <div className="min-w-0 flex-1 pr-10">
        {article.status === "draft" && (
          <span className="mb-1 inline-block rounded-full bg-amarillo/25 px-2.5 py-0.5 font-ui text-[16px] text-texto">Draft</span>
        )}
        <h3 className="font-heading text-[22px] font-normal leading-tight text-texto">
          <Link href={href} className="hover:underline">
            {article.title}
          </Link>
        </h3>
        <p className="mt-1.5 font-serif text-[16px] font-light leading-snug text-texto/85">{article.summary}</p>
        {article.tags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <li key={tag}>
                <TagChip tag={tag} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <Link
        href={href}
        aria-label={`Read ${article.title}`}
        className="absolute right-0 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-primario text-white transition-colors hover:bg-primario-hover"
      >
        <ArrowIcon />
      </Link>
    </li>
  );
}
