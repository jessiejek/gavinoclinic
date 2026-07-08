"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { mockDocuments, mockBookings } from "@/data/mock";

// Stitch screen_16_documents_upload.
export default function DocumentsPage() {
  const [search, setSearch] = useState("");

  // Patient.md §8: "Can search by title/description/doctor" — doctor is
  // resolved via the document's linked booking.
  const filtered = mockDocuments.filter((doc) => {
    const linkedBooking = mockBookings.find((b) => b.id === doc.bookingId);
    return `${doc.title ?? ""} ${doc.description ?? ""} ${linkedBooking?.doctorName ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  return (
    <AppShell role="patient">
      <div className="space-y-lg">
        <h2 className="text-headline-lg text-on-surface">My Documents</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, description, or doctor..."
          className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-md sm:w-80"
        />

        <Card>
          <div className="mb-md rounded-lg border border-dashed border-outline-variant p-xl text-center text-body-md text-on-surface-variant">
            Drop a file here or click to upload
          </div>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
            <div className="space-y-xs">
              <label className="text-label-md text-on-surface-variant">Link to Booking *</label>
              <select className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-md">
                <option value="">Select a booking</option>
                {mockBookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.doctorName} — {b.appointmentDate}
                  </option>
                ))}
              </select>
              <p className="text-label-sm text-on-surface-variant">Required</p>
            </div>
            <div className="space-y-xs">
              <label className="text-label-md text-on-surface-variant">Title (optional)</label>
              <input className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-md" />
            </div>
          </div>
          <Button className="mt-md">Upload</Button>
        </Card>

        {filtered.length === 0 ? (
          <EmptyState icon="folder_open" message="No documents yet" />
        ) : (
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((doc) => (
              <Card key={doc.id} className="flex items-center gap-md">
                <Icon name="description" className="text-[28px] text-on-surface-variant" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-md text-on-surface">{doc.title ?? doc.fileName}</p>
                  <p className="text-label-sm text-on-surface-variant">{doc.uploadedAt}</p>
                </div>
                <button type="button" className="text-on-surface-variant">
                  <Icon name="download" />
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
