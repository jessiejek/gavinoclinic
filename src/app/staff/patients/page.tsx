"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { DataTable } from "@/components/ui/DataTable";
import { StatusPill } from "@/components/ui/StatusPill";
import { mockPatientSummaries } from "@/data/mock";

// Stitch patients_list (staff).
export default function StaffPatientsPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const rows = mockPatientSummaries.filter((p) =>
    `${p.fullName} ${p.patientCode} ${p.contactNumber} ${p.email}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <AppShell role="staff">
      <div className="space-y-lg">
        <h2 className="text-headline-lg text-on-surface">Patients</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name/code/contact/email"
          className="w-full rounded-lg border border-outline-variant px-md py-sm sm:w-80"
        />
        <DataTable
          columns={[
            { header: "Code", render: (p) => p.patientCode },
            { header: "Full Name", render: (p) => p.fullName },
            { header: "Sex", render: (p) => p.sex },
            { header: "DOB", render: (p) => p.dateOfBirth },
            { header: "Contact", render: (p) => p.contactNumber },
            { header: "Account", render: (p) => <StatusPill status={p.accountStatus} /> },
          ]}
          rows={rows}
          rowKey={(p) => p.id}
          onRowClick={(p) => router.push(`/staff/patients/${p.id}`)}
          renderMobileCard={(p) => (
            <div className="space-y-xs">
              <div className="flex items-center justify-between">
                <p className="text-body-md font-medium text-on-surface">{p.fullName}</p>
                <StatusPill status={p.accountStatus} />
              </div>
              <p className="text-label-sm text-on-surface-variant">{p.patientCode} · {p.contactNumber}</p>
            </div>
          )}
        />
      </div>
    </AppShell>
  );
}
