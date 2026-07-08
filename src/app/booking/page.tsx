"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StepIndicator } from "@/components/ui/StepIndicator";
import { Icon } from "@/components/ui/Icon";
import { mockDoctors } from "@/data/mock";
import { cn } from "@/lib/cn";

const STEPS = ["Doctor", "Date", "Time", "Review", "Sign in", "Payment"];
const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "02:00 PM", "02:30 PM"];

// Stitch screens 6-11 — the 6-step public booking wizard, one stateful
// component per React-Conversion-Guide.md §4 (one screen family, one
// component with step state, not 6 separate components).
function BookingWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedDoctorId = searchParams.get("doctorId");

  const [step, setStep] = useState(1);
  const [doctorId, setDoctorId] = useState<string | null>(preselectedDoctorId);
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [date, setDate] = useState<number | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [accountMode, setAccountMode] = useState<"login" | "register">("login");
  const [paymentMode, setPaymentMode] = useState<"PayAtClinic" | "Online">("PayAtClinic");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerFirstName, setRegisterFirstName] = useState("");
  const [registerLastName, setRegisterLastName] = useState("");
  const [registerDob, setRegisterDob] = useState("");
  const [registerContact, setRegisterContact] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");

  const canContinueStep5 =
    accountMode === "login"
      ? loginEmail.trim() !== "" && loginPassword.trim() !== ""
      : registerFirstName.trim() !== "" && registerLastName.trim() !== "" && registerDob.trim() !== "" && registerContact.trim() !== "";
  const canSubmitBooking = paymentMode !== "Online" || referenceNumber.trim() !== "";

  const doctor = mockDoctors.find((d) => d.id === doctorId);
  const selectedServices = doctor?.services.filter((s) => serviceIds.includes(s.id)) ?? [];
  const totalFee = selectedServices.reduce((sum, s) => sum + s.price, 0);

  function toggleService(id: string) {
    setServiceIds((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  }

  function handleSubmit() {
    // Mock data only (§1) — no real POST /api/bookings. Simulates the
    // as-built response shape (id, status, queueNumber) from Patient.md §5.
    router.push("/booking/confirmation/b-new?queue=A-12");
  }

  return (
    <AppShell role="patient">
      <div className="mx-auto max-w-[48rem]">
        <StepIndicator steps={STEPS} currentStep={step} />

        {step === 1 && (
          <Card>
            <h2 className="mb-md text-headline-md text-on-surface">Choose Your Specialist</h2>
            <div className="mb-lg grid grid-cols-1 gap-md sm:grid-cols-2">
              {mockDoctors.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setDoctorId(doc.id)}
                  className={cn(
                    "rounded-xl border p-lg text-left transition-all hover:border-primary hover:shadow-md",
                    doctorId === doc.id ? "border-primary ring-2 ring-primary/20" : "border-outline-variant",
                  )}
                >
                  <h3 className="text-headline-sm text-on-surface">{doc.name}</h3>
                  <p className="mb-xs text-label-md text-primary">{doc.specialization}</p>
                  <p className="text-label-sm text-on-surface-variant">
                    <Icon name="star" className="align-middle text-[14px] text-tertiary" />{" "}
                    {doc.rating} · ₱{doc.consultationFee}
                  </p>
                </button>
              ))}
            </div>
            {doctor && (
              <>
                <h3 className="mb-sm text-headline-sm text-on-surface">Select Services</h3>
                <div className="mb-lg space-y-sm">
                  {doctor.services.map((s) => (
                    <label
                      key={s.id}
                      className="flex items-center justify-between rounded-lg border border-outline-variant p-md"
                    >
                      <span className="flex items-center gap-sm text-body-md">
                        <input
                          type="checkbox"
                          checked={serviceIds.includes(s.id)}
                          onChange={() => toggleService(s.id)}
                          className="h-5 w-5 rounded border-outline-variant text-primary"
                        />
                        {s.name}
                      </span>
                      <span className="text-label-md text-on-surface-variant">₱{s.price}</span>
                    </label>
                  ))}
                </div>
              </>
            )}
            <Button disabled={!doctor || serviceIds.length === 0} onClick={() => setStep(2)} className="w-full">
              Continue
            </Button>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <h2 className="mb-md text-headline-md text-on-surface">Select a Date</h2>
            <div className="mb-lg grid grid-cols-7 gap-xs">
              {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
                const disabled = day < 5; // mock past dates
                return (
                  <button
                    key={day}
                    type="button"
                    disabled={disabled}
                    onClick={() => setDate(day)}
                    className={cn(
                      "aspect-square rounded-lg text-label-md transition-colors",
                      disabled && "cursor-not-allowed text-outline-variant",
                      !disabled && date !== day && "hover:bg-surface-container-high",
                      date === day && "bg-primary text-on-primary",
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-md">
              <Button variant="secondary" onClick={() => setStep(1)} className="flex-1">
                Back
              </Button>
              <Button disabled={!date} onClick={() => setStep(3)} className="flex-1">
                Continue
              </Button>
            </div>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <h2 className="mb-md text-headline-md text-on-surface">Select a Time Slot</h2>
            <div className="mb-lg grid grid-cols-2 gap-md sm:grid-cols-3">
              {SLOTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSlot(s)}
                  className={cn(
                    "rounded-lg border p-md text-label-md transition-colors",
                    slot === s ? "border-primary bg-primary text-on-primary" : "border-outline-variant hover:bg-surface-container-high",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
            {slot && (
              <p className="mb-lg">
                <span className="rounded-full bg-amber-100 px-sm py-xs text-label-sm text-amber-700">
                  Slot held for 8 min
                </span>
              </p>
            )}
            <div className="flex gap-md">
              <Button variant="secondary" onClick={() => setStep(2)} className="flex-1">
                Back
              </Button>
              <Button disabled={!slot} onClick={() => setStep(4)} className="flex-1">
                Continue
              </Button>
            </div>
          </Card>
        )}

        {step === 4 && doctor && (
          <Card>
            <h2 className="mb-md text-headline-md text-on-surface">Review Your Booking</h2>
            <div className="mb-lg space-y-sm rounded-lg bg-surface-container-low p-md text-body-md">
              <p>
                <strong>Doctor:</strong> {doctor.name}
              </p>
              <p>
                <strong>Services:</strong> {selectedServices.map((s) => s.name).join(", ")}
              </p>
              <p>
                <strong>Date:</strong> Day {date}
              </p>
              <p>
                <strong>Time:</strong> {slot}
              </p>
              <p>
                <strong>Total Fee:</strong> ₱{totalFee}
              </p>
            </div>
            <div className="flex gap-md">
              <Button variant="secondary" onClick={() => setStep(3)} className="flex-1">
                Back
              </Button>
              <Button onClick={() => setStep(5)} className="flex-1">
                Confirm &amp; Continue
              </Button>
            </div>
          </Card>
        )}

        {step === 5 && (
          <Card>
            <div className="mb-lg flex gap-md border-b border-outline-variant">
              <button
                type="button"
                onClick={() => setAccountMode("login")}
                className={cn("border-b-2 px-xs py-sm text-label-md", accountMode === "login" ? "border-primary text-primary" : "border-transparent text-on-surface-variant")}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => setAccountMode("register")}
                className={cn("border-b-2 px-xs py-sm text-label-md", accountMode === "register" ? "border-primary text-primary" : "border-transparent text-on-surface-variant")}
              >
                Register
              </button>
            </div>
            <div className="mb-lg space-y-md">
              {accountMode === "login" ? (
                <>
                  <input
                    placeholder="Email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full rounded-lg border border-outline-variant px-md py-md"
                  />
                  <input
                    placeholder="Password"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full rounded-lg border border-outline-variant px-md py-md"
                  />
                </>
              ) : (
                <>
                  <input
                    placeholder="First name"
                    value={registerFirstName}
                    onChange={(e) => setRegisterFirstName(e.target.value)}
                    className="w-full rounded-lg border border-outline-variant px-md py-md"
                  />
                  <input
                    placeholder="Last name"
                    value={registerLastName}
                    onChange={(e) => setRegisterLastName(e.target.value)}
                    className="w-full rounded-lg border border-outline-variant px-md py-md"
                  />
                  <input
                    placeholder="Date of birth"
                    value={registerDob}
                    onChange={(e) => setRegisterDob(e.target.value)}
                    className="w-full rounded-lg border border-outline-variant px-md py-md"
                  />
                  <input
                    placeholder="Contact number"
                    value={registerContact}
                    onChange={(e) => setRegisterContact(e.target.value)}
                    className="w-full rounded-lg border border-outline-variant px-md py-md"
                  />
                </>
              )}
            </div>
            <div className="flex gap-md">
              <Button variant="secondary" onClick={() => setStep(4)} className="flex-1">
                Back
              </Button>
              <Button disabled={!canContinueStep5} onClick={() => setStep(6)} className="flex-1">
                Continue
              </Button>
            </div>
          </Card>
        )}

        {step === 6 && (
          <Card>
            <h2 className="mb-md text-headline-md text-on-surface">Confirm &amp; Payment</h2>
            <div className="mb-lg rounded-lg bg-surface-container-low p-md text-body-md">
              <strong>Total Due:</strong> ₱{totalFee}
            </div>
            <div className="mb-lg grid grid-cols-1 gap-md sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMode("PayAtClinic")}
                className={cn("rounded-xl border p-lg text-left", paymentMode === "PayAtClinic" ? "border-primary ring-2 ring-primary/20" : "border-outline-variant")}
              >
                <h3 className="text-headline-sm text-on-surface">Pay at Clinic</h3>
                <p className="text-label-md text-on-surface-variant">Settled after visit</p>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode("Online")}
                className={cn("rounded-xl border p-lg text-left", paymentMode === "Online" ? "border-primary ring-2 ring-primary/20" : "border-outline-variant")}
              >
                <h3 className="text-headline-sm text-on-surface">Pay Online</h3>
                <p className="text-label-md text-on-surface-variant">Submit proof of payment</p>
              </button>
            </div>
            {paymentMode === "Online" && (
              <div className="mb-lg space-y-md">
                <input
                  placeholder="Reference Number"
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant px-md py-md"
                />
                <div className="rounded-lg border border-dashed border-outline-variant p-lg text-center text-body-md text-on-surface-variant">
                  Drop a screenshot here
                </div>
              </div>
            )}
            <Button disabled={!canSubmitBooking} onClick={handleSubmit} className="w-full">
              Submit Booking
            </Button>
          </Card>
        )}
      </div>
    </AppShell>
  );
}

export default function BookingPage() {
  return (
    <Suspense>
      <BookingWizard />
    </Suspense>
  );
}
