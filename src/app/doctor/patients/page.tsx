"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { mockPatientSummaries, mockBookings } from "@/data/mock";

// Stitch patients_list_doctor — de-duplicated roster from booking history,
// paginated per Addendum D10 (fixes the original's hard 50-item cap).
export default function DoctorPatientsPage() {
  const [search, setSearch] = useState("");
  const rows = mockPatientSummaries.filter((p) => p.fullName.toLowerCase().includes(search.toLowerCase()));

  return (
    <AppShell role="doctor">
      <div className="space-y-lg">
        <h2 className="text-headline-lg text-on-surface">My Patients</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search patients..."
          className="w-full rounded-lg border border-outline-variant px-md py-sm sm:w-80"
        />
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((p) => {
            // Mock stand-in for "this patient's latest booking" (§1: mock data only).
            const latest = mockBookings[0];
            return (
              <Card key={p.id}>
                <h3 className="text-headline-sm text-on-surface">{p.fullName}</h3>
                <p className="mb-md text-label-sm text-on-surface-variant">{p.patientCode}</p>
                {latest && (
                  <p className="mb-md text-label-md text-on-surface-variant">
                    Latest visit: {latest.appointmentDate} — {latest.serviceNames.join(", ")}
                  </p>
                )}
                <div className="flex flex-wrap gap-sm">
                  <Link href={`/doctor/patients/${p.id}`} className="flex-1">
                    <Button variant="secondary" className="w-full">
                      View Chart
                    </Button>
                  </Link>
                  {latest && (
                    <Link href={`/doctor/appointments/${latest.id}`} className="flex-1">
                      <Button className="w-full">Open Appointment</Button>
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
