"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { mockDoctors, mockBookings } from "@/data/mock";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// admin.md §5: "defaults to current week (Monday start)" — app-wide "today"
// convention used elsewhere (staff bookings date filter, doctor dashboard).
const TODAY = new Date("2026-07-06T00:00:00");

function mondayOf(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function toISODate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatShort(date: Date) {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}`;
}

// Stitch clinic_calendar_admin — read-only weekly grid, no click-through.
export default function AdminCalendarPage() {
  const [weekOffset, setWeekOffset] = useState(0);

  const weekStart = addDays(mondayOf(TODAY), weekOffset * 7);
  const weekDates = DAYS.map((_, i) => addDays(weekStart, i));
  const weekEnd = weekDates[6];

  return (
    <AppShell role="admin">
      <div className="space-y-lg">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setWeekOffset((w) => w - 1)} className="rounded-lg border border-outline-variant px-md py-sm">
            ◀ Prev Week
          </button>
          <h2 className="text-headline-sm text-on-surface">
            {formatShort(weekStart)} - {formatShort(weekEnd)}, {weekEnd.getFullYear()}
          </h2>
          <button type="button" onClick={() => setWeekOffset((w) => w + 1)} className="rounded-lg border border-outline-variant px-md py-sm">
            Next Week ▶
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-surface-container-low">
                <th className="border-b border-outline-variant px-md py-sm text-left text-label-md text-on-surface-variant">Doctor</th>
                {DAYS.map((d, i) => (
                  <th key={d} className="border-b border-outline-variant px-md py-sm text-left text-label-md text-on-surface-variant">
                    {d} <span className="text-on-surface-variant/70">{weekDates[i].getDate()}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mockDoctors.map((doc) => (
                <tr key={doc.id} className="border-b border-outline-variant/40">
                  <td className="px-md py-md text-body-md text-on-surface">{doc.name}</td>
                  {weekDates.map((date) => {
                    const iso = toISODate(date);
                    const dayBookings = mockBookings.filter((b) => b.doctorId === doc.id && b.appointmentDate === iso);
                    return (
                      <td key={iso} className="px-md py-md align-top">
                        {dayBookings.map((b) => (
                          <div key={b.id} className="mb-xs rounded bg-primary/10 px-xs py-1 text-[11px] text-primary">
                            {b.patientName} · {b.slotStartTime}
                          </div>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
