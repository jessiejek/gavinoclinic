"use client";

import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { mockLabResults, mockBookings } from "@/data/mock";

// Stitch screen_17_lab_results_upload — identical pattern to Documents,
// labeled for lab results with a "Result notes" field instead of Description.
export default function LabResultsPage() {
  return (
    <AppShell role="patient">
      <div className="space-y-lg">
        <h2 className="text-headline-lg text-on-surface">My Lab Results</h2>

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
              <label className="text-label-md text-on-surface-variant">Result Notes (optional)</label>
              <input className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-md" />
            </div>
          </div>
          <Button className="mt-md">Upload</Button>
        </Card>

        {mockLabResults.length === 0 ? (
          <EmptyState icon="science" message="No lab results yet" />
        ) : (
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
            {mockLabResults.map((lab) => (
              <Card key={lab.id} className="flex items-center gap-md">
                <Icon name="science" className="text-[28px] text-on-surface-variant" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-md text-on-surface">{lab.resultTitle ?? lab.fileName}</p>
                  <p className="text-label-sm text-on-surface-variant">{lab.uploadedAt}</p>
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
