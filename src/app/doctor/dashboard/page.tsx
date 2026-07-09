"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { useSession } from "@/components/providers/SessionProvider";
import { mockBookings, mockDoctors } from "@/data/mock";
import type { Doctor } from "@/data/types";

// Stitch doctor_dashboard.
export default function DoctorDashboardPage() {
  const { session } = useSession();
  const meDoctorId = session?.staffId ?? "";
  const [doctors, setDoctors] = useState<Doctor[]>(mockDoctors);
  const me = doctors.find((d) => d.id === meDoctorId);
  // Doctor.md §1: "Today's Queue table (sorted by queue #)" — was relying on
  // array order rather than an explicit sort.
  const queue = mockBookings
    .filter((b) => b.doctorId === meDoctorId)
    .sort((a, b) => (a.queueNumber ?? "").localeCompare(b.queueNumber ?? ""));
  const upNext = queue.find((b) => b.status === "Confirmed");

  function setStatus(status: Doctor["dayStatus"]) {
    setDoctors((prev) => prev.map((d) => (d.id === meDoctorId ? { ...d, dayStatus: status } : d)));
  }

  if (!me) {
    return (
      <AppShell role="doctor">
        <p className="text-body-md text-on-surface-variant">Loading your dashboard…</p>
      </AppShell>
    );
  }

  return (
    <AppShell role="doctor" roleBadge={<StatusPill status={me.dayStatus} />}>
      <div className="space-y-xl">
        <div>
          <h2 className="text-headline-lg text-on-surface">Good morning, {me.name}</h2>
          <p className="text-body-md text-on-surface-variant">Shift: 8:00 AM - 5:00 PM</p>
        </div>

        {upNext && (
          <Card className="flex flex-col items-start justify-between gap-md sm:flex-row sm:items-center">
            <div>
              <p className="text-label-sm uppercase text-on-surface-variant">Up Next</p>
              <p className="text-headline-sm text-on-surface">
                Queue #{upNext.queueNumber} — {upNext.patientName} — {upNext.serviceNames.join(", ")}
              </p>
            </div>
            <div className="flex gap-sm">
              <Link href={`/doctor/consultation/${upNext.id}`}>
                <Button>Start Consult</Button>
              </Link>
              <Link href={`/doctor/patients/${upNext.patientId}`}>
                <Button variant="secondary">View Chart</Button>
              </Link>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 gap-lg md:grid-cols-4">
          <Card><p className="text-headline-lg text-on-surface">{queue.length}</p><p className="text-label-md text-on-surface-variant">Booked</p></Card>
          <Card><p className="text-headline-lg text-on-surface">{queue.filter(b => b.status === "Confirmed").length}</p><p className="text-label-md text-on-surface-variant">Waiting</p></Card>
          <Card><p className="text-headline-lg text-on-surface">{queue.filter(b => b.status === "CheckedIn").length}</p><p className="text-label-md text-on-surface-variant">CheckedIn</p></Card>
          <Card><p className="text-headline-lg text-on-surface">{queue.filter(b => b.status === "Completed").length}</p><p className="text-label-md text-on-surface-variant">Completed</p></Card>
        </div>

        <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
          <div className="border-b border-outline-variant px-lg py-md">
            <h3 className="text-headline-sm text-on-surface">Today&apos;s Queue</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-container-low text-left text-label-md text-on-surface-variant">
                  <th className="px-lg py-sm text-center">Queue #</th>
                  <th className="px-lg py-sm">Patient</th>
                  <th className="px-lg py-sm">Service</th>
                  <th className="px-lg py-sm">Time</th>
                  <th className="px-lg py-sm">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {queue.map((b) => (
                  <tr key={b.id} className="cursor-pointer hover:bg-surface-container-low">
                    <td className="px-lg py-md text-center">
                      <Link href={`/doctor/appointments/${b.id}`}>{b.queueNumber ?? "—"}</Link>
                    </td>
                    <td className="px-lg py-md">{b.patientName}</td>
                    <td className="px-lg py-md">{b.serviceNames.join(", ")}</td>
                    <td className="px-lg py-md">{b.slotStartTime}</td>
                    <td className="px-lg py-md"><StatusPill status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-wrap gap-md">
          <Link href="/doctor/appointments"><Button variant="secondary">My Appointments</Button></Link>
          <Link href="/doctor/patients"><Button variant="secondary">My Patients</Button></Link>
          <Link href="/doctor/schedule"><Button variant="secondary">Schedule</Button></Link>
        </div>

        <div className="grid grid-cols-1 gap-lg sm:grid-cols-2">
          <Card>
            <h3 className="mb-md text-headline-sm text-on-surface">Availability</h3>
            <div className="flex flex-wrap gap-sm">
              <Button variant={me.dayStatus === "Available" ? "primary" : "secondary"} onClick={() => setStatus("Available")}>Available</Button>
              <Button variant={me.dayStatus === "RunningLate" ? "primary" : "secondary"} onClick={() => setStatus("RunningLate")}>Running Late</Button>
              <Button variant={me.dayStatus === "UnavailableToday" ? "primary" : "secondary"} onClick={() => setStatus("UnavailableToday")}>Unavailable Today</Button>
            </div>
          </Card>
          <Card>
            <h3 className="mb-md text-headline-sm text-on-surface">Working Schedule</h3>
            <p className="text-body-md text-on-surface-variant">Today: 8:00 AM - 5:00 PM</p>
            <p className="text-body-md text-on-surface-variant">Tomorrow: 8:00 AM - 5:00 PM</p>
            <Link href="/doctor/schedule" className="mt-sm inline-block text-label-md text-primary hover:underline">
              Go to Schedule
            </Link>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
