"use client";

import { use, useState } from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { BookingTimeline } from "@/components/ui/BookingTimeline";
import { mockBookings, mockPatientSummaries, mockDoctors } from "@/data/mock";

const TIMELINE = ["Pending", "ProofSubmitted", "Confirmed", "Completed"];

// Stitch booking_detail_states_admin — 6 states driven by booking/payment
// status, per React-Conversion-Guide.md §4. The most complex single screen
// in the app per Stitch-04's own goal statement.
export default function AdminBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [bookings, setBookings] = useState(mockBookings);
  const booking = bookings.find((b) => b.id === id);
  const [reasonModal, setReasonModal] = useState<"confirm" | "reject" | "cancel" | null>(null);
  const [waiveOpen, setWaiveOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  // Shared across the Reject/Cancel/Waive/Refund modals — only one is ever
  // open at a time, and each clears it on close so text never leaks between
  // modal types.
  const [reasonText, setReasonText] = useState("");
  const [refundAmount, setRefundAmount] = useState("");

  if (!booking) notFound();

  const patient = mockPatientSummaries.find((p) => p.id === booking.patientId);
  const doctor = mockDoctors.find((d) => d.id === booking.doctorId);

  function update(patch: Partial<typeof booking>) {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  const timelineIndex = TIMELINE.indexOf(booking.status);
  const orNumber = `OR-${booking.id.toUpperCase()}`;

  return (
    <AppShell role="admin">
      <div className="mx-auto max-w-[40rem] space-y-lg">
        {/* Patient/Doctor/Appointment/Payment info cards — admin.md §3 */}
        {patient && (
          <Card>
            <h2 className="mb-md text-headline-sm text-on-surface">Patient</h2>
            <div className="grid grid-cols-2 gap-md text-body-md sm:grid-cols-3">
              <InfoField label="Name" value={patient.fullName} />
              <InfoField label="Code" value={patient.patientCode} />
              <InfoField label="Contact" value={patient.contactNumber} />
              <InfoField label="Email" value={patient.email} />
            </div>
          </Card>
        )}

        {doctor && (
          <Card>
            <h2 className="mb-md text-headline-sm text-on-surface">Doctor</h2>
            <div className="grid grid-cols-2 gap-md text-body-md">
              <InfoField label="Name" value={doctor.name} />
              <InfoField label="Specialization" value={doctor.specialization} />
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
          <div className="mb-md">
            <BookingTimeline steps={TIMELINE} currentIndex={timelineIndex} />
          </div>
          <div className="flex flex-wrap gap-md text-label-md text-on-surface-variant">
            <span>{booking.appointmentDate}</span>
            <StatusPill status={booking.paymentStatus} />
          </div>
        </Card>

        <Card>
          <h2 className="mb-md text-headline-sm text-on-surface">Payment</h2>
          <div className="grid grid-cols-2 gap-md text-body-md sm:grid-cols-3">
            <InfoField label="Mode" value={booking.paymentMode === "PayAtClinic" ? "Pay at Clinic" : "Online"} />
            <InfoField label="Amount Due" value={`₱${booking.amountDue}`} />
            {(booking.paymentStatus === "Paid" || booking.paymentStatus === "Waived") && (
              <InfoField label="OR Number" value={orNumber} />
            )}
          </div>
        </Card>

        <Card className="flex flex-wrap gap-md">
          {booking.status === "Pending" && (
            <>
              <Button onClick={() => update({ status: "Confirmed" })}>Confirm Booking</Button>
              <Button variant="danger" onClick={() => setReasonModal("reject")}>Reject Booking</Button>
            </>
          )}
          {booking.status === "ProofSubmitted" && (
            <>
              <Button onClick={() => update({ status: "Confirmed", paymentStatus: "Paid" })}>Confirm Payment</Button>
              <Button variant="danger" onClick={() => setReasonModal("reject")}>Reject Proof</Button>
            </>
          )}
          {booking.status === "Confirmed" && (
            <>
              <Button onClick={() => update({ status: "Completed" })}>Mark Complete</Button>
              <Button variant="secondary" onClick={() => update({ status: "NoShow" })}>Mark No Show</Button>
              <Button variant="secondary" onClick={() => update({ status: "Rescheduled" })}>Reschedule</Button>
              <Button variant="danger" onClick={() => setReasonModal("cancel")}>Cancel Booking</Button>
            </>
          )}
          {booking.status === "Completed" && (
            <>
              <Button variant="secondary" onClick={() => setReceiptOpen(true)}>Print Receipt</Button>
              <Button variant="secondary" disabled>
                Download Visit Summary
                <span className="ml-xs rounded bg-surface-container-high px-1 text-[10px]">Coming soon</span>
              </Button>
            </>
          )}
          {booking.paymentStatus === "Unpaid" && <Button variant="secondary" onClick={() => setWaiveOpen(true)}>Waive Payment</Button>}
          {booking.paymentStatus === "Paid" && <Button variant="secondary" onClick={() => setRefundOpen(true)}>Refund Payment</Button>}
        </Card>
      </div>

      <Modal
        isOpen={reasonModal !== null}
        onClose={() => { setReasonModal(null); setReasonText(""); }}
        title={reasonModal === "cancel" ? "Cancel Booking" : "Reject"}
        footer={
          <>
            <Button variant="secondary" onClick={() => { setReasonModal(null); setReasonText(""); }}>Back</Button>
            <Button
              variant="danger"
              disabled={!reasonText.trim()}
              onClick={() => {
                // Patient.md's BookingStatus enum has no separate "Rejected" value,
                // so Reject Booking/Reject Proof/Cancel Booking all terminate in
                // "Cancelled" — the only terminal-negative status that exists.
                // Open question (not resolved here, per Gaps.md's own rule against
                // guessing): should "Reject Proof" instead revert the booking to
                // "Pending" so the patient can resubmit, rather than cancelling
                // outright? Left as Cancelled until that's confirmed.
                update({ status: "Cancelled", cancellationReason: reasonText });
                setReasonModal(null);
                setReasonText("");
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <textarea
          placeholder="Reason (required)"
          value={reasonText}
          onChange={(e) => setReasonText(e.target.value)}
          className="w-full rounded-lg border border-outline-variant p-md"
          rows={3}
        />
      </Modal>

      <Modal
        isOpen={waiveOpen}
        onClose={() => { setWaiveOpen(false); setReasonText(""); }}
        title="Waive Payment"
        footer={
          <>
            <Button variant="secondary" onClick={() => { setWaiveOpen(false); setReasonText(""); }}>Cancel</Button>
            <Button
              disabled={!reasonText.trim()}
              onClick={() => {
                update({ paymentStatus: "Waived", waivedReason: reasonText });
                setWaiveOpen(false);
                setReasonText("");
              }}
            >
              Confirm Waiver
            </Button>
          </>
        }
      >
        <textarea
          placeholder="Reason (required)"
          value={reasonText}
          onChange={(e) => setReasonText(e.target.value)}
          className="w-full rounded-lg border border-outline-variant p-md"
          rows={3}
        />
      </Modal>

      <Modal
        isOpen={refundOpen}
        onClose={() => { setRefundOpen(false); setReasonText(""); setRefundAmount(""); }}
        title="Refund Payment"
        footer={
          <>
            <Button variant="secondary" onClick={() => { setRefundOpen(false); setReasonText(""); setRefundAmount(""); }}>Cancel</Button>
            <Button
              variant="danger"
              disabled={!reasonText.trim() || !refundAmount.trim()}
              onClick={() => {
                update({ paymentStatus: "Refunded", refundReason: reasonText, refundAmount: Number(refundAmount) || 0 });
                setRefundOpen(false);
                setReasonText("");
                setRefundAmount("");
              }}
            >
              Confirm Refund
            </Button>
          </>
        }
      >
        <div className="space-y-md">
          <textarea
            placeholder="Reason (required)"
            value={reasonText}
            onChange={(e) => setReasonText(e.target.value)}
            className="w-full rounded-lg border border-outline-variant p-md"
            rows={3}
          />
          <input
            placeholder="Amount"
            value={refundAmount}
            onChange={(e) => setRefundAmount(e.target.value)}
            className="w-full rounded-lg border border-outline-variant px-md py-sm"
          />
        </div>
      </Modal>

      <Modal isOpen={receiptOpen} onClose={() => setReceiptOpen(false)} title="Receipt" footer={<Button onClick={() => setReceiptOpen(false)}>Close</Button>}>
        <div className="space-y-sm text-body-md">
          <p className="text-center text-headline-sm text-on-surface">OR #{orNumber}</p>
          <div className="border-t border-outline-variant pt-sm">
            <InfoField label="Patient" value={patient?.fullName ?? "—"} />
            <InfoField label="Doctor" value={doctor?.name ?? "—"} />
            <InfoField label="Services" value={booking.serviceNames.join(", ")} />
            <InfoField label="Date" value={booking.appointmentDate} />
            <InfoField label="Amount" value={`₱${booking.amountDue}`} />
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-label-sm text-on-surface-variant">{label}</p>
      <p className="text-body-md text-on-surface">{value}</p>
    </div>
  );
}
