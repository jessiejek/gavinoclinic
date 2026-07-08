"use client";

import { use, useState } from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { mockPatientSummaries, mockBookings, mockConsultations } from "@/data/mock";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "bookings", label: "Bookings" },
  { id: "records", label: "Medical Records" },
];

// Stitch patient_detail_admin — full identity editable, unlike Staff's
// limited view, per admin.md §10.
export default function AdminPatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const patient = mockPatientSummaries.find((p) => p.id === id);
  const [tab, setTab] = useState("overview");
  const [editOpen, setEditOpen] = useState(false);

  if (!patient) notFound();

  return (
    <AppShell role="admin">
      <div className="mx-auto max-w-[44rem] space-y-lg">
        <Card className="flex flex-wrap items-center justify-between gap-md">
          <div>
            <h1 className="text-headline-md text-on-surface">{patient.fullName}</h1>
            <p className="text-label-md text-on-surface-variant">{patient.patientCode}</p>
          </div>
          <Button variant="secondary" onClick={() => setEditOpen(true)}>Edit Patient</Button>
        </Card>

        <Card>
          <Tabs tabs={TABS} activeId={tab} onChange={setTab} className="mb-lg" />
          {tab === "overview" && (
            <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
              <Info label="Sex" value={patient.sex} />
              <Info label="Date of Birth" value={patient.dateOfBirth} />
              <Info label="Contact Number" value={patient.contactNumber} />
              <Info label="Email" value={patient.email} />
            </div>
          )}
          {tab === "bookings" && (
            <div className="space-y-sm">
              {mockBookings.filter((b) => b.patientId === patient.id).map((b) => (
                <div key={b.id} className="rounded-lg border border-outline-variant p-md text-body-md">
                  {b.doctorName} — {b.appointmentDate} ({b.status})
                </div>
              ))}
            </div>
          )}
          {tab === "records" && (
            <div className="space-y-sm">
              {mockConsultations.filter((c) => c.patientId === patient.id).map((c) => (
                <div key={c.id} className="rounded-lg border border-outline-variant p-md text-body-md text-on-surface-variant">
                  {c.appointmentDate} — {c.chiefComplaint}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Patient"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={() => setEditOpen(false)}>Save</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
          <input defaultValue={patient.fullName} className="rounded-lg border border-outline-variant px-md py-sm" />
          <input defaultValue={patient.dateOfBirth} className="rounded-lg border border-outline-variant px-md py-sm" />
          <input defaultValue={patient.contactNumber} className="rounded-lg border border-outline-variant px-md py-sm" />
          <input defaultValue={patient.email} className="rounded-lg border border-outline-variant px-md py-sm" />
        </div>
      </Modal>
    </AppShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-label-sm text-on-surface-variant">{label}</p>
      <p className="text-body-md text-on-surface">{value}</p>
    </div>
  );
}
