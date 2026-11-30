import { cookies } from "next/headers";
import type { AdminUserDetail, AdminUserPage, BoardMember, BlogPost, EmailTemplateInfo, EventAttendee, EventTicket, GattEvent, Job, JobCategoryCount, LandingContent, MembershipType, NetworkMember, Profile, Article, ArticlePage, BlogSubscriber } from "@/lib/api";
import { BACKEND_URL } from "@/lib/backend";

// Lectura de la sesion desde componentes de servidor: se le pregunta al
// backend reenviando las cookies de la peticion.

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  // Telefono verificado con el que puede entrar por SMS.
  phoneNumber?: string | null;
  phoneNumberVerified?: boolean | null;
  // Solo los admins crean y editan blogs.
  isAdmin?: boolean;
};

async function backendGet(path: string): Promise<Response> {
  const cookieHeader = (await cookies()).toString();
  return fetch(`${BACKEND_URL}${path}`, {
    headers: { cookie: cookieHeader },
    cache: "no-store",
  });
}

// Usuario con sesion iniciada, o null si no hay sesion.
export async function getSessionUser(): Promise<SessionUser | null> {
  const response = await backendGet("/api/auth/get-session");
  if (!response.ok) return null;
  const session = (await response.json()) as { user: SessionUser } | null;
  return session?.user ?? null;
}

