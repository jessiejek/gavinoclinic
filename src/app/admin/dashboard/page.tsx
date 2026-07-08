"use client";

import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { StatCard } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { StatusPill } from "@/components/ui/StatusPill";
import { mockBookings, mockDoctors } from "@/data/mock";

// Stitch admin_dashboard — 8 stat cards in a 4x2 grid.
export default function AdminDashboardPage() {
  const router = useRouter();
  const pendingVerifications = mockBookings.filter((b) => b.status === "ProofSubmitted").length;
  const unpaidCompleted = mockBookings.filter((b) => b.status === "Completed" && b.paymentStatus === "Unpaid").length;
  const noShows = mockBookings.filter((b) => b.status === "NoShow").length;

  return (
    <AppShell role="admin" roleBadge={<span className="rounded-full bg-tertiary-container px-md py-xs text-label-sm text-on-tertiary-container">Admin</span>}>
      <div className="space-y-xl">
        <h2 className="text-headline-lg text-on-surface">Admin Dashboard</h2>

        <div className="grid grid-cols-2 gap-lg md:grid-cols-4">
          <StatCard icon="event_note" value={mockBookings.length} label="Today's Appointments" />
          <StatCard icon="calendar_month" value={mockBookings.length} label="Monthly Appointments" />
          <StatCard icon="payments" value="₱1,300" label="Revenue Today" />
          <StatCard icon="pending_actions" value={pendingVerifications} label="Pending Verifications" />
          <StatCard icon="hourglass_top" value={0} label="On Hold (month)" />
          <StatCard icon="receipt_long" value={unpaidCompleted} label="Unpaid Completed" />
          <StatCard icon="event_busy" value={noShows} label="No Shows Today" />
          <StatCard icon="follow_the_signs" value={1} label="Follow-Ups Due in 7 Days" />
        </div>

        <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-lg">
            <h3 className="mb-md text-headline-sm text-on-surface">Most Booked Doctors</h3>
            <div className="space-y-sm">
              {mockDoctors.map((d) => (
                <div key={d.id} className="flex items-center gap-md">
                  <span className="w-32 truncate text-label-md text-on-surface-variant">{d.name}</span>
                  <div className="h-3 flex-1 rounded-full bg-surface-container-high">
                    <div className="h-3 rounded-full bg-primary" style={{ width: `${d.rating * 18}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-lg">
            <h3 className="mb-md text-headline-sm text-on-surface">Revenue This Month</h3>
            <p className="text-body-md text-on-surface-variant">₱42,500 (7-day trend)</p>
          </div>
        </div>

        <DataTable
          columns={[
            { header: "Patient", render: (r) => r.patientName },
            { header: "Doctor", render: (r) => r.doctorName },
            { header: "Time", render: (r) => r.slotStartTime },
            { header: "Queue #", align: "center", render: (r) => r.queueNumber ?? "—" },
            { header: "Status", render: (r) => <StatusPill status={r.status} /> },
          ]}
          rows={mockBookings}
          rowKey={(r) => r.id}
          onRowClick={(r) => router.push(`/admin/bookings/${r.id}`)}
        />
      </div>
    </AppShell>
  );
}
