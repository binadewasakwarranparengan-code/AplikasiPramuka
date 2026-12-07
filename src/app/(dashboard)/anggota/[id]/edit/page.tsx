import { getSession } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import AnggotaForm from "@/components/ui/AnggotaForm";
import { db } from "@/lib/db";
import { anggotaDewasa, pangkalanGudep } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export default async function EditAnggotaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) return null;
  if (session.role === "viewer") redirect("/anggota");

  const { id } = await params;

  const result = await db
    .select()
    .from(anggotaDewasa)
    .where(eq(anggotaDewasa.id, parseInt(id)))
    .limit(1);

  if (!result.length) notFound();

  const anggota = result[0];

  // Operator hanya bisa edit data gudepnya sendiri
  if (session.role === "operator_gudep" && session.gudepId !== anggota.gudepId) {
    redirect("/anggota");
  }

  const gudeps = await db.select().from(pangkalanGudep).orderBy(pangkalanGudep.namaPangkalan);

  return (
    <DashboardLayout
      role={session.role}
      namaTampilan={session.namaTampilan}
      pageTitle="Edit Data Anggota"
    >
      <AnggotaForm
        mode="edit"
        anggota={anggota}
        gudeps={gudeps}
        role={session.role}
        defaultGudepId={session.gudepId}
      />
    </DashboardLayout>
  );
}
