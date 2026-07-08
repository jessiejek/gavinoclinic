"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AppShell } from "@/components/shell/AppShell";
import { Icon } from "@/components/ui/Icon";
import { mockDoctors } from "@/data/mock";

// Stitch doctor_profile_settings.
export default function DoctorProfilePage() {
  const me = mockDoctors[0];

  return (
    <AppShell role="doctor">
      <Card className="mx-auto max-w-[40rem] space-y-lg">
        <div className="flex items-center gap-lg">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-container-high">
            <Icon name="person" className="text-[32px] text-on-surface-variant" />
          </div>
          <Button variant="secondary">Change Photo</Button>
        </div>

        <div className="space-y-md">
          <div className="space-y-xs">
            <label className="text-label-md text-on-surface-variant">Full Name</label>
            <input defaultValue={me.name} className="w-full rounded-lg border border-outline-variant px-md py-sm" />
          </div>
          <div className="space-y-xs">
            <label className="text-label-md text-on-surface-variant">Specialization</label>
            <input defaultValue={me.specialization} className="w-full rounded-lg border border-outline-variant px-md py-sm" />
          </div>
          <div className="space-y-xs">
            <label className="text-label-md text-on-surface-variant">Bio</label>
            <textarea defaultValue={me.bio} rows={3} className="w-full rounded-lg border border-outline-variant p-md" />
          </div>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
            <div className="space-y-xs">
              <label className="text-label-md text-on-surface-variant">Consultation Fee</label>
              <input defaultValue={me.consultationFee} className="w-full rounded-lg border border-outline-variant px-md py-sm" />
            </div>
            <div className="space-y-xs">
              <label className="text-label-md text-on-surface-variant">License #</label>
              <input defaultValue={me.licenseNumber} className="w-full rounded-lg border border-outline-variant px-md py-sm" />
            </div>
            {/* doctor.md §8: "License #, PTR #, S2 #" — PTR/S2 were missing
                entirely here, not just merged like the admin doctor form. */}
            <div className="space-y-xs">
              <label className="text-label-md text-on-surface-variant">PTR #</label>
              <input defaultValue={me.ptrNumber} className="w-full rounded-lg border border-outline-variant px-md py-sm" />
            </div>
            <div className="space-y-xs">
              <label className="text-label-md text-on-surface-variant">S2 #</label>
              <input defaultValue={me.s2Number} className="w-full rounded-lg border border-outline-variant px-md py-sm" />
            </div>
          </div>
          <Button>Save</Button>
        </div>

        <div className="space-y-sm border-t border-outline-variant pt-lg">
          <p className="text-body-md text-on-surface-variant">Schedule settings summary</p>
          <Link href="/doctor/schedule" className="text-label-md text-primary hover:underline">
            Go to Schedule
          </Link>
        </div>

        <div className="space-y-md border-t border-outline-variant pt-lg">
          <h3 className="text-headline-sm text-on-surface">Change Password</h3>
          <input placeholder="Current Password" type="password" className="w-full rounded-lg border border-outline-variant px-md py-sm" />
          <input placeholder="New Password" type="password" className="w-full rounded-lg border border-outline-variant px-md py-sm" />
          <input placeholder="Confirm Password" type="password" className="w-full rounded-lg border border-outline-variant px-md py-sm" />
          <Button>Update Password</Button>
        </div>
      </Card>
    </AppShell>
  );
}
