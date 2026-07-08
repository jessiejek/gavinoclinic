"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { mockPatient, mockPrescriptionGroups, mockBookings } from "@/data/mock";

// Stitch screen_19_prescriptions. Rebuilt per clinic-prescriptions-fe.md's
// list-card format (one card per visit, numbered "Sig." lines) — the data
// model moved from a flat Prescription/PrescriptionItem shape to
// PrescriptionGroup/PrescriptionLineItem, consolidated with the doctor-side
// prescription builder.
export default function PrescriptionsPage() {
  const [search, setSearch] = useState("");

  const myGroups = mockPrescriptionGroups
    .filter((g) => g.patientId === mockPatient.id)
    .map((g) => ({ group: g, booking: mockBookings.find((b) => b.id === g.bookingId) }))
    .sort((a, b) => (a.group.createdAt < b.group.createdAt ? 1 : -1));

  const filtered = myGroups.filter(({ group, booking }) =>
    `${booking?.doctorName ?? ""} ${group.createdAt} ${group.items.map((i) => i.genericName).join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <AppShell role="patient">
      <div className="space-y-lg">
        <h2 className="text-headline-lg text-on-surface">Prescriptions</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search prescriptions..."
          className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-md sm:w-80"
        />

        {filtered.length === 0 ? (
          <EmptyState icon="prescriptions" message="No prescriptions found." />
        ) : (
          <div className="space-y-md">
            {filtered.map(({ group, booking }) => (
              <Card key={group.id}>
                <div className="flex items-center justify-between border-b border-outline-variant pb-sm">
                  <div>
                    <p className="text-headline-sm text-on-surface">{group.createdAt}</p>
                    <p className="text-label-md text-on-surface-variant">{booking?.doctorName ?? "—"}</p>
                  </div>
                  <button type="button" className="text-primary" aria-label="Print prescription">
                    <Icon name="download" />
                  </button>
                </div>
                <div className="mt-md space-y-sm">
                  {group.items.map((item, i) => (
                    <p key={item.id} className="text-body-md text-on-surface-variant">
                      <span className="text-on-surface">
                        {i + 1}. {item.genericName} #{item.quantity}
                      </span>
                      <br />
                      Sig. {item.dosage} {item.instruction}
                    </p>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
