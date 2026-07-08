"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { DataTable } from "@/components/ui/DataTable";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { mockDoctors } from "@/data/mock";

// Stitch doctors_management.
export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState(mockDoctors);
  const [deactivating, setDeactivating] = useState<string | null>(null);
  const target = doctors.find((d) => d.id === deactivating);

  function confirmDeactivate() {
    if (!deactivating) return;
    setDoctors((prev) => prev.map((d) => (d.id === deactivating ? { ...d, status: "Inactive" } : d)));
    const idx = mockDoctors.findIndex((d) => d.id === deactivating);
    if (idx !== -1) mockDoctors[idx] = { ...mockDoctors[idx], status: "Inactive" };
    setDeactivating(null);
  }

  return (
    <AppShell role="admin">
      <div className="space-y-lg">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <h2 className="text-headline-lg text-on-surface">Doctors Management</h2>
          <Link href="/admin/doctors/new">
            <Button>+ Add Doctor</Button>
          </Link>
        </div>

        <DataTable
          columns={[
            { header: "Name", render: (d) => d.name },
            { header: "Specialization", render: (d) => d.specialization },
            { header: "Fee", render: (d) => `₱${d.consultationFee}` },
            {
              header: "Working Days",
              render: (d) => (
                <div className="flex flex-wrap gap-1">
                  {d.schedule.filter((s) => s.isActive).map((s) => (
                    <span key={s.day} className="rounded bg-surface-container-high px-1.5 py-0.5 text-[10px] text-on-surface-variant">
                      {s.day}
                    </span>
                  ))}
                </div>
              ),
            },
            { header: "Status", render: (d) => <StatusPill status={d.status ?? "Active"} /> },
            {
              header: "Actions",
              align: "right",
              render: (d) => (
                <div className="flex justify-end gap-sm">
                  <Link href={`/admin/doctors/${d.id}/edit`}>
                    <Button variant="secondary">Edit</Button>
                  </Link>
                  <Button variant="danger" onClick={() => setDeactivating(d.id)}>
                    Deactivate
                  </Button>
                </div>
              ),
            },
          ]}
          rows={doctors}
          rowKey={(d) => d.id}
        />
      </div>

      <Modal
        isOpen={deactivating !== null}
        onClose={() => setDeactivating(null)}
        title="Deactivate Doctor"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeactivating(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDeactivate}>Confirm</Button>
          </>
        }
      >
        <p className="text-body-md text-on-surface-variant">
          Deactivate {target?.name}? They will no longer appear in patient-facing booking.
        </p>
      </Modal>
    </AppShell>
  );
}
