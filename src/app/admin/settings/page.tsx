"use client";

import { useRef, useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { mockSettings, mockOperatingHours } from "@/data/mock";

const TABS = [
  { id: "general", label: "General" },
  { id: "hours", label: "Operating Hours" },
  { id: "payments", label: "Payments" },
  { id: "privacy", label: "Privacy & Consent" },
  { id: "branding", label: "Branding" },
];

// "Online" removed from this list — it's a payment_mode (how the whole
// booking is paid), not a payment_method (how an in-person payment was
// tendered); defaultPaymentMode's own "Online" option covers that concept.
const PAYMENT_METHODS = ["Cash", "GCash", "Maya", "BankTransfer"];

// Stitch system_settings_admin — 5 tabs. Previously had zero wired state at
// all (every field was defaultValue-only) — found during the app-wide
// decorative-input sweep.
export default function AdminSettingsPage() {
  const [tab, setTab] = useState("general");
  const [bumpConfirmOpen, setBumpConfirmOpen] = useState(false);
  const [settings, setSettings] = useState(mockSettings);
  const [hours, setHours] = useState(mockOperatingHours);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  function saveSettings() {
    // No backend in this build — commit straight to the shared mock object
    // (module-level, so it survives navigating away and back), the same
    // pattern used for every other mock "write" in this app.
    Object.assign(mockSettings, settings);
    setSavedAt(new Date().toLocaleTimeString());
  }

  function saveHours() {
    hours.forEach((h, i) => Object.assign(mockOperatingHours[i], h));
    setSavedAt(new Date().toLocaleTimeString());
  }

  function toggleMethod(method: string) {
    setSettings((prev) => ({
      ...prev,
      acceptedPaymentMethods: prev.acceptedPaymentMethods.includes(method)
        ? prev.acceptedPaymentMethods.filter((m) => m !== method)
        : [...prev.acceptedPaymentMethods, method],
    }));
  }

  function updateHour(index: number, patch: Partial<(typeof hours)[number]>) {
    setHours((prev) => prev.map((h, i) => (i === index ? { ...h, ...patch } : h)));
  }

  return (
    <AppShell role="admin">
      <Card className="mx-auto max-w-[44rem]">
        {savedAt && <Toast key={savedAt} variant="success" message={`Settings saved at ${savedAt}.`} />}
        <Tabs tabs={TABS} activeId={tab} onChange={setTab} className="mb-lg" />

        {tab === "general" && (
          <div className="space-y-md">
            <input
              placeholder="Clinic Name*"
              value={settings.clinicName}
              onChange={(e) => setSettings({ ...settings, clinicName: e.target.value })}
              className="w-full rounded-lg border border-outline-variant px-md py-sm"
            />
            <input
              placeholder="Address*"
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="w-full rounded-lg border border-outline-variant px-md py-sm"
            />
            <input
              placeholder="Contact"
              value={settings.contactNumber ?? ""}
              onChange={(e) => setSettings({ ...settings, contactNumber: e.target.value })}
              className="w-full rounded-lg border border-outline-variant px-md py-sm"
            />
            <input
              placeholder="Email"
              value={settings.email ?? ""}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="w-full rounded-lg border border-outline-variant px-md py-sm"
            />
            <textarea
              placeholder="Description"
              value={settings.description ?? ""}
              onChange={(e) => setSettings({ ...settings, description: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-outline-variant p-md"
            />
            <Button onClick={saveSettings}>Save</Button>
          </div>
        )}

        {tab === "hours" && (
          <div className="space-y-sm">
            {hours.map((h, i) => (
              <div key={h.day} className="flex items-center gap-md">
                <span className="w-16 text-body-md">{h.day}</span>
                <input
                  type="time"
                  value={h.openTime}
                  disabled={h.isClosed}
                  onChange={(e) => updateHour(i, { openTime: e.target.value })}
                  className="rounded-lg border border-outline-variant px-md py-xs disabled:opacity-50"
                />
                <span>–</span>
                <input
                  type="time"
                  value={h.closeTime}
                  disabled={h.isClosed}
                  onChange={(e) => updateHour(i, { closeTime: e.target.value })}
                  className="rounded-lg border border-outline-variant px-md py-xs disabled:opacity-50"
                />
                <label className="ml-auto flex items-center gap-sm text-label-md text-on-surface-variant">
                  <input
                    type="checkbox"
                    checked={h.isClosed}
                    onChange={(e) => updateHour(i, { isClosed: e.target.checked })}
                    className="h-5 w-5"
                  />
                  Closed
                </label>
              </div>
            ))}
            <Button className="mt-md" onClick={saveHours}>Save</Button>
          </div>
        )}

        {tab === "payments" && (
          <div className="space-y-md">
            <select
              value={settings.defaultPaymentMode}
              onChange={(e) => setSettings({ ...settings, defaultPaymentMode: e.target.value as typeof settings.defaultPaymentMode })}
              className="w-full rounded-lg border border-outline-variant px-md py-sm"
            >
              <option value="PayAtClinic">Pay at Clinic</option>
              <option value="Online">Online</option>
            </select>
            <div className="space-y-sm">
              {PAYMENT_METHODS.map((m) => (
                <label key={m} className="flex items-center gap-sm text-body-md">
                  <input
                    type="checkbox"
                    checked={settings.acceptedPaymentMethods.includes(m)}
                    onChange={() => toggleMethod(m)}
                    className="h-5 w-5"
                  />
                  {m}
                </label>
              ))}
            </div>
            <textarea
              placeholder="Refund Policy"
              value={settings.refundPolicy ?? ""}
              onChange={(e) => setSettings({ ...settings, refundPolicy: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-outline-variant p-md"
            />
            <Button onClick={saveSettings}>Save</Button>
          </div>
        )}

        {tab === "privacy" && (
          <div className="space-y-md">
            <textarea
              placeholder="Privacy Policy Text"
              value={settings.privacyPolicyText ?? ""}
              onChange={(e) => setSettings({ ...settings, privacyPolicyText: e.target.value })}
              rows={5}
              className="w-full rounded-lg border border-outline-variant p-md"
            />
            <Button onClick={saveSettings}>Save</Button>
            <p className="text-label-md text-on-surface-variant">Current Consent Version: {settings.consentVersion}</p>
            <Button
              variant="secondary"
              onClick={() => {
                if (!bumpConfirmOpen) {
                  setBumpConfirmOpen(true);
                  return;
                }
                setSettings((prev) => ({ ...prev, consentVersion: prev.consentVersion + 1 }));
                Object.assign(mockSettings, { consentVersion: settings.consentVersion + 1 });
                setBumpConfirmOpen(false);
              }}
            >
              Bump Consent Version
            </Button>
            {bumpConfirmOpen && (
              <p className="rounded-lg bg-amber-50 px-md py-sm text-label-md text-amber-700">
                This will re-trigger the consent banner for every patient.
              </p>
            )}
          </div>
        )}

        {tab === "branding" && (
          <div className="space-y-md">
            <div className="flex items-center gap-md">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setSettings({ ...settings, logoUrl: URL.createObjectURL(file) });
                }}
              />
              <Button variant="secondary" onClick={() => logoInputRef.current?.click()}>Upload Logo</Button>
              {settings.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- local object URL preview, not an optimizable remote asset
                <img src={settings.logoUrl} alt="Clinic logo preview" className="h-12 w-12 rounded border border-outline-variant object-cover" />
              )}
            </div>
            <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
              <div className="flex items-center gap-sm">
                <input
                  type="color"
                  value={settings.primaryColor ?? "#000000"}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  className="h-10 w-10 rounded border border-outline-variant"
                />
                <input
                  value={settings.primaryColor ?? ""}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  className="flex-1 rounded-lg border border-outline-variant px-md py-sm"
                />
              </div>
              <div className="flex items-center gap-sm">
                <input
                  type="color"
                  value={settings.secondaryColor ?? "#000000"}
                  onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                  className="h-10 w-10 rounded border border-outline-variant"
                />
                <input
                  value={settings.secondaryColor ?? ""}
                  onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                  className="flex-1 rounded-lg border border-outline-variant px-md py-sm"
                />
              </div>
            </div>
            <div className="flex items-center gap-md">
              <input
                ref={faviconInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setSettings({ ...settings, faviconUrl: URL.createObjectURL(file) });
                }}
              />
              <Button variant="secondary" onClick={() => faviconInputRef.current?.click()}>Upload Favicon</Button>
              {settings.faviconUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- local object URL preview, not an optimizable remote asset
                <img src={settings.faviconUrl} alt="Favicon preview" className="h-8 w-8 rounded border border-outline-variant object-cover" />
              )}
            </div>
            <input
              placeholder="Website URL"
              value={settings.websiteUrl ?? ""}
              onChange={(e) => setSettings({ ...settings, websiteUrl: e.target.value })}
              className="w-full rounded-lg border border-outline-variant px-md py-sm"
            />
            <Button onClick={saveSettings}>Save</Button>
          </div>
        )}
      </Card>
    </AppShell>
  );
}
