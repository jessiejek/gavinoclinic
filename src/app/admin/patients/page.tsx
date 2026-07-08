"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { DataTable } from "@/components/ui/DataTable";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { mockPatientSummaries } from "@/data/mock";

const BLANK_NEW_PATIENT = { firstName: "", lastName: "", dateOfBirth: "", contactNumber: "", sex: "" as "" | "Male" | "Female" };

// Stitch patients_list_admin.
export default function AdminPatientsPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [patients, setPatients] = useState(mockPatientSummaries);
  const [newPatient, setNewPatient] = useState(BLANK_NEW_PATIENT);
  const rows = patients.filter((p) =>
    `${p.fullName} ${p.patientCode} ${p.contactNumber} ${p.email}`.toLowerCase().includes(search.toLowerCase()),
  );

  const canCreate = newPatient.firstName.trim() !== "" && newPatient.lastName.trim() !== "" && newPatient.dateOfBirth.trim() !== "" && newPatient.sex !== "";

  function handleCreate() {
    if (!canCreate) return;
    setPatients((prev) => [
      ...prev,
      {
        id: `p-new-${Date.now()}`,
        patientCode: `MF-${Math.floor(1000 + Math.random() * 9000)}`,
        fullName: `${newPatient.firstName.trim()} ${newPatient.lastName.trim()}`,
        sex: newPatient.sex as "Male" | "Female",
        dateOfBirth: newPatient.dateOfBirth,
        contactNumber: newPatient.contactNumber,
        email: "",
        accountStatus: "NoAccount",
      },
    ]);
    setNewPatient(BLANK_NEW_PATIENT);
    setAddOpen(false);
  }

  return (
    <AppShell role="admin">
      <div className="space-y-lg">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <h2 className="text-headline-lg text-on-surface">Patients</h2>
          <Button onClick={() => setAddOpen(true)}>+ Add Patient</Button>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search patients..."
          className="w-full rounded-lg border border-outline-variant px-md py-sm sm:w-80"
        />
        <DataTable
          columns={[
            { header: "Code", render: (p) => p.patientCode },
            { header: "Full Name", render: (p) => p.fullName },
            { header: "Account", render: (p) => <StatusPill status={p.accountStatus} /> },
            { header: "Contact", render: (p) => p.contactNumber },
            { header: "Email", render: (p) => p.email },
          ]}
          rows={rows}
          rowKey={(p) => p.id}
          onRowClick={(p) => router.push(`/admin/patients/${p.id}`)}
          renderMobileCard={(p) => (
            <div className="space-y-xs">
              <div className="flex items-center justify-between">
                <p className="text-body-md font-medium text-on-surface">{p.fullName}</p>
                <StatusPill status={p.accountStatus} />
              </div>
              <p className="text-label-sm text-on-surface-variant">{p.patientCode} · {p.contactNumber}</p>
              <p className="text-label-sm text-on-surface-variant">{p.email}</p>
            </div>
          )}
        />
      </div>

      <Modal
        isOpen={addOpen}
        onClose={() => { setAddOpen(false); setNewPatient(BLANK_NEW_PATIENT); }}
        title="Add Patient"
        footer={
          <>
            <Button variant="secondary" onClick={() => { setAddOpen(false); setNewPatient(BLANK_NEW_PATIENT); }}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!canCreate}>Create</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
          <input
            placeholder="First Name*"
            value={newPatient.firstName}
            onChange={(e) => setNewPatient({ ...newPatient, firstName: e.target.value })}
            className="rounded-lg border border-outline-variant px-md py-sm"
          />
          <input
            placeholder="Last Name*"
            value={newPatient.lastName}
            onChange={(e) => setNewPatient({ ...newPatient, lastName: e.target.value })}
            className="rounded-lg border border-outline-variant px-md py-sm"
          />
          <input
            placeholder="Date of Birth*"
            value={newPatient.dateOfBirth}
            onChange={(e) => setNewPatient({ ...newPatient, dateOfBirth: e.target.value })}
            className="rounded-lg border border-outline-variant px-md py-sm"
          />
          <select
            value={newPatient.sex}
            onChange={(e) => setNewPatient({ ...newPatient, sex: e.target.value as "" | "Male" | "Female" })}
            className="rounded-lg border border-outline-variant px-md py-sm text-on-surface-variant"
          >
            <option value="">Sex*</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          <input
            placeholder="Contact Number"
            value={newPatient.contactNumber}
            onChange={(e) => setNewPatient({ ...newPatient, contactNumber: e.target.value })}
            className="rounded-lg border border-outline-variant px-md py-sm"
          />
        </div>
      </Modal>
    </AppShell>
  );
}
