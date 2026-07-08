"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { mockServices, mockDoctors } from "@/data/mock";
import type { ManagedService } from "@/data/types";

const CATEGORIES: ManagedService["category"][] = ["Consultation", "Procedure", "Laboratory", "Diagnostic"];

const BLANK_FORM = {
  name: "",
  category: CATEGORIES[0],
  description: "",
  price: "",
  doctorNames: [] as string[],
};

// Stitch services_catalog — hard delete only, per admin.md §7 (no soft-delete
// path despite the separate isActive toggle).
export default function AdminServicesPage() {
  const [services, setServices] = useState(mockServices);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null | "new">(null);
  // admin.md §7: Create/Edit modal was fully decorative (no wired inputs,
  // Save didn't persist) — found during the field-by-field audit.
  const [form, setForm] = useState(BLANK_FORM);

  function toggleActive(id: string) {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s)));
  }

  function openNew() {
    setForm(BLANK_FORM);
    setEditingId("new");
  }

  function openEdit(s: ManagedService) {
    setForm({ name: s.name, category: s.category, description: s.description ?? "", price: String(s.price), doctorNames: s.doctorNames });
    setEditingId(s.id);
  }

  function toggleDoctor(name: string) {
    setForm((prev) => ({
      ...prev,
      doctorNames: prev.doctorNames.includes(name) ? prev.doctorNames.filter((n) => n !== name) : [...prev.doctorNames, name],
    }));
  }

  function saveService() {
    if (!form.name.trim() || !form.price) return;
    if (editingId === "new") {
      setServices((prev) => [
        ...prev,
        { id: `s${Date.now()}`, name: form.name, category: form.category, description: form.description || undefined, price: Number(form.price), isActive: true, doctorNames: form.doctorNames },
      ]);
    } else if (editingId) {
      setServices((prev) =>
        prev.map((s) =>
          s.id === editingId
            ? { ...s, name: form.name, category: form.category, description: form.description || undefined, price: Number(form.price), doctorNames: form.doctorNames }
            : s,
        ),
      );
    }
    setEditingId(null);
  }

  return (
    <AppShell role="admin">
      <div className="space-y-xl">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <h2 className="text-headline-lg text-on-surface">Services Catalog</h2>
          <Button onClick={openNew}>+ Add Service</Button>
        </div>

        {CATEGORIES.map((category) => {
          const items = services.filter((s) => s.category === category);
          if (items.length === 0) return null;
          return (
            <div key={category} className="space-y-md">
              <h3 className="text-headline-sm text-on-surface">{category}</h3>
              {items.map((s) => (
                <Card key={s.id} className="flex flex-wrap items-center justify-between gap-md">
                  <div className="flex items-center gap-md">
                    <button
                      type="button"
                      onClick={() => toggleActive(s.id)}
                      className={`h-6 w-11 rounded-full transition-colors ${s.isActive ? "bg-primary" : "bg-outline-variant"}`}
                    >
                      <span className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white transition-transform ${s.isActive ? "translate-x-5" : "translate-x-0.5"}`} />
                    </button>
                    <div>
                      <p className="text-body-md text-on-surface">{s.name}</p>
                      <p className="text-label-sm text-on-surface-variant">₱{s.price} · {s.doctorNames.join(", ") || "Unassigned"}</p>
                    </div>
                  </div>
                  <div className="flex gap-sm">
                    <Button variant="secondary" onClick={() => openEdit(s)}>Edit</Button>
                    <Button variant="danger" onClick={() => setDeletingId(s.id)}>Delete</Button>
                  </div>
                </Card>
              ))}
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        title="Delete Service"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeletingId(null)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => {
                setServices((prev) => prev.filter((s) => s.id !== deletingId));
                setDeletingId(null);
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-body-md text-on-surface-variant">Delete this service? This cannot be undone.</p>
      </Modal>

      <Modal
        isOpen={editingId !== null}
        onClose={() => setEditingId(null)}
        title={editingId === "new" ? "Add Service" : "Edit Service"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingId(null)}>Cancel</Button>
            <Button onClick={saveService} disabled={!form.name.trim() || !form.price}>Save</Button>
          </>
        }
      >
        <div className="space-y-md">
          <input
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Name*"
            className="w-full rounded-lg border border-outline-variant px-md py-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value as ManagedService["category"] }))}
            className="w-full rounded-lg border border-outline-variant px-md py-sm"
          >
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <textarea
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Description"
            className="w-full rounded-lg border border-outline-variant p-md"
            rows={2}
          />
          <input
            value={form.price}
            onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value.replace(/[^0-9.]/g, "") }))}
            placeholder="Price*"
            className="w-full rounded-lg border border-outline-variant px-md py-sm"
          />
          <div>
            <p className="mb-sm text-label-md text-on-surface-variant">Assigned Doctors</p>
            <div className="space-y-xs">
              {mockDoctors.map((d) => (
                <label key={d.id} className="flex items-center gap-sm text-body-md text-on-surface">
                  <input
                    type="checkbox"
                    checked={form.doctorNames.includes(d.name)}
                    onChange={() => toggleDoctor(d.name)}
                    className="h-5 w-5"
                  />
                  {d.name}
                </label>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