// Perfil del usuario con sesion, o null si todavia no lo completo.
export async function getMyProfile(): Promise<Profile | null> {
  const response = await backendGet("/api/v1/profiles/me");
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Could not load the profile (${response.status})`);
  return (await response.json()) as Profile;
}

// Blogs del area de miembros. Los admins reciben tambien los borradores.
export async function getBlogPosts(): Promise<BlogPost[]> {
  const response = await backendGet("/api/v1/blog-posts");
  if (!response.ok) throw new Error(`Could not load the blog posts (${response.status})`);
  return (await response.json()) as BlogPost[];
}

// Un blog por su slug, o null si no existe (o es un borrador y no es admin).
export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const response = await backendGet(`/api/v1/blog-posts/${encodeURIComponent(slug)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Could not load the blog post (${response.status})`);
  return (await response.json()) as BlogPost;
}

// ---- Panel de admin ----

// Listado de usuarios con los filtros de la URL (search, membershipTypeId,
// role, status, sort, page).
export async function getAdminUsers(filters: Record<string, string>): Promise<AdminUserPage> {
  const query = new URLSearchParams(filters).toString();
  const response = await backendGet(`/api/v1/admin/users${query ? `?${query}` : ""}`);
  if (!response.ok) throw new Error(`Could not load the users (${response.status})`);
  return (await response.json()) as AdminUserPage;
}

// Un usuario con su perfil y aportes, o null si no existe.
export async function getAdminUser(id: string): Promise<AdminUserDetail | null> {
  const response = await backendGet(`/api/v1/admin/users/${encodeURIComponent(id)}`);
  if (response.status === 404 || response.status === 400) return null;
  if (!response.ok) throw new Error(`Could not load the user (${response.status})`);
  return (await response.json()) as AdminUserDetail;
}

export async function getMembershipTypes(): Promise<MembershipType[]> {
  const response = await backendGet("/api/v1/admin/membership-types");
  if (!response.ok) throw new Error(`Could not load the membership types (${response.status})`);
  return (await response.json()) as MembershipType[];
}

// ---- Eventos ----

// Listado de eventos (scope=upcoming|past, mine=registered|favorites,
// includeDrafts=true para admins, limit). Con la sesion, cada evento dice si
// ya se inscribio o lo marco como favorito.
export async function getEvents(filters: Record<string, string> = {}): Promise<GattEvent[]> {
  const query = new URLSearchParams(filters).toString();
  const response = await backendGet(`/api/v1/events${query ? `?${query}` : ""}`);
  if (!response.ok) throw new Error(`Could not load the events (${response.status})`);
  return (await response.json()) as GattEvent[];
}

// Un evento por su slug, o null si no existe (o es un borrador y no es admin).
export async function getEvent(slug: string): Promise<GattEvent | null> {
  const response = await backendGet(`/api/v1/events/${encodeURIComponent(slug)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Could not load the event (${response.status})`);
  return (await response.json()) as GattEvent;
}

// Pase de un inscrito (lo que abre el QR), o null si no es valido.
export async function getEventTicket(slug: string, registrationId: string): Promise<EventTicket | null> {
  if (!/^[0-9a-f-]{36}$/i.test(registrationId)) return null;
  const response = await backendGet(`/api/v1/events/${encodeURIComponent(slug)}/tickets/${registrationId}`);
  if (!response.ok) return null;
  return (await response.json()) as EventTicket;
}

// Inscritos de un evento (solo admins).
export async function getEventAttendees(id: string): Promise<EventAttendee[]> {
  const response = await backendGet(`/api/v1/events/${encodeURIComponent(id)}/registrations`);
  if (!response.ok) throw new Error(`Could not load the registrations (${response.status})`);
  return (await response.json()) as EventAttendee[];
}

// Plantillas de correo (solo admins).
export async function getEmailTemplates(): Promise<EmailTemplateInfo[]> {
  const response = await backendGet("/api/v1/admin/email-templates");
  if (!response.ok) throw new Error(`Could not load the email templates (${response.status})`);
  return (await response.json()) as EmailTemplateInfo[];
}

// Contenido editable del inicio, sin cache (para el panel de admin).
export async function getLandingAdminContent(): Promise<LandingContent> {
  const response = await backendGet("/api/v1/landing");
  if (!response.ok) throw new Error(`Could not load the landing content (${response.status})`);
  return (await response.json()) as LandingContent;
}

// ---- Job Board ----

// Ofertas del Job Board (category, search, mine=saved, includeDrafts=true
// para admins, limit). Cada una dice si el miembro la guardo.
export async function getJobs(filters: Record<string, string> = {}): Promise<Job[]> {
  const query = new URLSearchParams(filters).toString();
  const response = await backendGet(`/api/v1/jobs${query ? `?${query}` : ""}`);
  if (!response.ok) throw new Error(`Could not load the jobs (${response.status})`);
  return (await response.json()) as Job[];
}

// Ofertas publicadas por categoria.
export async function getJobCategories(): Promise<JobCategoryCount[]> {
  const response = await backendGet("/api/v1/jobs/categories");
  if (!response.ok) throw new Error(`Could not load the job categories (${response.status})`);
  return (await response.json()) as JobCategoryCount[];
}

// Una oferta por id, o null si no existe (o es un borrador y no es admin).
export async function getJob(id: string): Promise<Job | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const response = await backendGet(`/api/v1/jobs/${id}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Could not load the job (${response.status})`);
  return (await response.json()) as Job;
}

// Todos los integrantes del Board, tambien los ocultos (solo admins).
export async function getAdminBoardMembers(): Promise<BoardMember[]> {
  const response = await backendGet("/api/v1/admin/board-members");
  if (!response.ok) throw new Error(`Could not load the board (${response.status})`);
  return (await response.json()) as BoardMember[];
}

// Directorio de Networking (miembros que aceptaron mostrarse).
export async function getNetworkMembers(): Promise<NetworkMember[]> {
  const response = await backendGet("/api/v1/networking/members");
  if (!response.ok) throw new Error(`Could not load the members (${response.status})`);
  return (await response.json()) as NetworkMember[];
}

// ---- Blog Posts ----
// Con la cookie: los admins ven tambien los borradores.

export async function getArticles(params: { tag?: string; page?: number; includeDrafts?: boolean } = {}): Promise<ArticlePage> {
  const query = new URLSearchParams();
  if (params.tag) query.set("tag", params.tag);
  if (params.page && params.page > 1) query.set("page", String(params.page));
  if (params.includeDrafts) query.set("includeDrafts", "true");
  const response = await backendGet(`/api/v1/articles${query.size ? `?${query}` : ""}`);
  if (!response.ok) throw new Error(`Could not load the posts (${response.status})`);
  return (await response.json()) as ArticlePage;
}

export async function getArticleTags(): Promise<{ tag: string; count: number }[]> {
  const response = await backendGet("/api/v1/articles/tags");
  if (!response.ok) return [];
  return (await response.json()) as { tag: string; count: number }[];
}

// null si no existe (o es un borrador y quien mira no es admin).
export async function getArticle(slug: string): Promise<Article | null> {
  const response = await backendGet(`/api/v1/articles/${encodeURIComponent(slug)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Could not load the post (${response.status})`);
  return (await response.json()) as Article;
}

export async function getBlogSubscribers(): Promise<BlogSubscriber[]> {
  const response = await backendGet("/api/v1/admin/blog-subscribers");
  if (!response.ok) throw new Error(`Could not load the subscribers (${response.status})`);
  return (await response.json()) as BlogSubscriber[];
}
