import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { PrescriptionForm } from "@/components/doctor/PrescriptionForm";
import { mockPatientSummaries, mockPrescriptionGroups } from "@/data/mock";

// Matches ME_DOCTOR_ID in doctor/dashboard, doctor/appointments, and
// PrescriptionForm — the mock "logged in as" doctor.
const ME_DOCTOR_ID = "d1";

export default async function EditPrescriptionPage({
  params,
}: {
  params: Promise<{ id: string; prescriptionId: string }>;
}) {
  const { id, prescriptionId } = await params;
  const patient = mockPatientSummaries.find((p) => p.id === id);
  const group = mockPrescriptionGroups.find((g) => g.id === prescriptionId);
  if (!patient || !group) notFound();

  return (
    <AppShell role="doctor">
      <PrescriptionForm mode="edit" patientId={patient.id} doctorId={ME_DOCTOR_ID} group={group} />
    </AppShell>
  );
}
