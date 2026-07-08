"use client";

import { use, useState } from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { mockBookings, mockPatientSummaries, mockDoctors } from "@/data/mock";

// Stitch booking_detail_states (staff) — 5 states driven by booking status/
// payment status, per React-Conversion-Guide.md §4 (one component, variant
// from data, not 5 separate components).
export default function StaffBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [bookings, setBookings] = useState(mockBookings);
  const booking = bookings.find((b) => b.id === id);
  const [confirmPaymentOpen, setConfirmPaymentOpen] = useState(false);
  const [waiveOpen, setWaiveOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [referenceNumber, setReferenceNumber] = useState("");

  if (!booking) notFound();

  const patient = mockPatientSummaries.find((p) => p.id === booking.patientId);
  const doctor = mockDoctors.find((d) => d.id === booking.doctorId);

  function updateBooking(patch: Partial<typeof booking>) {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  const isConfirmed = booking.status === "Confirmed";
  const isCheckedIn = booking.status === "CheckedIn";
  const isCompletedUnpaid = booking.status === "Completed" && booking.paymentStatus === "Unpaid";
  const isCompleted = booking.status === "Completed";
  const orNumber = `OR-${booking.id.toUpperCase()}`;

  return (
    <AppShell role="staff">
      <div className="mx-auto max-w-[40rem] space-y-lg">
        {/* Patient card — Staff.md §3: name, code, contact, email, sex, DOB */}
        {patient && (
          <Card>
            <h2 className="mb-md text-headline-sm text-on-surface">Patient</h2>
            <div className="grid grid-cols-2 gap-md text-body-md sm:grid-cols-3">
              <Field label="Name" value={patient.fullName} />
              <Field label="Code" value={patient.patientCode} />
              <Field label="Sex" value={patient.sex} />
              <Field label="Date of Birth" value={patient.dateOfBirth} />
              <Field label="Contact" value={patient.contactNumber} />
              <Field label="Email" value={patient.email} />
            </div>
          </Card>
        )}

        {/* Doctor card — distinct from Patient card per Staff.md §3 */}
        {doctor && (
          <Card>
            <h2 className="mb-md text-headline-sm text-on-surface">Doctor</h2>
            <div className="grid grid-cols-2 gap-md text-body-md">
              <Field label="Name" value={doctor.name} />
              <Field label="Specialization" value={doctor.specialization} />
            </div>
          </Card>
        )}

        <Card>
          <div className="mb-md flex items-start justify-between">
            <div>
              <h2 className="text-headline-sm text-on-surface">Appointment</h2>
              <p className="text-body-md text-on-surface-variant">{booking.serviceNames.join(", ")}</p>
            </div>
            <StatusPill status={booking.status} />
          </div>
          <div className="flex flex-wrap gap-md text-label-md text-on-surface-variant">
            <span>{booking.appointmentDate}</span>
            <span>{booking.slotStartTime}</span>
            {booking.queueNumber && <span>Queue #{booking.queueNumber}</span>}
          </div>
        </Card>

        {/* Payment info — Staff.md §3: mode, status, amount, OR number, waive reason */}
        <Card>
          <h2 className="mb-md text-headline-sm text-on-surface">Payment</h2>
          <div className="grid grid-cols-2 gap-md text-body-md">
            <Field label="Mode" value={booking.paymentMode === "PayAtClinic" ? "Pay at Clinic" : "Online"} />
            <div>
              <p className="text-label-sm text-on-surface-variant">Status</p>
              <StatusPill status={booking.paymentStatus} />
            </div>
            <Field label="Amount Due" value={`₱${booking.amountDue}`} />
            {(booking.paymentStatus === "Paid" || booking.paymentStatus === "Waived") && (
              <Field label="OR Number" value={orNumber} />
            )}
          </div>
          {booking.isProfessionalFeeWaived && (
            <p className="mt-md rounded-lg bg-surface-container-low px-md py-sm text-label-md text-on-surface-variant">
              Professional fee waived: {booking.professionalFeeWaivedReason}
            </p>
          )}
        </Card>

        <Card className="flex flex-wrap gap-md">
          {isConfirmed && <Button onClick={() => updateBooking({ status: "CheckedIn" })}>Check In</Button>}
          {isCheckedIn && (
            <Button variant="secondary" onClick={() => updateBooking({ status: "Confirmed" })}>
              Undo Check-In
            </Button>
          )}
          {isCompletedUnpaid && (
            <>
              <Button onClick={() => setConfirmPaymentOpen(true)}>Confirm Payment</Button>
              <Button variant="secondary" onClick={() => setWaiveOpen(true)}>
                Waive Professional Fee
              </Button>
            </>
          )}
          {isCompleted && (booking.paymentStatus === "Paid" || booking.paymentStatus === "Waived") && (
            <Button variant="secondary" onClick={() => setReceiptOpen(true)}>
              Print Document
            </Button>
          )}
          {(isConfirmed || isCheckedIn) && (
            <Button variant="danger" onClick={() => setCancelOpen(true)}>
              Cancel Booking
            </Button>
          )}
        </Card>
      </div>

      <Modal
        isOpen={confirmPaymentOpen}
        onClose={() => setConfirmPaymentOpen(false)}
        title="Confirm Payment"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmPaymentOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                updateBooking({ paymentStatus: "Paid" });
                setConfirmPaymentOpen(false);
                setReceiptOpen(true);
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <div className="space-y-md">
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full rounded-lg border border-outline-variant px-md py-sm">
            <option>Cash</option>
            <option>GCash</option>
            <option>Maya</option>
            <option>BankTransfer</option>
          </select>
          <input placeholder="Amount Received" defaultValue={booking.amountDue} className="w-full rounded-lg border border-outline-variant px-md py-sm" />
          <input placeholder="Reference Number (optional)" value={referenceNumber} onChange={(e) => setReferenceNumber(e.target.value)} className="w-full rounded-lg border border-outline-variant px-md py-sm" />
          <textarea placeholder="Notes (optional)" className="w-full rounded-lg border border-outline-variant p-md" rows={2} />
        </div>
      </Modal>

      <Modal
        isOpen={waiveOpen}
        onClose={() => setWaiveOpen(false)}
        title="Waive Professional Fee"
        footer={
          <>
            <Button variant="secondary" onClick={() => setWaiveOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                updateBooking({ paymentStatus: "Waived", isProfessionalFeeWaived: true });
                setWaiveOpen(false);
              }}
            >
              Confirm Waiver
            </Button>
          </>
        }
      >
        <textarea
          placeholder="Reason (minimum 5 characters)"
          className="w-full rounded-lg border border-outline-variant p-md"
          rows={3}
        />
      </Modal>

      <Modal
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel Booking"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelOpen(false)}>
              Keep Booking
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                updateBooking({ status: "Cancelled" });
                setCancelOpen(false);
              }}
            >
              Confirm Cancel
            </Button>
          </>
        }
      >
        <textarea
          placeholder="Reason (minimum 5 characters)"
          className="w-full rounded-lg border border-outline-variant p-md"
          rows={3}
        />
      </Modal>

      {/* Receipt/print modal — Staff.md §3: OR number, patient/doctor, services,
          date, amount, method, reference, staff name, timestamp. */}
      <Modal isOpen={receiptOpen} onClose={() => setReceiptOpen(false)} title="Receipt" footer={<Button onClick={() => setReceiptOpen(false)}>Close</Button>}>
        <div className="space-y-sm text-body-md">
          <p className="text-center text-headline-sm text-on-surface">OR #{orNumber}</p>
          <div className="border-t border-outline-variant pt-sm">
            <Field label="Patient" value={patient?.fullName ?? "—"} />
            <Field label="Doctor" value={doctor?.name ?? "—"} />
            <Field label="Services" value={booking.serviceNames.join(", ")} />
            <Field label="Date" value={booking.appointmentDate} />
            <Field label="Amount" value={`₱${booking.amountDue}`} />
            <Field label="Method" value={paymentMethod} />
            {referenceNumber && <Field label="Reference #" value={referenceNumber} />}
            <Field label="Staff" value="Jordan Reyes" />
            <Field label="Timestamp" value={new Date().toLocaleString()} />
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-label-sm text-on-surface-variant">{label}</p>
      <p className="text-body-md text-on-surface">{value}</p>
    </div>
  );
}
