"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { mockStaff } from "@/data/mock";

// Stitch staff_management.
export default function AdminStaffPage() {
  const [staff, setStaff] = useState(mockStaff);
  // admin.md §9: Invite Staff form was decorative — "Send Invite" had no
  // onClick at all, and Revoke didn't remove the pending invite.
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  function toggleStatus(id: string) {
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, status: s.status === "Active" ? "Inactive" : "Active" } : s)));
  }

  function revoke(id: string) {
    setStaff((prev) => prev.filter((s) => s.id !== id));
  }

  function sendInvite() {
    if (!fullName.trim() || !email.trim()) return;
    setStaff((prev) => [
      ...prev,
      { id: `st${Date.now()}`, fullName, email: email.trim().toLowerCase(), role: "Staff", status: "Invited" },
    ]);
    setFullName("");
    setEmail("");
    setPhone("");
  }

  return (
    <AppShell role="admin">
      <div className="space-y-lg">
        <h2 className="text-headline-lg text-on-surface">Staff Management</h2>

        <Card>
          <h3 className="mb-md text-headline-sm text-on-surface">Invite Staff</h3>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name*"
              className="rounded-lg border border-outline-variant px-md py-sm"
            />
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email* (normalized to lowercase)"
              className="rounded-lg border border-outline-variant px-md py-sm"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone"
              className="rounded-lg border border-outline-variant px-md py-sm"
            />
          </div>
          <Button className="mt-md" onClick={sendInvite} disabled={!fullName.trim() || !email.trim()}>
            Send Invite
          </Button>
        </Card>

        <DataTable
          columns={[
            { header: "Full Name", render: (s) => s.fullName },
            { header: "Email", render: (s) => s.email },
            { header: "Role", render: (s) => s.role },
            { header: "Status", render: (s) => <StatusPill status={s.status} /> },
            {
              header: "Action",
              align: "right",
              render: (s) =>
                s.status === "Invited" ? (
                  <Button variant="danger" onClick={() => revoke(s.id)}>Revoke</Button>
                ) : (
                  <Button variant="secondary" onClick={() => toggleStatus(s.id)}>
                    {s.status === "Active" ? "Deactivate" : "Activate"}
                  </Button>
                ),
            },
          ]}
          rows={staff}
          rowKey={(s) => s.id}
        />
      </div>
    </AppShell>
  );
}
