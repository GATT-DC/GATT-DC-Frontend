"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { ArticleImage } from "@/components/articles/ArticleParts";
import UploadButton from "@/components/editor/UploadButton";
import {
  ARTICLE_SUMMARY_MAX,
  ApiError,
  MAX_ARTICLE_TAGS,
  MAX_TAG_LENGTH,
  createArticle,
  deleteArticle,
  updateArticle,
  type Article,
  type ArticleStatus,
} from "@/lib/api";

const BODY_MAX = 50000;
const INPUT =
  "mt-1 w-full rounded-[12px] border border-texto/20 bg-transparent px-4 py-2.5 font-serif font-light text-[16px] text-texto outline-none placeholder:text-texto/40 focus:border-primario";
const SMALL_BUTTON =
  "inline-flex items-center gap-1.5 rounded-full border border-texto/40 px-4 py-1.5 font-ui text-[16px] text-texto transition-colors hover:bg-texto/[0.06] disabled:opacity-50";

function Field({ label, hint, children }: { label: string; hint?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-ui text-[16px] text-texto">
          {label}
        </label>
        {hint && <span className="font-ui text-[16px] text-texto/50">{hint}</span>}
      </div>
      {children(id)}
    </div>
  );
}

// Crear o editar un post de Blog Posts (solo admins): imagen, titulo,
// descripcion corta, temas, texto completo y si queda publicado.
export default function ArticleEditor({ article }: { article?: Article }) {
  const router = useRouter();
  const [title, setTitle] = useState(article?.title ?? "");
  const [summary, setSummary] = useState(article?.summary ?? "");
  const [body, setBody] = useState(article?.body ?? "");
  const [imageUrl, setImageUrl] = useState(article?.imageUrl ?? "");
  const [tags, setTags] = useState<string[]>(article?.tags ?? []);
  const [tagDraft, setTagDraft] = useState("");
  const [status, setStatus] = useState<ArticleStatus>(article?.status ?? "draft");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const tagsFull = tags.length >= MAX_ARTICLE_TAGS;

  function addTag() {
    const tag = tagDraft.trim().replace(/\s+/g, " ");
    if (!tag || tagsFull) return;
    if (!tags.some((t) => t.toLowerCase() === tag.toLowerCase())) setTags([...tags, tag]);
    setTagDraft("");
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !body.trim()) {
      setError("Add a title, a short description and the text of the post.");
      return;
    }
    setPending(true);
    setError("");
    const data = {
      title: title.trim(),
      summary: summary.trim(),
      body: body.trim(),
      // Ruta de S3 ("blogs/2026/x.jpg") o de /public ("/images/x.jpg").
      imageUrl: imageUrl.trim() || null,
      tags,
      status,
    };
    try {
      const saved = article ? await updateArticle(article.id, data) : await createArticle(data);
      router.push(`/blog-posts/${saved.slug}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn't save the post. Please try again.");
      setPending(false);
    }
  }

  async function remove() {
    if (!article || !window.confirm(`Delete "${article.title}"? This can't be undone.`)) return;
    setPending(true);
    try {
      await deleteArticle(article.id);
      router.push("/blog-posts");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn't delete the post. Please try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={save} noValidate className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-[36px] font-normal leading-none text-texto">{article ? "Edit post" : "New post"}</h1>
        <Link href={article ? `/blog-posts/${article.slug}` : "/blog-posts"} className="font-ui text-[16px] text-primario hover:underline">
          ← Back
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-[240px_minmax(0,1fr)] sm:items-end">
        <ArticleImage article={{ imageUrl: imageUrl.trim() || null, title }} className="aspect-[3/2] w-full rounded-[12px]" />
        <div className="space-y-3">
          <UploadButton purpose="blog" label="Upload image" onUploaded={setImageUrl} />
          <Field label="Or an image path">
            {(id) => (
              <input id={id} value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} maxLength={500} placeholder="blogs/2026/photo.jpg" className={INPUT} />
            )}
          </Field>
          {imageUrl && (
            <button type="button" onClick={() => setImageUrl("")} className={SMALL_BUTTON}>
              Remove image
            </button>
          )}
        </div>
      </div>

      <Field label="Title*" hint={`${title.length} / 200`}>
        {(id) => (
          <input id={id} value={title} onChange={(e) => setTitle(e.target.value.slice(0, 200))} placeholder="What is Next for the WTO Dispute System" className={`${INPUT} font-heading text-[20px]`} />
        )}
      </Field>

      <Field label="Short description*" hint={`${summary.length} / ${ARTICLE_SUMMARY_MAX}`}>
        {(id) => (
          <textarea
            id={id}
            value={summary}
            onChange={(e) => setSummary(e.target.value.slice(0, ARTICLE_SUMMARY_MAX))}
            rows={2}
            placeholder="Shown in the list of posts."
            className={`${INPUT} resize-y`}
          />
        )}
      </Field>

      <div>
        <Field label="Topics" hint={`${tags.length} / ${MAX_ARTICLE_TAGS} · up to ${MAX_TAG_LENGTH} characters`}>
          {(id) => (
            <div className="mt-1 flex gap-3">
              <input
                id={id}
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value.slice(0, MAX_TAG_LENGTH))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                disabled={tagsFull}
                placeholder="e.g. WTO"
                className={`${INPUT} mt-0`}
              />
              <button type="button" onClick={addTag} disabled={tagsFull || !tagDraft.trim()} className={`${SMALL_BUTTON} shrink-0`}>
                + Add
              </button>
            </div>
          )}
        </Field>
        {tags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <li key={tag} className="inline-flex items-center gap-1 rounded-full border border-texto/25 py-0.5 pl-3 pr-1 font-ui text-[16px] text-texto">
                {tag}
                <button
                  type="button"
                  onClick={() => setTags(tags.filter((t) => t !== tag))}
                  aria-label={`Remove ${tag}`}
                  className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-texto/10"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Field label="Text of the post*" hint="Separate paragraphs with a blank line">
        {(id) => (
          <textarea
            id={id}
            value={body}
            onChange={(e) => setBody(e.target.value.slice(0, BODY_MAX))}
            rows={18}
            className={`${INPUT} resize-y leading-[1.6]`}
          />
        )}
      </Field>

      <fieldset>
        <legend className="font-ui text-[16px] text-texto">Visibility</legend>
        <div className="mt-2 flex flex-wrap gap-5">
          {(
            [
              ["draft", "Draft — only admins can see it"],
              ["published", "Published — visible to everyone"],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className="flex cursor-pointer items-center gap-2 font-serif font-light text-[16px] text-texto">
              <input type="radio" name="status" checked={status === value} onChange={() => setStatus(value)} className="accent-primario" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="font-ui text-[16px] text-rojo">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-texto/15 pt-6">
        {article ? (
          <button type="button" onClick={remove} disabled={pending} className="font-ui text-[16px] text-rojo hover:underline disabled:opacity-50">
            Delete post
          </button>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-primario px-7 py-2.5 font-ui text-[16px] text-white transition-colors hover:bg-primario-hover disabled:opacity-60"
        >
          {pending ? "Saving…" : article ? "Save changes" : status === "published" ? "Publish post" : "Save draft"}
        </button>
      </div>
    </form>
  );
}
