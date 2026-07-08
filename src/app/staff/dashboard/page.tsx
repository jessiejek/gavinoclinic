"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { StatCard } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Toast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { mockBookings } from "@/data/mock";

// Stitch staff_dashboard.
export default function StaffDashboardPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState(mockBookings);
  const todaysQueue = bookings.filter((b) => ["Confirmed", "CheckedIn"].includes(b.status));
  const readyForPayment = bookings.filter((b) => b.status === "Completed" && b.paymentStatus === "Unpaid");

  function toggleCheckIn(id: string) {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, status: b.status === "Confirmed" ? "CheckedIn" : "Confirmed" } : b,
      ),
    );
  }

  return (
    <AppShell role="staff">
      <div className="space-y-xl">
        <h2 className="text-headline-lg text-on-surface">Staff Dashboard</h2>

        <div className="grid grid-cols-1 gap-lg md:grid-cols-4">
          <StatCard icon="event_note" value={todaysQueue.length} label="Today's Appointments" />
          <StatCard icon="payments" value={readyForPayment.length} label="Ready for Payment" href="/staff/payments" />
          <StatCard icon="directions_walk" value={0} label="Walk-Ins Today" href="/staff/bookings?filter=walkin" />
          <StatCard icon="check_circle" value={todaysQueue.length} label="Confirmed Today" />
        </div>

        <div className="flex flex-wrap gap-md">
          <Link href="/staff/walk-in">
            <Button>
              <Icon name="directions_walk" className="text-[20px]" />
              New Walk-In
            </Button>
          </Link>
          <Link href="/staff/payments">
            <Button variant="secondary">Payment Queue</Button>
          </Link>
          <Link href="/staff/doctor-status">
            <Button variant="secondary">Doctor Status</Button>
          </Link>
          <Link href="/staff/patients">
            <Button variant="secondary">Patients</Button>
          </Link>
        </div>

        {readyForPayment.length > 0 && (
          <Toast
            variant="warning"
            message={`${readyForPayment.length} payment(s) ready for collection.`}
            actionLabel="Go to Queue"
            onAction={() => router.push("/staff/payments")}
          />
        )}

        <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
          <div className="border-b border-outline-variant px-lg py-md">
            <h3 className="text-headline-sm text-on-surface">Today&apos;s Queue</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-container-low text-left text-label-md text-on-surface-variant">
                  <th className="px-lg py-sm">Patient</th>
                  <th className="px-lg py-sm">Doctor</th>
                  <th className="px-lg py-sm">Time</th>
                  <th className="px-lg py-sm text-center">Queue #</th>
                  <th className="px-lg py-sm">Status</th>
                  <th className="px-lg py-sm text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {todaysQueue.map((b) => (
                  <tr key={b.id} className="hover:bg-surface-container-low">
                    <td className="px-lg py-md">{b.patientName}</td>
                    <td className="px-lg py-md">{b.doctorName}</td>
                    <td className="px-lg py-md">{b.slotStartTime}</td>
                    <td className="px-lg py-md text-center">{b.queueNumber}</td>
                    <td className="px-lg py-md">
                      <StatusPill status={b.status} />
                    </td>
                    <td className="px-lg py-md text-right">
                      <Button variant="secondary" onClick={() => toggleCheckIn(b.id)}>
                        {b.status === "Confirmed" ? "Check In" : "Undo Check-In"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
