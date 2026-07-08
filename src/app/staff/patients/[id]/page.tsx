"use client";

import { use, useState } from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { mockPatientSummaries, mockBookings, mockConsultations } from "@/data/mock";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "bookings", label: "Bookings" },
  { id: "records", label: "Medical Records" },
];

// Stitch patient_detail_staff_view — 3 tabs per Staff.md §7.
export default function StaffPatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const patient = mockPatientSummaries.find((p) => p.id === id);
  const [tab, setTab] = useState("overview");
  const [creatingAccount, setCreatingAccount] = useState(false);

  if (!patient) notFound();

  return (
    <AppShell role="staff">
      <div className="mx-auto max-w-[44rem] space-y-lg">
        <Card>
          <h1 className="text-headline-md text-on-surface">{patient.fullName}</h1>
          <p className="text-label-md text-on-surface-variant">{patient.patientCode}</p>
        </Card>

        <Card>
          <Tabs tabs={TABS} activeId={tab} onChange={setTab} className="mb-lg" />

          {tab === "overview" && (
            <div className="space-y-lg">
              <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
                <Info label="Sex" value={patient.sex} />
                <Info label="Date of Birth" value={patient.dateOfBirth} />
                <Info label="Contact Number" value={patient.contactNumber} />
                <Info label="Email" value={patient.email} />
              </div>
              {patient.accountStatus === "NoAccount" ? (
                <>
                  {!creatingAccount ? (
                    <Button variant="secondary" onClick={() => setCreatingAccount(true)}>
                      Create Portal Account
                    </Button>
                  ) : (
                    <div className="space-y-md rounded-lg border border-outline-variant p-md">
                      <input placeholder="Email*" className="w-full rounded-lg border border-outline-variant px-md py-sm" />
                      <input placeholder="Temporary Password*" type="password" className="w-full rounded-lg border border-outline-variant px-md py-sm" />
                      <input placeholder="Confirm*" type="password" className="w-full rounded-lg border border-outline-variant px-md py-sm" />
                      <Button onClick={() => setCreatingAccount(false)}>Create Account</Button>
                    </div>
                  )}
                </>
              ) : (
                <p className="rounded-lg bg-surface-container-low px-md py-sm text-label-md text-on-surface-variant">
                  Portal account: {patient.accountStatus === "LinkedAccount" ? "created" : "pending"}
                </p>
              )}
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
              <p className="mb-sm inline-block rounded-full bg-surface-container-high px-sm py-xs text-label-sm text-on-surface-variant">
                Read-only
              </p>
              {mockConsultations.filter((c) => c.patientId === patient.id).map((c) => (
                <div key={c.id} className="rounded-lg border border-outline-variant p-md text-body-md text-on-surface-variant">
                  <p><strong>{c.appointmentDate}</strong> — {c.chiefComplaint}</p>
                  <p>{c.diagnoses.map((d) => d.description).join(", ")}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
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
