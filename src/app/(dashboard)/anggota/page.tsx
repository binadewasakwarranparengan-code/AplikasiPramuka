import { getSession } from "@/lib/auth";
import DashboardLayout from "@/components/layout/DashboardLayout";
import AnggotaClient from "./AnggotaClient";
import { db } from "@/lib/db";
import { pangkalanGudep } from "@/lib/db/schema";

export default async function AnggotaPage() {
  const session = await getSession();
  if (!session) return null;

  const gudeps = await db.select().from(pangkalanGudep).orderBy(pangkalanGudep.namaPangkalan);

  return (
    <DashboardLayout
      role={session.role}
      namaTampilan={session.namaTampilan}
      pageTitle="Data Anggota Dewasa"
    >
      <AnggotaClient
        role={session.role}
        gudepId={session.gudepId}
        gudeps={gudeps}
      />
    </DashboardLayout>
  );
}
