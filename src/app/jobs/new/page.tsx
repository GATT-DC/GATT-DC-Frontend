import type { Metadata } from "next";
import JobEditor from "@/components/jobs/JobEditor";
import JobEditorShell from "@/components/jobs/JobEditorShell";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "New job — GATT DC",
};

// Publicar una oferta en el Job Board. Solo admins.
export default async function NewJobPage() {
  const { name } = await requireAdmin("/jobs/new");
  return (
    <JobEditorShell name={name} verb="New">
      <JobEditor />
    </JobEditorShell>
  );
}
