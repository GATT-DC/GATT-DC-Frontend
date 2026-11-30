import type { Metadata } from "next";
import MemberShell from "@/components/member/MemberShell";
import NetworkingView from "@/components/networking/NetworkingView";
import { requireMember } from "@/lib/member";
import { getNetworkMembers } from "@/lib/session";

export const metadata: Metadata = {
  title: "Networking — GATT DC",
  description: "Meet other GATT DC members: search by name, organization or area of expertise.",
};

// Networking: directorio de miembros (solo quienes aceptaron mostrarse).
export default async function NetworkingPage() {
  const { name, isAdmin, profile } = await requireMember("/networking");
  const members = await getNetworkMembers();

  return (
    <MemberShell name={name} current="/networking" isAdmin={isAdmin}>
      <NetworkingView members={members} myAreas={profile.expertiseAreas ?? []} />
    </MemberShell>
  );
}
