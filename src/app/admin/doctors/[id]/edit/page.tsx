import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { DoctorForm } from "@/components/admin/DoctorForm";
import { mockDoctors } from "@/data/mock";

export default async function EditDoctorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doctor = mockDoctors.find((d) => d.id === id);
  if (!doctor) notFound();

  return (
    <AppShell role="admin">
      <DoctorForm mode="edit" doctor={doctor} />
    </AppShell>
  );
}
