"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { mockBookings, mockDoctors } from "@/data/mock";

// Stitch bookings_list (staff).
export default function StaffBookingsPage() {
  const router = useRouter();
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  // Staff.md §2: "Date (default today)" — was a decorative input with no
  // filtering logic at all.
  const [dateFilter, setDateFilter] = useState("2026-07-06");

  const rows = mockBookings.filter((b) => {
    if (doctorFilter !== "all" && b.doctorId !== doctorFilter) return false;
    if (statusFilter !== "all" && b.status !== statusFilter) return false;
    if (dateFilter && b.appointmentDate !== dateFilter) return false;
    return true;
  });

  return (
    <AppShell role="staff">
      <div className="space-y-lg">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <h2 className="text-headline-lg text-on-surface">Bookings Management</h2>
          <Link href="/staff/walk-in">
            <Button>New Walk-In</Button>
          </Link>
        </div>

        <Card>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
            <select value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)} className="rounded-lg border border-outline-variant px-md py-sm">
              <option value="all">All Doctors</option>
              {mockDoctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-outline-variant px-md py-sm">
              <option value="all">All Statuses</option>
              {["Confirmed", "CheckedIn", "Completed", "Cancelled", "NoShow"].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <div className="flex flex-wrap items-center gap-sm">
              <DatePicker value={dateFilter} onChange={setDateFilter} className="min-w-0 flex-1" />
              {dateFilter && (
                <button type="button" onClick={() => setDateFilter("")} className="shrink-0 text-label-sm text-primary hover:underline">
                  Show all dates
                </button>
              )}
            </div>
          </div>
        </Card>

        <DataTable
          columns={[
            { header: "Patient", render: (r) => r.patientName },
            { header: "Doctor / Services", render: (r) => `${r.doctorName} — ${r.serviceNames.join(", ")}` },
            { header: "Date / Time", render: (r) => `${r.appointmentDate} · ${r.slotStartTime}` },
            { header: "Queue #", align: "center", render: (r) => r.queueNumber ?? "—" },
            { header: "Status", render: (r) => <StatusPill status={r.status} /> },
            { header: "Payment", render: (r) => <StatusPill status={r.paymentStatus} /> },
          ]}
          rows={rows}
          rowKey={(r) => r.id}
          onRowClick={(r) => router.push(`/staff/bookings/${r.id}`)}
          renderMobileCard={(r) => (
            <div className="space-y-xs">
              <div className="flex items-center justify-between">
                <p className="text-body-md font-medium text-on-surface">{r.patientName}</p>
                <StatusPill status={r.status} />
              </div>
              <p className="text-label-md text-on-surface-variant">{r.doctorName} — {r.serviceNames.join(", ")}</p>
              <div className="flex items-center justify-between text-label-sm text-on-surface-variant">
                <span>{r.appointmentDate} · {r.slotStartTime} · Q#{r.queueNumber ?? "—"}</span>
                <StatusPill status={r.paymentStatus} />
              </div>
            </div>
          )}
        />
      </div>
    </AppShell>
  );
}
