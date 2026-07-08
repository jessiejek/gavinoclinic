"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StepIndicator } from "@/components/ui/StepIndicator";
import { StatusPill } from "@/components/ui/StatusPill";
import { Icon } from "@/components/ui/Icon";
import { mockDoctors, mockPatientSummaries } from "@/data/mock";
import { cn } from "@/lib/cn";

const STEPS = ["Patient", "Slot", "Confirm"];
const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM"];

// Stitch walk_in_patient_selection / walk_in_slot_selection /
// walk_in_confirm_create / walk_in_confirmation — one stateful wizard per
// React-Conversion-Guide.md §4.
export default function StaffWalkInPage() {
  const [step, setStep] = useState<1 | 2 | 3 | "done">(1);
  const [patientId, setPatientId] = useState<string | null>(null);
  const [quickRegisterOpen, setQuickRegisterOpen] = useState(false);
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [queueNumber] = useState("A-14");
  // Staff.md §5: "debounced search (name/code/phone/email)" — was a
  // decorative input with no filtering logic.
  const [patientSearch, setPatientSearch] = useState("");

  const patient = mockPatientSummaries.find((p) => p.id === patientId);
  const doctor = mockDoctors.find((d) => d.id === doctorId);
  const filteredPatients = mockPatientSummaries.filter((p) =>
    `${p.fullName} ${p.patientCode} ${p.contactNumber} ${p.email}`.toLowerCase().includes(patientSearch.toLowerCase()),
  );

  if (step === "done") {
    return (
      <AppShell role="staff">
        <Card className="mx-auto max-w-[26rem] text-center">
          <Icon name="check_circle" className="mb-md text-[48px] text-primary" />
          <h2 className="mb-md text-headline-md text-on-surface">Booking Created</h2>
          <div className="mb-lg rounded-lg border-2 border-dashed border-outline-variant p-lg">
            <p className="text-headline-lg text-primary">Queue #{queueNumber}</p>
            <p className="text-body-md text-on-surface">{patient?.fullName}</p>
            <p className="text-label-md text-on-surface-variant">{doctor?.name} · {slot}</p>
          </div>
          <div className="flex gap-md">
            <Button variant="secondary" className="flex-1">
              Print Queue Slip
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                setStep(1);
                setPatientId(null);
                setDoctorId(null);
                setSlot(null);
              }}
            >
              New Walk-In →
            </Button>
          </div>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell role="staff">
      <div className="mx-auto max-w-[40rem]">
        <StepIndicator steps={STEPS} currentStep={step} />

        {step === 1 && (
          <Card>
            <h2 className="mb-md text-headline-md text-on-surface">Select Patient</h2>
            <input
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
              placeholder="Search by name/code/phone/email"
              className="mb-md w-full rounded-lg border border-outline-variant px-md py-sm"
            />
            <div className="mb-lg space-y-sm">
              {filteredPatients.length === 0 && (
                <p className="text-label-md text-on-surface-variant">No matching patients.</p>
              )}
              {filteredPatients.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPatientId(p.id)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg border p-md text-left",
                    patientId === p.id ? "border-primary ring-2 ring-primary/20" : "border-outline-variant",
                  )}
                >
                  <div>
                    <p className="text-body-md text-on-surface">{p.fullName}</p>
                    <p className="text-label-sm text-on-surface-variant">{p.patientCode} · {p.contactNumber}</p>
                  </div>
                  <StatusPill status={p.accountStatus} />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setQuickRegisterOpen(!quickRegisterOpen)}
              className="mb-md text-label-md text-primary hover:underline"
            >
              + Quick Register New Patient
            </button>
            {quickRegisterOpen && (
              <div className="mb-lg grid grid-cols-1 gap-md rounded-lg border border-outline-variant p-md sm:grid-cols-2">
                <input placeholder="First Name*" className="rounded-lg border border-outline-variant px-md py-sm" />
                <input placeholder="Last Name*" className="rounded-lg border border-outline-variant px-md py-sm" />
                <input placeholder="Date of Birth*" className="rounded-lg border border-outline-variant px-md py-sm" />
                <input placeholder="Contact Number" className="rounded-lg border border-outline-variant px-md py-sm" />
                <label className="flex items-center gap-sm text-label-md text-on-surface-variant sm:col-span-2">
                  <input type="checkbox" className="h-5 w-5" />
                  Prepare Portal Account — creates login access, patient sets password on first login.
                </label>
              </div>
            )}
            <Button disabled={!patientId} onClick={() => setStep(2)} className="w-full">
              Continue
            </Button>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <h2 className="mb-md text-headline-md text-on-surface">Select Slot</h2>
            <select
              value={doctorId ?? ""}
              onChange={(e) => setDoctorId(e.target.value)}
              className="mb-md w-full rounded-lg border border-outline-variant px-md py-sm"
            >
              <option value="">Select a doctor</option>
              {mockDoctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            {doctor?.dayStatus !== "Available" && doctor && (
              <p className="mb-md rounded-lg bg-amber-50 px-md py-sm text-label-md text-amber-700">
                {doctor.name} is currently {doctor.dayStatus} — booking is still allowed but confirm with the patient.
              </p>
            )}
            <div className="mb-lg grid grid-cols-2 gap-md sm:grid-cols-4">
              {SLOTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSlot(s)}
                  className={cn(
                    "rounded-lg border p-md text-label-md",
                    slot === s ? "border-primary bg-primary text-on-primary" : "border-outline-variant",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex gap-md">
              <Button variant="secondary" onClick={() => setStep(1)} className="flex-1">
                Back
              </Button>
              <Button disabled={!doctor || !slot} onClick={() => setStep(3)} className="flex-1">
                Continue
              </Button>
            </div>
          </Card>
        )}

        {step === 3 && patient && doctor && (
          <Card>
            <h2 className="mb-md text-headline-md text-on-surface">Confirm &amp; Create</h2>
            <div className="mb-lg space-y-sm rounded-lg bg-surface-container-low p-md text-body-md">
              <p><strong>Patient:</strong> {patient.fullName}</p>
              <p><strong>Doctor:</strong> {doctor.name}</p>
              <p><strong>Slot:</strong> {slot}</p>
              <p><strong>Total Fee:</strong> ₱{doctor.consultationFee}</p>
              <p className="flex items-center gap-sm">
                <strong>Payment:</strong>
                <span className="rounded-full bg-surface-container-high px-sm py-xs text-label-sm text-on-surface-variant">
                  Pay at Clinic (fixed)
                </span>
              </p>
            </div>
            <div className="flex gap-md">
              <Button variant="secondary" onClick={() => setStep(2)} className="flex-1">
                Back
              </Button>
              <Button onClick={() => setStep("done")} className="flex-1">
                Create Booking
              </Button>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
