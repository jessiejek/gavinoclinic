"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { mockDoctors } from "@/data/mock";

// Stitch screen_4_browse_doctors.
export default function BrowseDoctorsPage() {
  return (
    <AppShell role="patient">
      <div className="space-y-lg">
        <h2 className="text-headline-lg text-on-surface">Browse Doctors</h2>

        <Card className="flex flex-col gap-md sm:flex-row">
          <select className="rounded-lg border border-outline-variant px-md py-sm text-body-md">
            <option>All Specializations</option>
            {[...new Set(mockDoctors.map((d) => d.specialization))].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select className="rounded-lg border border-outline-variant px-md py-sm text-body-md">
            <option>Alphabetical</option>
            <option>Soonest Available</option>
          </select>
        </Card>

        <div className="grid grid-cols-1 gap-lg sm:grid-cols-2 lg:grid-cols-3">
          {mockDoctors.map((doc) => (
            <Card key={doc.id}>
              <div className="mb-md flex items-center gap-md">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-container-high">
                  <Icon name="person" className="text-[28px] text-on-surface-variant" />
                </div>
                <div>
                  <h3 className="text-headline-sm text-on-surface">{doc.name}</h3>
                  <p className="text-label-md text-on-surface-variant">{doc.specialization}</p>
                </div>
              </div>
              <div className="mb-md flex items-center justify-between">
                <div className="flex items-center gap-xs">
                  <Icon name="star" className="text-sm text-tertiary" />
                  <span className="text-label-sm font-bold">{doc.rating}</span>
                  <span className="text-label-sm text-on-surface-variant">({doc.reviewCount})</span>
                </div>
                <StatusPill status={doc.dayStatus} />
              </div>
              <Link href={`/patient/doctors/${doc.id}`}>
                <Button variant="secondary" className="w-full">
                  View Profile
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
