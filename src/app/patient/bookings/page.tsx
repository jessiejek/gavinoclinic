"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable } from "@/components/ui/DataTable";
import { StatusPill } from "@/components/ui/StatusPill";
import { mockBookings } from "@/data/mock";
import type { Booking } from "@/data/types";

const TABS = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "forPayment", label: "For Payment" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

function matchesTab(booking: Booking, tab: string) {
  switch (tab) {
    case "upcoming":
      return ["Confirmed", "CheckedIn"].includes(booking.status);
    case "forPayment":
      return booking.status === "Completed" && booking.paymentStatus === "Unpaid";
    case "completed":
      return booking.status === "Completed" && booking.paymentStatus === "Paid";
    case "cancelled":
      return ["Cancelled", "NoShow"].includes(booking.status);
    default:
      return true;
  }
}

// Stitch screen_13_my_bookings.
export default function MyBookingsPage() {
  const router = useRouter();
  const [tab, setTab] = useState("all");
  const rows = mockBookings.filter((b) => matchesTab(b, tab));

  return (
    <AppShell role="patient">
      <div className="space-y-lg">
        <h2 className="text-headline-lg text-on-surface">My Bookings</h2>
        <Tabs tabs={TABS} activeId={tab} onChange={setTab} />
        <DataTable
          columns={[
            { header: "Doctor", render: (r) => r.doctorName },
            { header: "Services", render: (r) => r.serviceNames.join(", ") },
            { header: "Date / Time", render: (r) => `${r.appointmentDate} · ${r.slotStartTime}` },
            { header: "Queue #", align: "center", render: (r) => r.queueNumber ?? "—" },
            { header: "Status", render: (r) => <StatusPill status={r.status} /> },
            { header: "Payment", render: (r) => <StatusPill status={r.paymentStatus} /> },
          ]}
          rows={rows}
          rowKey={(r) => r.id}
          onRowClick={(r) => router.push(`/patient/bookings/${r.id}`)}
          emptyMessage="No bookings in this category."
          renderMobileCard={(r) => (
            <div className="space-y-xs">
              <div className="flex items-center justify-between">
                <p className="text-body-md font-medium text-on-surface">{r.doctorName}</p>
                <StatusPill status={r.status} />
              </div>
              <p className="text-label-md text-on-surface-variant">{r.serviceNames.join(", ")}</p>
              <div className="flex items-center justify-between text-label-sm text-on-surface-variant">
                <span>{r.appointmentDate} · {r.slotStartTime}</span>
                <StatusPill status={r.paymentStatus} />
              </div>
            </div>
          )}
        />
      </div>
    </AppShell>
  );
}
