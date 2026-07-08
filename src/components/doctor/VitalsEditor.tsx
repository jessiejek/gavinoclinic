"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { mockVitalFieldTemplates, mockVitalReadings } from "@/data/mock";
import type { VitalFieldTemplate } from "@/data/types";

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface VitalInputCardProps {
  template: VitalFieldTemplate;
  value: string;
  onChange: (value: string) => void;
  onRemove?: () => void;
}

// One tile per vital template (clinic-vitals-fe.md's `VitalDetailFieldCard`) —
// default templates are always shown; "Others" templates get a red trash icon
// since they were added on-demand and can be removed again.
function VitalInputCard({ template, value, onChange, onRemove }: VitalInputCardProps) {
  return (
    <Card className="space-y-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-sm text-label-md text-on-surface-variant">
          <Icon name={template.icon} className="text-[18px] text-primary" />
          {template.description}
        </div>
        {onRemove && (
          <button type="button" onClick={onRemove} aria-label={`Remove ${template.description}`} className="text-error">
            <Icon name="delete" className="text-[16px]" />
          </button>
        )}
      </div>
      <div className="flex items-center gap-sm">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={template.unit ? `Enter ${template.description.toLowerCase()}` : "Enter value"}
          className="w-full rounded-lg border border-outline-variant px-md py-sm"
        />
        {template.unit && <span className="shrink-0 text-label-sm text-on-surface-variant">{template.unit}</span>}
      </div>
    </Card>
  );
}

export interface VitalsEditorProps {
  bookingId: string;
  patientId: string;
  /** Called after a successful save — e.g. to close the drawer/modal it's embedded in. */
  onSaved?: () => void;
}

// The actual vitals-entry UI (grid of cards + "Others" + Save), extracted so
// it can render both as its own page (patient-chart history use case) and
// inline in a Drawer from the consultation page — navigating away to a whole
// new route just to log vitals mid-consultation was the UX problem this fixes.
export function VitalsEditor({ bookingId, patientId, onSaved }: VitalsEditorProps) {
  const existingReadings = mockVitalReadings.filter((r) => r.bookingId === bookingId);
  const defaultTemplates = mockVitalFieldTemplates.filter((t) => t.isDefault);
  const otherTemplates = mockVitalFieldTemplates.filter((t) => !t.isDefault);

  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(existingReadings.map((r) => [r.templateId, r.value])),
  );
  const [visibleOtherIds, setVisibleOtherIds] = useState<string[]>(() =>
    existingReadings.filter((r) => otherTemplates.some((t) => t.id === r.templateId)).map((r) => r.templateId),
  );
  const [othersModalOpen, setOthersModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  function setValue(templateId: string, value: string) {
    setValues((prev) => ({ ...prev, [templateId]: value }));
  }

  function addOther(templateId: string) {
    setVisibleOtherIds((prev) => [...prev, templateId]);
    setOthersModalOpen(false);
  }

  function removeOther(templateId: string) {
    setVisibleOtherIds((prev) => prev.filter((id) => id !== templateId));
    setValues((prev) => {
      const next = { ...prev };
      delete next[templateId];
      return next;
    });
  }

  function confirmSave() {
    setConfirmOpen(false);
    // No backend in this build — writes go straight to the shared mock array
    // (module-level, so every other view reading mockVitalReadings for this
    // booking picks it up immediately), matching the pattern already used for
    // mockPrescriptionGroups. Blank fields remove any existing row instead of
    // saving an empty value.
    const relevantTemplateIds = [...defaultTemplates.map((t) => t.id), ...visibleOtherIds];
    const today = new Date().toISOString().slice(0, 10);
    relevantTemplateIds.forEach((templateId) => {
      const value = (values[templateId] ?? "").trim();
      const idx = mockVitalReadings.findIndex((r) => r.bookingId === bookingId && r.templateId === templateId);
      if (value === "") {
        if (idx !== -1) mockVitalReadings.splice(idx, 1);
        return;
      }
      if (idx !== -1) {
        mockVitalReadings[idx] = { ...mockVitalReadings[idx], value, recordedAt: today };
      } else {
        mockVitalReadings.push({ id: newId("vr"), bookingId, patientId, templateId, value, recordedAt: today });
      }
    });
    setSavedAt(new Date().toLocaleTimeString());
    onSaved?.();
  }

  const addableOthers = otherTemplates.filter((t) => !visibleOtherIds.includes(t.id));

  return (
    <div className="space-y-lg">
      {savedAt && <Toast key={savedAt} variant="success" message={`Vitals saved at ${savedAt}.`} />}

      <div className="flex justify-end gap-sm">
        <Button variant="secondary" onClick={() => setOthersModalOpen(true)}>
          <Icon name="add_circle" className="text-[16px]" />
          Others
        </Button>
        <Button onClick={() => setConfirmOpen(true)}>Save</Button>
      </div>

      <div className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
        {defaultTemplates.map((t) => (
          <VitalInputCard key={t.id} template={t} value={values[t.id] ?? ""} onChange={(v) => setValue(t.id, v)} />
        ))}
        {visibleOtherIds.map((id) => {
          const t = otherTemplates.find((x) => x.id === id);
          if (!t) return null;
          return (
            <VitalInputCard
              key={t.id}
              template={t}
              value={values[t.id] ?? ""}
              onChange={(v) => setValue(t.id, v)}
              onRemove={() => removeOther(t.id)}
            />
          );
        })}
      </div>

      <Modal isOpen={othersModalOpen} onClose={() => setOthersModalOpen(false)} title="Add Other Vital">
        {addableOthers.length === 0 ? (
          <EmptyState icon="check_circle" message="No more vitals to add." />
        ) : (
          <div className="space-y-sm">
            {addableOthers.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => addOther(t.id)}
                className="flex w-full items-center gap-sm rounded-lg border border-outline-variant p-md text-left text-body-md transition-colors hover:bg-surface-container-low"
              >
                <Icon name={t.icon} className="text-[18px] text-primary" />
                {t.description}
              </button>
            ))}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Save Changes?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmSave}>Confirm</Button>
          </>
        }
      >
        <p className="text-body-md text-on-surface-variant">Save these vital sign readings for this visit?</p>
      </Modal>
    </div>
  );
}
