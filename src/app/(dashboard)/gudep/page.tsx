import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import GudepClient from "./GudepClient";

export default async function GudepPage() {
  const session = await getSession();
  if (!session) return null;
  if (session.role === "operator_gudep") redirect("/dashboard");

  return (
    <DashboardLayout
      role={session.role}
      namaTampilan={session.namaTampilan}
      pageTitle="Manajemen Gugus Depan"
    >
      <GudepClient role={session.role} />
    </DashboardLayout>
  );
}
