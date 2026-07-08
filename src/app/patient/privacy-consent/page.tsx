"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

// Stitch screen_3_privacy_consent. Per Patient.md §2: checkbox required,
// server rejects if submitted consentVersion doesn't match current settings
// (not modeled here — mock data only, per §1 scope).
export default function PrivacyConsentPage() {
  const router = useRouter();
  const [accepted, setAccepted] = useState(false);

  return (
    <AppShell role="patient">
      <Card className="mx-auto max-w-[40rem]">
        <h2 className="mb-md text-headline-md text-on-surface">Privacy Consent</h2>
        <div className="mb-lg max-h-64 overflow-y-auto rounded-lg border border-outline-variant bg-surface-container-low p-md text-body-md text-on-surface-variant">
          <p>
            Dr. Grace Gavino Medical Clinic collects and processes your personal and medical
            information solely for the purpose of providing clinical care, scheduling appointments,
            and maintaining accurate medical records. Your data will not be shared with third
            parties without your explicit consent, except where required by law.
          </p>
        </div>
        <label className="mb-lg flex items-center gap-sm text-body-md text-on-surface">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="h-5 w-5 rounded border-outline-variant text-primary focus:ring-primary/20"
          />
          I accept the privacy policy
        </label>
        <Button disabled={!accepted} className="w-full" onClick={() => router.push("/patient/dashboard")}>
          Submit
        </Button>
      </Card>
    </AppShell>
  );
}
