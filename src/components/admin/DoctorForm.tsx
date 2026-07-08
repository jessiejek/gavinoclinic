"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { mockServices, mockDoctors } from "@/data/mock";
import type { Doctor, DoctorScheduleDay } from "@/data/types";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function defaultSchedule(): DoctorScheduleDay[] {
  return DAYS.map((day) => ({ day, isActive: day !== "Sun" && day !== "Sat", startTime: "08:00", endTime: "17:00" }));
}

export interface DoctorFormProps {
  mode: "create" | "edit";
  doctor?: Doctor;
}

// Shared by /admin/doctors/new and /admin/doctors/[id]/edit — Stitch
// doctor_form_create_edit. Reused rather than duplicated per
// React-Conversion-Guide.md §5. Previously had zero wired state at all and
// no Save handler whatsoever — found during the app-wide decorative-input sweep.
export function DoctorForm({ mode, doctor }: DoctorFormProps) {
  const router = useRouter();
  const [name, setName] = useState(doctor?.name ?? "");
  const [email, setEmail] = useState(doctor?.email ?? "");
  // Never persisted anywhere — there's no real auth backend in this build for
  // a temporary password to be sent to in the first place.
  const [tempPassword, setTempPassword] = useState("");
  const [specialization, setSpecialization] = useState(doctor?.specialization ?? "");
  const [consultationFee, setConsultationFee] = useState(String(doctor?.consultationFee ?? ""));
  const [licenseNumber, setLicenseNumber] = useState(doctor?.licenseNumber ?? "");
  const [ptrNumber, setPtrNumber] = useState(doctor?.ptrNumber ?? "");
  const [s2Number, setS2Number] = useState(doctor?.s2Number ?? "");
  const [status, setStatus] = useState<"Active" | "Inactive" | "OnLeave">(doctor?.status ?? "Active");
  const [slotDurationMinutes, setSlotDurationMinutes] = useState(String(doctor?.slotDurationMinutes ?? 30));
  const [bio, setBio] = useState(doctor?.bio ?? "");
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [schedule, setSchedule] = useState<DoctorScheduleDay[]>(doctor?.schedule ?? defaultSchedule());

  const canSave = name.trim() !== "" && specialization.trim() !== "" && consultationFee.trim() !== "";

  function toggleService(id: string) {
    setSelectedServiceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleDay(day: string) {
    setSchedule((prev) => prev.map((d) => (d.day === day ? { ...d, isActive: !d.isActive } : d)));
  }

  function updateDayTime(day: string, patch: Partial<DoctorScheduleDay>) {
    setSchedule((prev) => prev.map((d) => (d.day === day ? { ...d, ...patch } : d)));
  }

  function handleSave() {
    if (!canSave) return;

    const savedDoctor: Doctor = {
      id: doctor?.id ?? `d-new-${Date.now()}`,
      name,
      specialization,
      consultationFee: Number(consultationFee) || 0,
      bio,
      rating: doctor?.rating ?? 0,
      reviewCount: doctor?.reviewCount ?? 0,
      dayStatus: doctor?.dayStatus ?? "Available",
      services:
        mode === "create"
          ? mockServices
              .filter((s) => selectedServiceIds.includes(s.id))
              .map((s) => ({ id: s.id, name: s.name, category: s.category, price: s.price, durationMinutes: Number(slotDurationMinutes) || 30 }))
          : doctor!.services,
      schedule,
      licenseNumber,
      ptrNumber,
      s2Number,
      email,
      status,
      slotDurationMinutes: Number(slotDurationMinutes) || 30,
    };

    // No backend in this build — commit straight to the shared mock array
    // (module-level, so it's visible on the very next page this session
    // navigates to), the same pattern used for every other mock "write".
    if (mode === "edit" && doctor) {
      const idx = mockDoctors.findIndex((d) => d.id === doctor.id);
      if (idx !== -1) mockDoctors[idx] = savedDoctor;
    } else {
      mockDoctors.push(savedDoctor);
    }
    router.push("/admin/doctors");
  }

  return (
    <div className="mx-auto max-w-[44rem] space-y-lg">
      <h2 className="text-headline-lg text-on-surface">{mode === "create" ? "Add Doctor" : `Edit ${doctor?.name}`}</h2>

      <Card className="space-y-md">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-container-high">
          <Icon name="person" className="text-[32px] text-on-surface-variant" />
        </div>
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
          <input placeholder="Full Name*" value={name} onChange={(e) => setName(e.target.value)} className="rounded-lg border border-outline-variant px-md py-sm" />
          <input
            placeholder="Doctor Email*"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={mode === "edit"}
            className="rounded-lg border border-outline-variant px-md py-sm disabled:opacity-50"
          />
          {mode === "create" && (
            <input
              placeholder="Temporary Password*"
              type="password"
              value={tempPassword}
              onChange={(e) => setTempPassword(e.target.value)}
              className="rounded-lg border border-outline-variant px-md py-sm"
            />
          )}
          <input placeholder="Specialty*" value={specialization} onChange={(e) => setSpecialization(e.target.value)} className="rounded-lg border border-outline-variant px-md py-sm" />
          <input
            placeholder="Consultation Fee*"
            value={consultationFee}
            onChange={(e) => setConsultationFee(e.target.value)}
            className="rounded-lg border border-outline-variant px-md py-sm"
          />
          {/* admin.md §6 / doctor.md document these as 3 separate fields
              (licenseNumber/ptrNumber/s2Number) — was one merged input. */}
          <input placeholder="PRC License Number" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} className="rounded-lg border border-outline-variant px-md py-sm" />
          <input placeholder="PTR Number" value={ptrNumber} onChange={(e) => setPtrNumber(e.target.value)} className="rounded-lg border border-outline-variant px-md py-sm" />
          <input placeholder="S2 Number" value={s2Number} onChange={(e) => setS2Number(e.target.value)} className="rounded-lg border border-outline-variant px-md py-sm" />
          <select value={status} onChange={(e) => setStatus(e.target.value as "Active" | "Inactive" | "OnLeave")} className="rounded-lg border border-outline-variant px-md py-sm">
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="OnLeave">OnLeave</option>
          </select>
          <input
            placeholder="Slot Duration (min)"
            value={slotDurationMinutes}
            onChange={(e) => setSlotDurationMinutes(e.target.value)}
            className="rounded-lg border border-outline-variant px-md py-sm"
          />
        </div>
        <textarea placeholder="Bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="w-full rounded-lg border border-outline-variant p-md" />
      </Card>

      {mode === "create" && (
        <Card>
          <h3 className="mb-md text-headline-sm text-on-surface">Assign to Services</h3>
          <div className="space-y-sm">
            {mockServices.map((s) => (
              <label key={s.id} className="flex items-center gap-sm text-body-md">
                <input type="checkbox" checked={selectedServiceIds.includes(s.id)} onChange={() => toggleService(s.id)} className="h-5 w-5" />
                {s.name}
              </label>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h3 className="mb-md text-headline-sm text-on-surface">Weekly Schedule</h3>
        <div className="space-y-sm">
          {schedule.map((d) => (
            <div key={d.day} className="flex flex-wrap items-center gap-sm sm:gap-md">
              <label className="flex w-16 items-center gap-sm text-body-md">
                <input type="checkbox" checked={d.isActive} onChange={() => toggleDay(d.day)} className="h-5 w-5" />
                {d.day}
              </label>
              <div className="flex items-center gap-sm">
                <input
                  type="time"
                  value={d.startTime}
                  disabled={!d.isActive}
                  onChange={(e) => updateDayTime(d.day, { startTime: e.target.value })}
                  className="w-[7.5rem] rounded-lg border border-outline-variant px-md py-xs disabled:opacity-50"
                />
                <span>–</span>
                <input
                  type="time"
                  value={d.endTime}
                  disabled={!d.isActive}
                  onChange={(e) => updateDayTime(d.day, { endTime: e.target.value })}
                  className="w-[7.5rem] rounded-lg border border-outline-variant px-md py-xs disabled:opacity-50"
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Button onClick={handleSave} disabled={!canSave}>{mode === "create" ? "Create" : "Save"}</Button>
    </div>
  );
}
