import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { PrescriptionForm } from "@/components/doctor/PrescriptionForm";
import { mockPatientSummaries, mockPrescriptionGroups } from "@/data/mock";

// Matches ME_DOCTOR_ID in doctor/dashboard, doctor/appointments, and
// PrescriptionForm — the mock "logged in as" doctor.
const ME_DOCTOR_ID = "d1";

export default async function CreatePrescriptionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ bookingId?: string; copyFrom?: string }>;
}) {
  const { id } = await params;
  const { bookingId, copyFrom } = await searchParams;
  const patient = mockPatientSummaries.find((p) => p.id === id);
  if (!patient) notFound();

  const copyFromGroup = copyFrom ? mockPrescriptionGroups.find((g) => g.id === copyFrom) : undefined;

  return (
    <AppShell role="doctor">
      <PrescriptionForm mode="create" patientId={patient.id} doctorId={ME_DOCTOR_ID} bookingId={bookingId} copyFromGroup={copyFromGroup} />
    </AppShell>
  );
}
