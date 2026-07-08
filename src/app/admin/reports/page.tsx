"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { mockBookings, mockConsultations, mockPatientSummaries } from "@/data/mock";

// Stitch clinical_reports_admin. CSV export and Send Reminder are honestly
// represented as disabled ("coming soon") per admin.md's explicit
// confirmation that these are not yet implemented — not designed as live.
export default function AdminReportsPage() {
  const [dateFrom, setDateFrom] = useState("2026-06-29");
  const [dateTo, setDateTo] = useState("2026-08-05");

  const inRange = (date: string) => date >= dateFrom && date <= dateTo;

  const unpaidCompleted = mockBookings.filter(
    (b) => b.status === "Completed" && b.paymentStatus === "Unpaid" && inRange(b.appointmentDate),
  );

  const pendingFollowUps = mockConsultations
    .filter((c) => c.followUpDate && inRange(c.followUpDate))
    .map((c) => ({
      ...c,
      patientName: mockPatientSummaries.find((p) => p.id === c.patientId)?.fullName ?? "Unknown Patient",
    }));

  const bookingsInRange = mockBookings.filter((b) => inRange(b.appointmentDate));
  const days = Array.from(new Set(bookingsInRange.map((b) => b.appointmentDate))).sort();
  const dailySummary = days.map((date) => {
    const dayBookings = bookingsInRange.filter((b) => b.appointmentDate === date);
    return {
      date,
      total: dayBookings.length,
      completed: dayBookings.filter((b) => b.status === "Completed").length,
      paid: dayBookings.filter((b) => b.paymentStatus === "Paid").length,
      unpaid: dayBookings.filter((b) => b.paymentStatus === "Unpaid").length,
      noShows: dayBookings.filter((b) => b.status === "NoShow").length,
      revenue: dayBookings.reduce((s, b) => s + b.totalFee, 0),
    };
  });

  return (
    <AppShell role="admin">
      <div className="space-y-xl">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <h2 className="text-headline-lg text-on-surface">Reports</h2>
          <Button variant="secondary" disabled title="Coming soon">
            Export CSV
          </Button>
        </div>

        <Card className="flex flex-wrap items-center gap-md">
          <label className="flex items-center gap-sm text-label-md text-on-surface-variant">
            From
            <DatePicker value={dateFrom} onChange={setDateFrom} className="w-[10rem]" />
          </label>
          <label className="flex items-center gap-sm text-label-md text-on-surface-variant">
            To
            <DatePicker value={dateTo} onChange={setDateTo} className="w-[10rem]" />
          </label>
        </Card>

        <Card>
          <h3 className="mb-md text-headline-sm text-on-surface">Unpaid Completed Visits</h3>
          {unpaidCompleted.length === 0 ? (
            <p className="text-body-md text-on-surface-variant">No unpaid completed visits in this range.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-body-md">
                <thead>
                  <tr className="text-left text-label-md text-on-surface-variant">
                    <th className="py-sm">Patient</th><th className="py-sm">Doctor</th><th className="py-sm">Service</th><th className="py-sm">Visit Date</th><th className="py-sm text-right">Amount Due</th><th className="py-sm text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {unpaidCompleted.map((b) => (
                    <tr key={b.id} className="border-t border-outline-variant/40">
                      <td className="py-sm">{b.patientName}</td>
                      <td className="py-sm">{b.doctorName}</td>
                      <td className="py-sm">{b.serviceNames.join(", ")}</td>
                      <td className="py-sm">{b.appointmentDate}</td>
                      <td className="py-sm text-right">₱{b.amountDue}</td>
                      <td className="py-sm text-right">
                        <Link href={`/admin/bookings/${b.id}`} className="text-label-md text-primary hover:underline">
                          View Booking
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <h3 className="mb-md text-headline-sm text-on-surface">Pending Follow-Ups</h3>
          {pendingFollowUps.length === 0 ? (
            <p className="text-body-md text-on-surface-variant">No pending follow-ups in this range.</p>
          ) : (
            <div className="space-y-sm">
              {pendingFollowUps.map((c) => (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-md rounded-lg border border-outline-variant p-md text-body-md text-on-surface-variant">
                  <span>{c.patientName} — {c.doctorName} — {c.followUpInstructions ?? "Follow-up"} — {c.followUpDate}</span>
                  <Button variant="secondary" disabled>
                    Send Reminder <span className="ml-xs rounded bg-surface-container-high px-1 text-[10px]">In Progress</span>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="mb-md text-headline-sm text-on-surface">Daily Booking Summary</h3>
          {dailySummary.length === 0 ? (
            <p className="text-body-md text-on-surface-variant">No bookings in this range.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-body-md">
                <thead>
                  <tr className="text-left text-label-md text-on-surface-variant">
                    <th className="py-sm">Date</th><th className="py-sm text-right">Total</th><th className="py-sm text-right">Completed</th><th className="py-sm text-right">Paid</th><th className="py-sm text-right">Unpaid</th><th className="py-sm text-right">No-Shows</th><th className="py-sm text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {dailySummary.map((row) => (
                    <tr key={row.date} className="border-t border-outline-variant/40">
                      <td className="py-sm">{row.date}</td>
                      <td className="py-sm text-right">{row.total}</td>
                      <td className="py-sm text-right">{row.completed}</td>
                      <td className="py-sm text-right">{row.paid}</td>
                      <td className="py-sm text-right">{row.unpaid}</td>
                      <td className="py-sm text-right">{row.noShows}</td>
                      <td className="py-sm text-right">₱{row.revenue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
