"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { mockBookings } from "@/data/mock";

// Stitch payments_queue — pre-filtered to Completed + Unpaid, per Staff.md §4.
export default function PaymentsQueuePage() {
  const [bookings, setBookings] = useState(mockBookings);
  const [activeId, setActiveId] = useState<string | null>(null);

  const queue = bookings.filter((b) => b.status === "Completed" && b.paymentStatus === "Unpaid");
  const totalDue = queue.reduce((sum, b) => sum + b.amountDue, 0);

  function confirmPayment(id: string) {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, paymentStatus: "Paid" } : b)));
    setActiveId(null);
  }

  return (
    <AppShell role="staff">
      <div className="space-y-lg">
        <h2 className="text-headline-lg text-on-surface">Payments / Collection Queue</h2>

        <div className="flex flex-wrap gap-md">
          <Card className="flex-1">
            <p className="text-label-sm uppercase text-on-surface-variant">Ready to collect</p>
            <p className="text-headline-lg text-on-surface">{queue.length}</p>
          </Card>
          <Card className="flex-1">
            <p className="text-label-sm uppercase text-on-surface-variant">Total due</p>
            <p className="text-headline-lg text-on-surface">₱{totalDue.toLocaleString()}</p>
          </Card>
        </div>

        <DataTable
          columns={[
            { header: "Doctor", render: (r) => r.doctorName },
            { header: "Services", render: (r) => r.serviceNames.join(", ") },
            { header: "Date / Queue #", render: (r) => `${r.appointmentDate} · ${r.queueNumber}` },
            { header: "Amount Due", align: "right", render: (r) => `₱${r.amountDue}` },
            { header: "Action", align: "right", render: (r) => <Button onClick={() => setActiveId(r.id)}>Confirm Payment</Button> },
          ]}
          rows={queue}
          rowKey={(r) => r.id}
          emptyMessage="No payments pending collection."
        />
      </div>

      <Modal
        isOpen={activeId !== null}
        onClose={() => setActiveId(null)}
        title="Confirm Payment"
        footer={
          <>
            <Button variant="secondary" onClick={() => setActiveId(null)}>
              Cancel
            </Button>
            <Button onClick={() => activeId && confirmPayment(activeId)}>Confirm</Button>
          </>
        }
      >
        <div className="space-y-md">
          <select className="w-full rounded-lg border border-outline-variant px-md py-sm">
            <option>Cash</option>
            <option>GCash</option>
            <option>Maya</option>
            <option>BankTransfer</option>
          </select>
          <input placeholder="Amount Received" className="w-full rounded-lg border border-outline-variant px-md py-sm" />
        </div>
      </Modal>
    </AppShell>
  );
}
