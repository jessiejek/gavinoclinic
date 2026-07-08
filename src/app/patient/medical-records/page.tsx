"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { mockConsultations } from "@/data/mock";

// Stitch screen_18_medical_records.
export default function MedicalRecordsPage() {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = mockConsultations.filter((c) =>
    `${c.doctorName} ${c.chiefComplaint} ${c.assessment}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <AppShell role="patient">
      <div className="space-y-lg">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <h2 className="text-headline-lg text-on-surface">Medical Records</h2>
          <Button variant="secondary">Download All as PDF</Button>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search records..."
          className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-md sm:w-80"
        />

        {filtered.length === 0 ? (
          <EmptyState icon="clinical_notes" message="No medical records found." />
        ) : (
          <div className="space-y-md">
            {filtered.map((c) => {
              const isOpen = expanded === c.id;
              return (
                <Card key={c.id}>
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : c.id)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <div>
                      <p className="text-headline-sm text-on-surface">{c.appointmentDate} — {c.doctorName}</p>
                      <p className="text-label-md text-on-surface-variant">{c.diagnoses[0]?.description}</p>
                    </div>
                    <Icon name={isOpen ? "expand_less" : "expand_more"} className="text-on-surface-variant" />
                  </button>
                  {isOpen && (
                    <div className="mt-md space-y-sm border-t border-outline-variant pt-md text-body-md text-on-surface-variant">
                      <p><strong>Chief Complaint:</strong> {c.chiefComplaint}</p>
                      <p><strong>Subjective:</strong> {c.subjective}</p>
                      <p><strong>Objective:</strong> {c.objective}</p>
                      <p><strong>Assessment:</strong> {c.assessment}</p>
                      <p><strong>Plan:</strong> {c.plan}</p>
                      {c.followUpDate && <p><strong>Follow-up:</strong> {c.followUpDate} — {c.followUpInstructions}</p>}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
