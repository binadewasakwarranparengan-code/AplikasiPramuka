import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import UsersClient from "./UsersClient";
import { db } from "@/lib/db";
import { pangkalanGudep } from "@/lib/db/schema";

export default async function UsersPage() {
  const session = await getSession();
  if (!session) return null;
  if (session.role !== "admin_kwarran") redirect("/dashboard");

  const gudeps = await db.select().from(pangkalanGudep).orderBy(pangkalanGudep.namaPangkalan);

  return (
    <DashboardLayout
      role={session.role}
      namaTampilan={session.namaTampilan}
      pageTitle="Kelola Pengguna"
    >
      <UsersClient gudeps={gudeps} />
    </DashboardLayout>
  );
}
