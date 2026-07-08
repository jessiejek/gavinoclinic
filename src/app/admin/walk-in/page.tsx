"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StepIndicator } from "@/components/ui/StepIndicator";
import { DatePicker } from "@/components/ui/DatePicker";
import { Icon } from "@/components/ui/Icon";
import { mockDoctors, mockPatientSummaries } from "@/data/mock";
import { cn } from "@/lib/cn";

const STEPS = ["Patient", "Slot", "Review"];
const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM"];
const TODAY = "2026-07-06";

// Stitch walk_in_wizard_admin — same 3-step pattern as staff's walk-in, but
// the date is locked to today (per admin.md §4).
export default function AdminWalkInPage() {
  const [step, setStep] = useState(1);
  const [patientId, setPatientId] = useState<string | null>(null);
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);

  const patient = mockPatientSummaries.find((p) => p.id === patientId);
  const doctor = mockDoctors.find((d) => d.id === doctorId);

  return (
    <AppShell role="admin">
      <div className="mx-auto max-w-[40rem]">
        <StepIndicator steps={STEPS} currentStep={step} />

        {step === 1 && (
          <Card>
            <h2 className="mb-md text-headline-md text-on-surface">Select Patient</h2>
            <div className="mb-lg space-y-sm">
              {mockPatientSummaries.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPatientId(p.id)}
                  className={cn("w-full rounded-lg border p-md text-left", patientId === p.id ? "border-primary ring-2 ring-primary/20" : "border-outline-variant")}
                >
                  {p.fullName} — {p.patientCode}
                </button>
              ))}
            </div>
            <Button disabled={!patientId} onClick={() => setStep(2)} className="w-full">Continue</Button>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <h2 className="mb-md text-headline-md text-on-surface">Select Slot</h2>
            <select value={doctorId ?? ""} onChange={(e) => setDoctorId(e.target.value)} className="mb-md w-full rounded-lg border border-outline-variant px-md py-sm">
              <option value="">Select a doctor</option>
              {mockDoctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <div className="mb-md flex items-center gap-sm rounded-lg bg-surface-container-low px-md py-sm text-label-md text-on-surface-variant">
              <Icon name="lock" className="text-[16px]" />
              Admin walk-ins are same-day only
              <DatePicker value={TODAY} onChange={() => {}} disabled className="ml-auto w-[9rem]" />
            </div>
            <div className="mb-lg grid grid-cols-2 gap-md sm:grid-cols-3">
              {SLOTS.map((s) => (
                <button key={s} type="button" onClick={() => setSlot(s)} className={cn("rounded-lg border p-md text-label-md", slot === s ? "border-primary bg-primary text-on-primary" : "border-outline-variant")}>
                  {s}
                </button>
              ))}
            </div>
            <div className="flex gap-md">
              <Button variant="secondary" onClick={() => setStep(1)} className="flex-1">Back</Button>
              <Button disabled={!doctor || !slot} onClick={() => setStep(3)} className="flex-1">Continue</Button>
            </div>
          </Card>
        )}

        {step === 3 && patient && doctor && (
          <Card>
            <h2 className="mb-md text-headline-md text-on-surface">Review &amp; Create</h2>
            <div className="mb-lg space-y-sm rounded-lg bg-surface-container-low p-md text-body-md">
              <p><strong>Patient:</strong> {patient.fullName}</p>
              <p><strong>Doctor:</strong> {doctor.name}</p>
              <p><strong>Slot:</strong> {slot}</p>
              <p className="flex items-center gap-sm"><strong>Payment:</strong> <span className="rounded-full bg-surface-container-high px-sm py-xs text-label-sm">Pay at Clinic (fixed)</span></p>
            </div>
            <div className="flex gap-md">
              <Button variant="secondary" onClick={() => setStep(2)} className="flex-1">Back</Button>
              <Button className="flex-1">Create Booking</Button>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
