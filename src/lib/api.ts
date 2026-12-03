// Llamadas desde el navegador a la API de Nest (/api/v1/*), a traves del
// proxy de next.config.ts, asi que viajan con la cookie de sesion.

export type ProfileInput = {
  firstName: string;
  lastName: string;
  linkedinUrl: string;
  position: string;
  organization: string;
  // Opcional, en formato internacional (+12025550123). Se guarda sin
  // verificar; se verifica despues desde la cuenta.
  phoneNumber?: string;
  // "YYYY-MM-DD"
  memberSince: string;
  termsAccepted: boolean;
  newsletterOptIn: boolean;
  networkingVisible: boolean;
};

export type Profile = Omit<ProfileInput, "termsAccepted" | "phoneNumber"> & {
  id: string;
  phoneNumber: string | null;
  // Ciudad y estado, p. ej. "Washington, DC".
  location: string | null;
  biography: string | null;
  // Ruta relativa de la foto en S3 (no la URL completa).
  photoUrl: string | null;
  isBoardMember: boolean;
  // Areas de experiencia (se ven en Networking).
  expertiseAreas: string[];
  membershipType?: { id: string; name: string };
  userId: string;
  termsAcceptedAt: string;
  createdAt: string;
  updatedAt: string;
};

// Lo que el miembro puede editar desde "My profile". null borra el campo.
export type ProfileUpdate = {
  firstName: string;
  lastName: string;
  linkedinUrl: string;
  position: string;
  organization: string;
  phoneNumber: string | null;
  location: string | null;
  biography: string | null;
  // Sin enviar, no cambian.
  expertiseAreas?: string[];
  networkingVisible?: boolean;
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const GENERIC_ERROR = "Something went wrong. Please try again.";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/v1${path}`, {
      ...init,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError(0, "We couldn't reach the server. Check your connection and try again.");
  }
  const text = await response.text();
  const body = text ? JSON.parse(text) : undefined;
  if (!response.ok) {
    // Nest devuelve { message } con un texto o, si falla la validacion, una
    // lista de textos.
    const message = Array.isArray(body?.message) ? body.message[0] : body?.message;
    throw new ApiError(response.status, response.status >= 500 ? GENERIC_ERROR : message ?? GENERIC_ERROR);
  }
  return body as T;
}

export function register(data: { email: string; password: string; profile: ProfileInput }) {
  return request<void>("/registrations", { method: "POST", body: JSON.stringify(data) });
}

export function updateMyProfile(changes: ProfileUpdate) {
  return request<Profile>("/profiles/me", { method: "PUT", body: JSON.stringify(changes) });
}

export function createProfile(profile: ProfileInput) {
  return request<Profile>("/profiles", { method: "POST", body: JSON.stringify(profile) });
}

// ---- Blogs ----

export type BlogStatus = "draft" | "published";

// Seccion de texto: subtitulo y parrafos (separados por lineas en blanco).
export type BlogSection = { title: string; body: string };

// Tarjeta de "Our Panelists".
export type Panelist = {
  name: string;
  // Ruta relativa de la foto en S3, o null para el marcador de posicion.
  imageUrl: string | null;
  linkedinUrl: string | null;
};

// Lo que envia el editor. Los textos vacios van como null.
export type BlogPostInput = {
  title: string;
  // Admite *palabras* en cursiva.
  subtitle: string | null;
  eyebrow: string | null;
  metaLabel: string | null;
  authorName: string | null;
  summary: string | null;
  coverImageUrl: string | null;
  heroImageUrls: string[];
  status: BlogStatus;
  sections: BlogSection[];
  // Seccion "Our Panelists"; vacia = no se muestra.
  panelists: Panelist[];
  // Cuantas secciones de texto van antes de "Our Panelists".
  panelistsPosition: number;
};

export type BlogPost = BlogPostInput & {
  id: string;
  slug: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export function createBlogPost(post: BlogPostInput) {
  return request<BlogPost>("/blog-posts", { method: "POST", body: JSON.stringify(post) });
}

export function updateBlogPost(id: string, post: BlogPostInput) {
  return request<BlogPost>(`/blog-posts/${id}`, { method: "PUT", body: JSON.stringify(post) });
}

export function deleteBlogPost(id: string) {
  return request<void>(`/blog-posts/${id}`, { method: "DELETE" });
}

// ---- Panel de admin: usuarios ----

export type MembershipType = {
  id: string;
  name: string;
  // Monto que corresponde al tipo, "1500.00".
  annualContribution: string;
  sortOrder: number;
  isDefault: boolean;
  isActive: boolean;
};

export type ContributionSource = "gofundme" | "paypal" | "stripe" | "manual";

export type Contribution = {
  id: string;
  amount: string;
  currency: string;
  // "YYYY-MM-DD"
  paidAt: string;
  source: ContributionSource;
  externalReference: string | null;
  notes: string | null;
  recordedBy: { id: string; name: string } | null;
  createdAt: string;
};

export type ContributionInput = {
  amount: string;
  paidAt: string;
  source: ContributionSource;
  externalReference: string | null;
  notes: string | null;
};

// Fila del listado de usuarios.
export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  // Foto de Google o LinkedIn.
  image: string | null;
  // Foto que subio el miembro (ruta en S3); tiene prioridad.
  photoUrl: string | null;
  emailVerified: boolean;
  isAdmin: boolean;
  isSuspended: boolean;
  createdAt: string;
  profileId: string | null;
  organization: string | null;
  isBoardMember: boolean;
  membershipType: { id: string; name: string } | null;
  totalContributed: string;
};

export type AdminUserPage = { items: AdminUserRow[]; total: number; page: number; pageSize: number };

export type AdminUserDetail = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  emailVerified: boolean;
  isAdmin: boolean;
  isSuspended: boolean;
  createdAt: string;
  // null si todavia no completo su perfil.
  profile: Profile | null;
  contributions: Contribution[];
  totalContributed: string;
};

export type AdminUserAccess = { isAdmin?: boolean; isBoardMember?: boolean; isSuspended?: boolean };

const adminUser = (id: string) => `/admin/users/${encodeURIComponent(id)}`;

export function updateAdminUserProfile(id: string, changes: ProfileUpdate) {
  return request<AdminUserDetail>(`${adminUser(id)}/profile`, { method: "PUT", body: JSON.stringify(changes) });
}

export function setAdminUserMembershipType(id: string, membershipTypeId: string) {
  return request<AdminUserDetail>(`${adminUser(id)}/membership-type`, {
    method: "PUT",
    body: JSON.stringify({ membershipTypeId }),
  });
}

export function setAdminUserAccess(id: string, access: AdminUserAccess) {
  return request<AdminUserDetail>(`${adminUser(id)}/access`, { method: "PUT", body: JSON.stringify(access) });
}

export function addAdminContribution(id: string, contribution: ContributionInput) {
  return request<AdminUserDetail>(`${adminUser(id)}/contributions`, { method: "POST", body: JSON.stringify(contribution) });
}

export function updateAdminContribution(id: string, contributionId: string, contribution: ContributionInput) {
  return request<AdminUserDetail>(`${adminUser(id)}/contributions/${encodeURIComponent(contributionId)}`, {
    method: "PUT",
    body: JSON.stringify(contribution),
  });
}

export function deleteAdminContribution(id: string, contributionId: string) {
  return request<AdminUserDetail>(`${adminUser(id)}/contributions/${encodeURIComponent(contributionId)}`, { method: "DELETE" });
}

// ---- Eventos ----

export type EventStatus = "draft" | "published" | "cancelled";

// Lo que envia el editor de eventos. Fechas como ISO con zona.
export type EventInput = {
  // Admite *palabras* en cursiva.
  name: string;
  description: string;
  venueName: string | null;
  location: string | null;
  meetingUrl: string | null;
  startsAt: string;
  endsAt: string | null;
  capacity: number | null;
  // Ruta relativa en S3 de la foto de cabecera.
  imageUrl: string | null;
  status: EventStatus;
};

export type GattEvent = Omit<EventInput, "meetingUrl"> & {
  id: string;
  slug: string;
  // Solo llega para inscritos y admins.
  meetingUrl: string | null;
  isOnline: boolean;
  registeredCount: number;
  spotsLeft: number | null;
  isRegistered: boolean;
  // Id de la inscripcion de quien mira (para su pase con QR).
  registrationId: string | null;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
};

// Pase que abre el QR: de quien es y si sigue vigente.
export type EventTicket = { holderName: string; status: "registered" | "cancelled"; registeredAt: string };

export type EventAttendee = { userId: string; name: string; email: string; registeredAt: string };

export function createEvent(event: EventInput) {
  return request<GattEvent>("/events", { method: "POST", body: JSON.stringify(event) });
}

export function updateEvent(id: string, event: EventInput) {
  return request<GattEvent>(`/events/${id}`, { method: "PUT", body: JSON.stringify(event) });
}

export function deleteEvent(id: string) {
  return request<void>(`/events/${id}`, { method: "DELETE" });
}

export function registerForEvent(id: string) {
  return request<void>(`/events/${id}/registration`, { method: "PUT" });
}

export function cancelEventRegistration(id: string) {
  return request<void>(`/events/${id}/registration`, { method: "DELETE" });
}

export function setEventFavorite(id: string, favorite: boolean) {
  return request<void>(`/events/${id}/favorite`, { method: favorite ? "PUT" : "DELETE" });
}

// ---- Correos ----

export type EmailTemplateInfo = { name: string; subject: string; description: string };

// Invitacion por correo a un evento (solo admins).
export function sendEventInvitations(id: string, emails: string[], message: string | null) {
  return request<{ sent: number }>(`/events/${id}/invitations`, {
    method: "POST",
    body: JSON.stringify({ emails, message }),
  });
}

// Vista previa de una plantilla (la sirve el backend como HTML).
export function emailPreviewUrl(name: string, params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  return `/api/v1/admin/email-templates/${name}/preview${query ? `?${query}` : ""}`;
}

// ---- Contenido de la landing ----

export type LandingContent = {
  // url: link de la campaña de GoFundMe del año (null si no hay).
  fundraiser: { raised: string; goal: string; remaining: string; progress: number; url: string | null };
  testimonials: { id: string; position: number; quote: string; authorName: string; photoUrl: string | null }[];
};

export type TestimonialInput = { quote: string; authorName: string; photoUrl: string | null };

// Suma de todos los aportes registrados (para "Raised so far").
export function getContributionsTotal() {
  return request<{ total: string; count: number }>("/admin/landing/contributions-total");
}

export function updateFundraiser(raised: string, goal: string, url: string | null) {
  return request<LandingContent>("/admin/landing/fundraiser", { method: "PUT", body: JSON.stringify({ raised, goal, url }) });
}

export function updateTestimonials(testimonials: TestimonialInput[]) {
  return request<LandingContent>("/admin/landing/testimonials", { method: "PUT", body: JSON.stringify({ testimonials }) });
}

// ---- Job Board ----

export type JobCategory = "law-compliance" | "business-operations" | "policy-research";
export type JobWorkplace = "on-site" | "hybrid" | "remote";
export type JobStatus = "draft" | "published";

// Lo que envia el editor de ofertas. Salarios anuales en USD.
export type JobInput = {
  title: string;
  organization: string;
  // Ruta relativa en S3 del logo de la organizacion.
  logoUrl: string | null;
  category: JobCategory;
  location: string;
  workplace: JobWorkplace;
  salaryMin: number | null;
  salaryMax: number | null;
  // Enlace de la oferta (a donde lleva "Apply Now").
  applyUrl: string;
  status: JobStatus;
};

export type Job = JobInput & { id: string; isSaved: boolean; createdAt: string; updatedAt: string };

export type JobCategoryCount = { category: JobCategory; count: number };

export function createJob(job: JobInput) {
  return request<Job>("/jobs", { method: "POST", body: JSON.stringify(job) });
}

export function updateJob(id: string, job: JobInput) {
  return request<Job>(`/jobs/${id}`, { method: "PUT", body: JSON.stringify(job) });
}

export function deleteJob(id: string) {
  return request<void>(`/jobs/${id}`, { method: "DELETE" });
}

export function setJobSaved(id: string, saved: boolean) {
  return request<void>(`/jobs/${id}/saved`, { method: saved ? "PUT" : "DELETE" });
}

// Oferta que un miembro comparte con GATT DC ("Share an Opportunity"). No
// se publica: llega por correo y un admin la revisa.
export type JobSubmissionInput = {
  title: string;
  organization: string;
  location: string;
  workplace: JobWorkplace;
  // Texto libre, p. ej. "$95k - 110k".
  salary: string | null;
  applyUrl: string;
  notes: string | null;
};

export function submitJobOpening(submission: JobSubmissionInput) {
  return request<void>("/jobs/submissions", { method: "POST", body: JSON.stringify(submission) });
}

// ---- Subida de imagenes a S3 ----

export type UploadPurpose = "event" | "blog" | "job" | "landing" | "board" | "profile";

const UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_UPLOAD_MB = 5;

type PresignedUpload = { url: string; fields: Record<string, string>; path: string };

// Sube una imagen directo al bucket: el backend firma el permiso (tipo y
// tamaño maximo) y el navegador envia el archivo a S3. Devuelve la ruta que
// se guarda (p. ej. events/2026/<id>.jpg).
export async function uploadImage(file: File, purpose: UploadPurpose): Promise<string> {
  if (!UPLOAD_TYPES.includes(file.type)) throw new ApiError(400, "The image must be a JPG, PNG or WebP file.");
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) throw new ApiError(400, `The image must be ${MAX_UPLOAD_MB} MB or smaller.`);
  const upload = await request<PresignedUpload>("/uploads", {
    method: "POST",
    body: JSON.stringify({ purpose, contentType: file.type, size: file.size }),
  });
  const form = new FormData();
  for (const [name, value] of Object.entries(upload.fields)) form.append(name, value);
  form.append("file", file);
  let response: Response;
  try {
    response = await fetch(upload.url, { method: "POST", body: form });
  } catch {
    throw new ApiError(0, "We couldn't upload the image. Check your connection and try again.");
  }
  if (!response.ok) throw new ApiError(response.status, "The image couldn't be uploaded. Try another file.");
  return upload.path;
}

// Foto del propio perfil (ya subida), o null para quitarla.
export function updateMyPhoto(photoUrl: string | null) {
  return request<Profile>("/profiles/me/photo", { method: "PUT", body: JSON.stringify({ photoUrl }) });
}

// ---- The GATT DC Board ----

export type BoardGroup = "board" | "advisor" | "past";
export type BoardFrame = "morado" | "rojo" | "azul" | "amarillo" | "naranja" | "verde" | "blanco";
export type BoardDecoration = "pin" | "clip";

export type BoardEducation = { school: string; degrees: string[]; logoUrl: string | null };

// Perfil que se abre al tocar la tarjeta. Las imagenes son rutas en S3 o en
// /public (empiezan con "/").
export type BoardProfile = {
  title: string;
  position: string;
  organizationName: string;
  organizationCaption: string | null;
  organizationLogoUrl: string | null;
  email: string | null;
  background: string[];
  expertise: string[];
  education: BoardEducation[];
  beyondTheOffice: string | null;
  moreAbout: string | null;
};

export type BoardMemberInput = {
  group: BoardGroup;
  // Solo juntas anteriores, p. ej. "2020-2025".
  period: string | null;
  name: string;
  role: string;
  photoUrl: string | null;
  linkedinUrl: string | null;
  frameColor: BoardFrame;
  decoration: BoardDecoration | null;
  profile: BoardProfile | null;
  isVisible: boolean;
};

export type BoardMember = BoardMemberInput & { id: string; sortOrder: number; createdAt: string; updatedAt: string };

export function createBoardMember(member: BoardMemberInput) {
  return request<BoardMember>("/admin/board-members", { method: "POST", body: JSON.stringify(member) });
}

export function updateBoardMember(id: string, member: BoardMemberInput) {
  return request<BoardMember>(`/admin/board-members/${id}`, { method: "PUT", body: JSON.stringify(member) });
}

export function deleteBoardMember(id: string) {
  return request<void>(`/admin/board-members/${id}`, { method: "DELETE" });
}

// Nuevo orden de un grupo (ids de arriba hacia abajo).
export function reorderBoardMembers(ids: string[]) {
  return request<BoardMember[]>("/admin/board-members/order", { method: "PUT", body: JSON.stringify({ ids }) });
}

// ---- Networking ----

// Limites de las areas de experiencia (iguales a los del backend).
export const MAX_EXPERTISE_AREAS = 10;
export const MAX_EXPERTISE_LENGTH = 40;

// Un miembro en el directorio de Networking.
export type NetworkMember = {
  id: string;
  firstName: string;
  lastName: string;
  position: string;
  organization: string;
  location: string | null;
  // Foto propia (ruta en S3) o la de Google o LinkedIn.
  photoUrl: string | null;
  image: string | null;
  isBoardMember: boolean;
  memberSince: string;
  expertiseAreas: string[];
  // Se unio hace poco ("Meet New People").
  isNew: boolean;
  // Eventos a los que ambos se inscribieron ("Reconnect After an Event").
  sharedEvents: number;
  // Areas en comun con quien mira ("Find People in Your Field").
  sharedAreas: string[];
};

export type NetworkMemberDetail = NetworkMember & {
  email: string;
  linkedinUrl: string;
  biography: string | null;
  // isPast: ya ocurrio (ambos asistieron); si no, ambos estan inscritos.
  eventsInCommon: { slug: string; name: string; startsAt: string; isPast: boolean }[];
};

export function getNetworkMember(id: string) {
  return request<NetworkMemberDetail>(`/networking/members/${id}`);
}

// ---- Blog Posts ----

export const MAX_ARTICLE_TAGS = 8;
export const MAX_TAG_LENGTH = 30;
export const ARTICLE_SUMMARY_MAX = 300;

export type ArticleStatus = "draft" | "published";

// Post de "Blog Posts" (distinto de los blogs de eventos).
export type Article = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  // Ruta en S3 o de /public.
  imageUrl: string | null;
  tags: string[];
  status: ArticleStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ArticlePage = { items: Article[]; total: number; page: number; pageSize: number };

export type ArticleInput = Pick<Article, "title" | "summary" | "body" | "imageUrl" | "tags" | "status">;

export function createArticle(data: ArticleInput) {
  return request<Article>("/articles", { method: "POST", body: JSON.stringify(data) });
}

export function updateArticle(id: string, data: ArticleInput) {
  return request<Article>(`/articles/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteArticle(id: string) {
  return request<void>(`/articles/${id}`, { method: "DELETE" });
}

// Suscripcion al blog: desde la pagina (con nombre) o el footer (solo correo).
export function subscribeToBlog(data: { email: string; firstName?: string; lastName?: string; source: "blog" | "footer" }) {
  return request<void>("/blog-subscribers", { method: "POST", body: JSON.stringify(data) });
}

export type BlogSubscriber = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  source: "blog" | "footer";
  createdAt: string;
};

export function deleteBlogSubscriber(id: string) {
  return request<void>(`/admin/blog-subscribers/${id}`, { method: "DELETE" });
}
