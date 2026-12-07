import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import AnggotaForm from "@/components/ui/AnggotaForm";
import { db } from "@/lib/db";
import { pangkalanGudep } from "@/lib/db/schema";

export default async function TambahAnggotaPage() {
  const session = await getSession();
  if (!session) return null;
  if (session.role === "viewer") redirect("/anggota");

  const gudeps = await db.select().from(pangkalanGudep).orderBy(pangkalanGudep.namaPangkalan);

  return (
    <DashboardLayout
      role={session.role}
      namaTampilan={session.namaTampilan}
      pageTitle="Tambah Anggota Dewasa"
    >
      <AnggotaForm
        mode="tambah"
        gudeps={gudeps}
        role={session.role}
        defaultGudepId={session.gudepId}
      />
    </DashboardLayout>
  );
}
