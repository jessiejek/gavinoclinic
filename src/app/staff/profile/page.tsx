"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AppShell } from "@/components/shell/AppShell";
import { Icon } from "@/components/ui/Icon";
import { mockStaff } from "@/data/mock";

// Stitch staff_profile.
export default function StaffProfilePage() {
  const me = mockStaff[0];

  return (
    <AppShell role="staff">
      <Card className="mx-auto max-w-[36rem] space-y-lg">
        <div className="flex items-center gap-lg">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-container-high">
            <Icon name="person" className="text-[32px] text-on-surface-variant" />
          </div>
          <div>
            <Button variant="secondary">Change Photo</Button>
            <p className="mt-xs text-label-sm text-on-surface-variant">jpeg/png/gif/webp, max 5MB</p>
          </div>
        </div>

        <div className="space-y-md">
          <div className="space-y-xs">
            <label className="text-label-md text-on-surface-variant">Full Name</label>
            <input defaultValue={me.fullName} className="w-full rounded-lg border border-outline-variant px-md py-sm" />
          </div>
          <div className="space-y-xs">
            <label className="text-label-md text-on-surface-variant">Contact Number</label>
            <input className="w-full rounded-lg border border-outline-variant px-md py-sm" />
          </div>
          <div className="space-y-xs">
            <label className="text-label-md text-on-surface-variant">Email</label>
            <input readOnly value={me.email} className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-md py-sm text-on-surface-variant" />
          </div>
          <Button>Save</Button>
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
