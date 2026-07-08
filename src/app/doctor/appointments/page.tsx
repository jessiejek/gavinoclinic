"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { DataTable } from "@/components/ui/DataTable";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { mockBookings } from "@/data/mock";

const ME_DOCTOR_ID = "d1";

// Stitch appointments_list_doctor.
export default function DoctorAppointmentsPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const rows = mockBookings.filter(
    (b) => b.doctorId === ME_DOCTOR_ID && `${b.serviceNames.join(" ")} ${b.status}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <AppShell role="doctor">
      <div className="space-y-lg">
        <h2 className="text-headline-lg text-on-surface">My Appointments</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search appointments..."
          className="w-full rounded-lg border border-outline-variant px-md py-sm sm:w-80"
        />
        <DataTable
          columns={[
            { header: "Queue #", align: "center", render: (r) => r.queueNumber ?? "—" },
            { header: "Service", render: (r) => r.serviceNames.join(", ") },
            { header: "Time", render: (r) => r.slotStartTime },
            { header: "Status", render: (r) => <StatusPill status={r.status} /> },
            { header: "Payment", render: (r) => <StatusPill status={r.paymentStatus} /> },
            {
              header: "Actions",
              align: "right",
              render: (r) =>
                ["CheckedIn", "InProgress"].includes(r.status) ? (
                  <Button onClick={() => router.push(`/doctor/consultation/${r.id}`)}>Start Consultation</Button>
                ) : (
                  <Button variant="secondary" onClick={() => router.push(`/doctor/appointments/${r.id}`)}>
                    View
                  </Button>
                ),
            },
          ]}
          rows={rows}
          rowKey={(r) => r.id}
        />
      </div>
    </AppShell>
  );
}
