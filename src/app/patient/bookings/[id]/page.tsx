"use client";

import { use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { BookingTimeline } from "@/components/ui/BookingTimeline";
import { mockBookings } from "@/data/mock";

const TIMELINE = ["Pending", "Confirmed", "CheckedIn", "Completed"];

// Stitch screen_14_booking_detail_states — 4 states driven by the booking's
// actual status/paymentStatus (per React-Conversion-Guide.md §4: one
// component with a variant derived from data, not 4 separate components).
export default function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const booking = mockBookings.find((b) => b.id === id);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [proofOpen, setProofOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);

  if (!booking) notFound();

  const isClosed = ["Cancelled", "NoShow", "Expired"].includes(booking.status);
  const isUpcoming = ["Confirmed", "CheckedIn"].includes(booking.status);
  const isCompleted = booking.status === "Completed";
  // Patient.md §7's actual documented conditions — previously this checked
  // status==="Completed" for both, which doesn't match either spec'd rule
  // (found during the flow-completeness audit).
  const canShowReceipt = ["Paid", "Waived"].includes(booking.paymentStatus);
  const canSubmitProof =
    booking.paymentMode === "Online" &&
    booking.paymentStatus === "Unpaid" &&
    ["Pending", "OnHold"].includes(booking.status);
  const timelineIndex = TIMELINE.indexOf(booking.status);
  const orNumber = `OR-${booking.id.toUpperCase()}`;

  return (
    <AppShell role="patient">
      <div className="mx-auto max-w-[40rem] space-y-lg">
        {isClosed && (
          <p className="rounded-lg bg-surface-container-low px-md py-sm text-label-md text-on-surface-variant">
            This booking is no longer active.
          </p>
        )}

        <Card>
          <div className="mb-md flex items-start justify-between">
            <div>
              <h1 className="text-headline-md text-on-surface">{booking.doctorName}</h1>
              <p className="text-body-md text-on-surface-variant">{booking.serviceNames.join(", ")}</p>
            </div>
            <StatusPill status={booking.status} />
          </div>
          <div className="mb-md flex flex-wrap gap-md text-label-md text-on-surface-variant">
            <span>{booking.appointmentDate}</span>
            <span>{booking.slotStartTime} - {booking.slotEndTime}</span>
            {booking.queueNumber && <span>Queue #{booking.queueNumber}</span>}
          </div>

          {!isClosed && (
            <div className="mb-md">
              <BookingTimeline steps={TIMELINE} currentIndex={timelineIndex} />
            </div>
          )}

          <div className="mb-md flex flex-wrap items-center gap-sm text-body-md">
            <span className="font-bold">Amount Due:</span> ₱{booking.amountDue}
            <StatusPill status={booking.paymentStatus} />
            {booking.isProfessionalFeeWaived && (
              <span className="text-label-sm text-on-surface-variant">
                (PF waived: {booking.professionalFeeWaivedReason})
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-md text-label-sm text-on-surface-variant">
            <span>Payment mode: {booking.paymentMode === "PayAtClinic" ? "Pay at Clinic" : "Online"}</span>
            <span>Created: {booking.createdAt}</span>
          </div>
        </Card>

        {canShowReceipt && (
          <Card className="flex flex-wrap items-center justify-between gap-md">
            <p className="text-body-md text-on-surface">Receipt available</p>
            <Button variant="secondary" onClick={() => setReceiptOpen(true)}>
              View / Print Receipt
            </Button>
          </Card>
        )}

        {isCompleted && (
          <Card className="flex flex-wrap items-center justify-between gap-md">
            <div>
              <h3 className="text-headline-sm text-on-surface">How was your visit?</h3>
              <p className="text-label-md text-on-surface-variant">Share your experience with {booking.doctorName}.</p>
            </div>
            <Link href={`/patient/reviews/${booking.id}`}>
              <Button>Leave a Review</Button>
            </Link>
          </Card>
        )}

        {canSubmitProof && (
          <Card className="flex flex-wrap items-center justify-between gap-md">
            <p className="text-body-md text-on-surface">Payment not yet collected.</p>
            <Button onClick={() => setProofOpen(true)}>Submit Payment Proof</Button>
          </Card>
        )}

        {isUpcoming && (
          <Card>
            <Button variant="danger" onClick={() => setCancelOpen(true)}>
              Cancel Booking
            </Button>
          </Card>
        )}

        {!isClosed && (
          <div className="flex gap-lg text-label-md text-primary">
            <Link href="/patient/documents" className="hover:underline">
              Jump to My Documents
            </Link>
            <Link href="/patient/lab-results" className="hover:underline">
              Jump to My Labs
            </Link>
          </div>
        )}
        {isClosed && (
          <div className="flex gap-lg text-label-md text-primary">
            <Link href="/patient/documents" className="hover:underline">
              My Documents
            </Link>
            <Link href="/patient/lab-results" className="hover:underline">
              My Labs
            </Link>
          </div>
        )}
      </div>

      <Modal
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel Booking"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelOpen(false)}>
              Keep Booking
            </Button>
            <Button variant="danger" onClick={() => setCancelOpen(false)}>
              Confirm Cancel
            </Button>
          </>
        }
      >
        <p className="mb-md text-body-md text-on-surface-variant">Are you sure you want to cancel this booking?</p>
        <textarea
          placeholder="Reason (optional)"
          className="w-full rounded-lg border border-outline-variant p-md text-body-md"
          rows={3}
        />
      </Modal>

      <Modal
        isOpen={proofOpen}
        onClose={() => setProofOpen(false)}
        title="Submit Payment Proof"
        footer={
          <>
            <Button variant="secondary" onClick={() => setProofOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setProofOpen(false)}>Submit</Button>
          </>
        }
      >
        <div className="space-y-md">
          <input placeholder="Reference Number" className="w-full rounded-lg border border-outline-variant px-md py-md" />
          <div className="rounded-lg border border-dashed border-outline-variant p-lg text-center text-body-md text-on-surface-variant">
            Drop a screenshot here
          </div>
        </div>
      </Modal>

      {/* Patient.md §7: "modal with OR number, names, services, amount,
          method, reference, cashier, waived reason." */}
      <Modal
        isOpen={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        title="Receipt"
        footer={<Button onClick={() => setReceiptOpen(false)}>Close</Button>}
      >
        <div className="space-y-sm text-body-md">
          <p className="text-center text-headline-sm text-on-surface">OR #{orNumber}</p>
          <div className="border-t border-outline-variant pt-sm">
            <ReceiptField label="Doctor" value={booking.doctorName} />
            <ReceiptField label="Services" value={booking.serviceNames.join(", ")} />
            <ReceiptField label="Date" value={booking.appointmentDate} />
            <ReceiptField label="Amount" value={`₱${booking.totalFee}`} />
            <ReceiptField label="Method" value={booking.paymentMode === "PayAtClinic" ? "Pay at Clinic" : "Online"} />
            {booking.professionalFeeWaivedReason && (
              <ReceiptField label="Waived Reason" value={booking.professionalFeeWaivedReason} />
            )}
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}

function ReceiptField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-label-sm text-on-surface-variant">{label}</p>
      <p className="text-body-md text-on-surface">{value}</p>
    </div>
  );
}
