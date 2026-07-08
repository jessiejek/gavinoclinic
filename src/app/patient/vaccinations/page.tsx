"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { DataTable } from "@/components/ui/DataTable";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { mockVaccinations } from "@/data/mock";

// Stitch screen_20_vaccinations.
export default function VaccinationsPage() {
  const [search, setSearch] = useState("");
  // Patient.md §12: "Search across all fields" — was vaccine name only.
  const filtered = mockVaccinations.filter((v) =>
    `${v.vaccineName} ${v.status} ${v.source} ${v.administeredDate ?? ""}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <AppShell role="patient">
      <div className="space-y-lg">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <h2 className="text-headline-lg text-on-surface">Vaccinations</h2>
          <Button variant="secondary">Download PDF</Button>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search vaccinations..."
          className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-md sm:w-80"
        />
        <DataTable
          columns={[
            { header: "Vaccine", render: (v) => v.vaccineName },
            { header: "Dose #", align: "center", render: (v) => v.doseNumber ?? "—" },
            { header: "Administered Date", render: (v) => v.administeredDate ?? "—" },
            { header: "Status", render: (v) => <StatusPill tone={v.status === "Administered" ? "success" : "warning"} label={v.status} /> },
            { header: "Source", render: (v) => v.source },
          ]}
          rows={filtered}
          rowKey={(v) => v.id}
          emptyMessage="No vaccination records found."
        />
      </div>
    </AppShell>
  );
}
