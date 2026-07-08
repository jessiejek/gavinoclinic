"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { DatePicker } from "@/components/ui/DatePicker";
import { Toast } from "@/components/ui/Toast";
import { Icon } from "@/components/ui/Icon";
import { mockBookings, mockDoctors } from "@/data/mock";
import type { Doctor, DoctorScheduleDay } from "@/data/types";

// Matches ME_DOCTOR_ID in doctor/dashboard and doctor/appointments — the mock
// "logged in as" doctor.
const ME_DOCTOR_ID = "d1";

// Stitch schedule_management_doctor, including the Addendum D12 interim fix:
// warn about existing bookings before confirming a blocked date. Previously
// used its own local, non-persisted DaySchedule shape scoped to no doctor in
// particular, and its per-day time inputs + Slot Settings + Save were all
// unwired — found during the app-wide decorative-input sweep.
export default function DoctorSchedulePage() {
  const [doctors, setDoctors] = useState<Doctor[]>(mockDoctors);
  const me = doctors.find((d) => d.id === ME_DOCTOR_ID)!;

  const [schedule, setSchedule] = useState<DoctorScheduleDay[]>(me.schedule);
  const [slotDurationMinutes, setSlotDurationMinutes] = useState(String(me.slotDurationMinutes ?? 30));
  const [slotCapacity, setSlotCapacity] = useState("1");
  const [dailyPatientLimit, setDailyPatientLimit] = useState("");
  const [blockedDates, setBlockedDates] = useState<{ date: string; reason: string }[]>([
    { date: "2026-07-15", reason: "Conference" },
  ]);
  const [addingDate, setAddingDate] = useState<{ date: string; reason: string } | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  function toggleDay(day: string) {
    setSchedule((prev) => prev.map((d) => (d.day === day ? { ...d, isActive: !d.isActive } : d)));
  }

  function updateDayTime(day: string, patch: Partial<DoctorScheduleDay>) {
    setSchedule((prev) => prev.map((d) => (d.day === day ? { ...d, ...patch } : d)));
  }

  function handleSave() {
    setDoctors((prev) =>
      prev.map((d) => (d.id === ME_DOCTOR_ID ? { ...d, schedule, slotDurationMinutes: Number(slotDurationMinutes) || 30 } : d)),
    );
    const idx = mockDoctors.findIndex((d) => d.id === ME_DOCTOR_ID);
    if (idx !== -1) mockDoctors[idx] = { ...mockDoctors[idx], schedule, slotDurationMinutes: Number(slotDurationMinutes) || 30 };
    setSavedAt(new Date().toLocaleTimeString());
  }

  const affectedCount = mockBookings.length; // mock stand-in for a real date-scoped count

  return (
    <AppShell role="doctor">
      <div className="space-y-lg">
        {savedAt && <Toast key={savedAt} variant="success" message={`Schedule saved at ${savedAt}.`} />}
        <h2 className="text-headline-lg text-on-surface">Schedule Management</h2>

        <Card>
          <h3 className="mb-md text-headline-sm text-on-surface">Weekly Schedule</h3>
          <div className="space-y-sm">
            {schedule.map((d) => (
              <div key={d.day} className="flex flex-wrap items-center gap-sm sm:gap-md">
                <label className="flex w-24 items-center gap-sm text-body-md">
                  <input type="checkbox" checked={d.isActive} onChange={() => toggleDay(d.day)} className="h-5 w-5" />
                  {d.day}
                </label>
                <div className="flex items-center gap-sm">
                  <input
                    type="time"
                    value={d.startTime}
                    disabled={!d.isActive}
                    onChange={(e) => updateDayTime(d.day, { startTime: e.target.value })}
                    className="w-[7.5rem] rounded-lg border border-outline-variant px-md py-xs disabled:opacity-40"
                  />
                  <span>–</span>
                  <input
                    type="time"
                    value={d.endTime}
                    disabled={!d.isActive}
                    onChange={(e) => updateDayTime(d.day, { endTime: e.target.value })}
                    className="w-[7.5rem] rounded-lg border border-outline-variant px-md py-xs disabled:opacity-40"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="mb-md text-headline-sm text-on-surface">Slot Settings</h3>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
            <input
              placeholder="Slot Duration (min)"
              value={slotDurationMinutes}
              onChange={(e) => setSlotDurationMinutes(e.target.value)}
              className="rounded-lg border border-outline-variant px-md py-sm"
            />
            <input
              placeholder="Slot Capacity"
              value={slotCapacity}
              onChange={(e) => setSlotCapacity(e.target.value)}
              className="rounded-lg border border-outline-variant px-md py-sm"
            />
            <input
              placeholder="Daily Patient Limit"
              value={dailyPatientLimit}
              onChange={(e) => setDailyPatientLimit(e.target.value)}
              className="rounded-lg border border-outline-variant px-md py-sm"
            />
          </div>
        </Card>

        <Card>
          <h3 className="mb-md text-headline-sm text-on-surface">Blocked Dates</h3>
          <div className="mb-md space-y-sm">
            {blockedDates.map((b, i) => (
              <div key={b.date} className="flex items-center justify-between rounded-lg border border-outline-variant p-md">
                <span className="text-body-md">{b.date} — {b.reason}</span>
                <button
                  type="button"
                  onClick={() => setBlockedDates((prev) => prev.filter((_, idx) => idx !== i))}
                  className="text-on-surface-variant"
                >
                  <Icon name="delete" />
                </button>
              </div>
            ))}
          </div>
          <Button variant="secondary" onClick={() => setAddingDate({ date: "", reason: "" })}>
            + Add Blocked Date
          </Button>
        </Card>

        <Button onClick={handleSave}>Save</Button>
      </div>

      <Modal
        isOpen={addingDate !== null}
        onClose={() => setAddingDate(null)}
        title="Add Blocked Date"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddingDate(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (addingDate) setBlockedDates((prev) => [...prev, addingDate]);
                setAddingDate(null);
              }}
            >
              Proceed
            </Button>
          </>
        }
      >
        <div className="space-y-md">
          <DatePicker
            value={addingDate?.date ?? ""}
            onChange={(date) => setAddingDate((prev) => (prev ? { ...prev, date } : prev))}
          />
          <input
            placeholder="Reason"
            onChange={(e) => setAddingDate((prev) => (prev ? { ...prev, reason: e.target.value } : prev))}
            className="w-full rounded-lg border border-outline-variant px-md py-sm"
          />
          <p className="rounded-lg bg-amber-50 px-md py-sm text-label-md text-amber-700">
            {affectedCount} patients are booked on this date. Blocking will not automatically notify or reschedule
            them — Staff will need to follow up.
          </p>
        </div>
      </Modal>
    </AppShell>
  );
}
