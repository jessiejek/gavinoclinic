"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { mockPatient } from "@/data/mock";

const TABS = [
  { id: "info", label: "Profile Info" },
  { id: "password", label: "Change Password" },
  { id: "consent", label: "Privacy Consent" },
];

// Stitch screen_21_profile — 3 tabs per Patient.md §13.
export default function PatientProfilePage() {
  const [tab, setTab] = useState("info");
  const [dateOfBirth, setDateOfBirth] = useState(mockPatient.dateOfBirth);

  return (
    <AppShell role="patient">
      <Card className="mx-auto max-w-[40rem]">
        <Tabs tabs={TABS} activeId={tab} onChange={setTab} className="mb-lg" />

        {tab === "info" && (
          <div className="space-y-md">
            <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
              <Field label="First Name" defaultValue={mockPatient.firstName} />
              <Field label="Middle Name" defaultValue={mockPatient.middleName} />
              <Field label="Last Name" defaultValue={mockPatient.lastName} />
            </div>
            <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
              <div className="space-y-xs">
                <label className="text-label-md text-on-surface-variant">Date of Birth</label>
                <DatePicker value={dateOfBirth} onChange={setDateOfBirth} />
              </div>
              <Field label="Sex" defaultValue={mockPatient.sex} />
            </div>
            <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
              <Field label="Civil Status" defaultValue={mockPatient.civilStatus} />
              <Field label="Blood Type" defaultValue={mockPatient.bloodType} />
            </div>
            <Field label="Contact Number" defaultValue={mockPatient.contactNumber} />
            <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
              <Field label="Address" defaultValue={mockPatient.address} />
              <Field label="City" defaultValue={mockPatient.city} />
              <Field label="Zip Code" defaultValue={mockPatient.zipCode} />
            </div>
            <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
              <Field label="Emergency Contact Name" defaultValue={mockPatient.emergencyContactName} />
              <Field label="Relationship" defaultValue={mockPatient.emergencyContactRelationship} />
              <Field label="Emergency Contact Number" defaultValue={mockPatient.emergencyContactNumber} />
            </div>
            <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
              <Field label="HMO Provider" defaultValue={mockPatient.hmoProvider} />
              <Field label="HMO Card #" defaultValue={mockPatient.hmoCardNumber} />
            </div>
            <Field label="PhilHealth #" defaultValue={mockPatient.philHealthNumber} />
            <div className="space-y-xs">
              <label className="text-label-md text-on-surface-variant">Email</label>
              <input
                readOnly
                value={mockPatient.email}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-md py-sm text-body-md text-on-surface-variant"
              />
              <p className="text-label-sm text-on-surface-variant">Contact staff to update your email.</p>
            </div>
            <Button>Save</Button>
          </div>
        )}

        {tab === "password" && (
          <div className="space-y-md">
            <Field label="Current Password" type="password" />
            <Field label="New Password" type="password" />
            <p className="text-label-sm text-on-surface-variant">Strength: Fair</p>
            <Field label="Confirm Password" type="password" />
            <Button>Update Password</Button>
          </div>
        )}

        {tab === "consent" && (
          <div className="space-y-md text-body-md text-on-surface-variant">
            {mockPatient.consentedAt ? (
              <p>You accepted the privacy policy (version {mockPatient.consentVersion}).</p>
            ) : (
              <p>You have not yet accepted the current privacy policy. Visit Privacy Consent to review it.</p>
            )}
          </div>
        )}
      </Card>
    </AppShell>
  );
}

function Field({ label, defaultValue, type = "text" }: { label: string; defaultValue?: string; type?: string }) {
  return (
    <div className="space-y-xs">
      <label className="text-label-md text-on-surface-variant">{label}</label>
      <input
        type={type}
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-md focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
    </div>
  );
}
