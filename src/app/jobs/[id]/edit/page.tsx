import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JobEditor from "@/components/jobs/JobEditor";
import JobEditorShell from "@/components/jobs/JobEditorShell";
import { requireAdmin } from "@/lib/admin";
import { getJob } from "@/lib/session";

export const metadata: Metadata = {
  title: "Edit job — GATT DC",
};

// Editar una oferta del Job Board. Solo admins.
export default async function EditJobPage({ params }: PageProps<"/jobs/[id]/edit">) {
  const { id } = await params;
  const { name } = await requireAdmin(`/jobs/${id}/edit`);
  const job = await getJob(id);
  if (!job) notFound();
  return (
    <JobEditorShell name={name} verb="Edit">
      <JobEditor job={job} />
    </JobEditorShell>
  );
}
