"use client";

import { Suspense, use, useEffect, useState } from "react";
import { useRouter, useSearchParams, notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { StatusPill } from "@/components/ui/StatusPill";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import {
  mockBookings,
  mockVaccinations,
  mockDocuments,
  mockLabResults,
  mockVitalFieldTemplates,
  mockVitalReadings,
} from "@/data/mock";
import type { PrescriptionGroup } from "@/data/types";
import type { Database } from "@/data/supabase-types";

type DbLineItem = Database["public"]["Tables"]["prescription_line_items"]["Row"];

interface RealPatientHeader {
  id: string;
  fullName: string;
  patientCode: string;
  sex: string;
  dateOfBirth: string;
  contactNumber: string;
}

interface DoctorConsultationEntry {
  id: string;
  appointmentDate: string;
  chiefComplaint: string;
  diagnosisDescriptions: string[];
}

const TABS = [
  { id: "timeline", label: "Timeline" },
  { id: "appointments", label: "Appointments" },
  { id: "consultations", label: "Consultations" },
  { id: "vitals", label: "Vitals" },
  { id: "prescriptions", label: "Prescriptions" },
  { id: "labs", label: "Lab Results" },
  { id: "documents", label: "Documents" },
  { id: "vaccinations", label: "Vaccinations" },
];

// Stitch patient_detail_doctor_view — all tabs read-only per Doctor.md §6,
// except Vitals' "+ " add action, which per clinic-vitals-fe.md's
// isAppointmentReferred gate only appears when this chart was opened from an
// active appointment (mapped here to a ?bookingId= query param).
function DoctorPatientDetailWorkflow({ id }: { id: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const referredBookingId = searchParams.get("bookingId");
  const [loaded, setLoaded] = useState(false);
  const [patient, setPatient] = useState<RealPatientHeader | null>(null);
  const [patientConsultations, setPatientConsultations] = useState<DoctorConsultationEntry[]>([]);
  const [prescriptionGroups, setPrescriptionGroups] = useState<PrescriptionGroup[]>([]);
  const [tab, setTab] = useState(searchParams.get("tab") ?? "timeline");
  const [vitalsView, setVitalsView] = useState<"list" | "table">("list");
  const [vitalsSort, setVitalsSort] = useState<"desc" | "asc">("desc");
  const [rxSort, setRxSort] = useState<"desc" | "asc">("desc");
  const [printPreviewGroup, setPrintPreviewGroup] = useState<PrescriptionGroup | null>(null);
  const [deleteRxGroupId, setDeleteRxGroupId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const [patientRes, consultsRes, rxRes] = await Promise.all([
        supabase.from("patients").select("patient_id, first_name, last_name, patient_code, sex, date_of_birth, contact_number").eq("patient_id", id).maybeSingle(),
        supabase
          .from("consultations")
          .select("consultation_id, chief_complaint, bookings(appointment_date), consultation_diagnoses(custom_description)")
          .eq("patient_id", id),
        supabase.from("prescription_groups").select("*, prescription_line_items(*)").eq("patient_id", id),
      ]);
      if (patientRes.data) {
        const p = patientRes.data;
        setPatient({
          id: p.patient_id,
          fullName: `${p.first_name} ${p.last_name}`,
          patientCode: p.patient_code,
          sex: p.sex,
          dateOfBirth: p.date_of_birth,
          contactNumber: p.contact_number ?? "",
        });
      }
      const consults = (consultsRes.data ?? [])
        .map((c) => {
          const b = Array.isArray(c.bookings) ? c.bookings[0] : c.bookings;
          return {
            id: c.consultation_id,
            appointmentDate: b?.appointment_date ?? "",
            chiefComplaint: c.chief_complaint ?? "",
            diagnosisDescriptions: (c.consultation_diagnoses ?? []).map((d) => d.custom_description ?? "").filter(Boolean),
          };
        })
        .sort((a, b) => b.appointmentDate.localeCompare(a.appointmentDate));
      setPatientConsultations(consults);
      setPrescriptionGroups(
        (rxRes.data ?? []).map((g) => ({
          id: g.group_id,
          patientId: g.patient_id,
          doctorId: g.doctor_id,
          bookingId: g.booking_id,
          createdAt: g.created_at.slice(0, 10),
          items: (g.prescription_line_items ?? []).map((i: DbLineItem) => ({
            id: i.id,
            rxId: i.medicine_id,
            genericName: i.generic_name,
            dosage: i.dosage,
            quantity: i.quantity,
            instruction: i.instruction ?? "",
            isControlledSubstance: i.is_controlled_substance,
          })),
        })),
      );
      setLoaded(true);
    }
    load();
  }, [id]);

  if (!loaded) {
    return (
      <AppShell role="doctor">
        <p className="text-body-md text-on-surface-variant">Loading…</p>
      </AppShell>
    );
  }
  if (!patient) notFound();

  // Every tab besides Consultations still reads the mock arrays below — real
  // wiring for prescriptions/labs/documents/vaccinations is Phase 8/9's job
  // (Implementation-Phases/08-prescriptions.md, 09-lab-orders-vaccinations-documents.md).
  // Since `patient.id` is now a real UUID that never matches a mock id, these
  // tabs correctly show empty for a real patient rather than stale fake data.
  const patientBookings = mockBookings.filter((b) => b.patientId === patient.id);
  const patientLabResults = mockLabResults.filter((l) => l.patientId === patient.id);
  const patientDocuments = mockDocuments.filter((d) => d.patientId === patient.id);
  const patientVaccinations = mockVaccinations.filter((v) => v.patientId === patient.id);

  // Vitals — clinic-vitals-fe.md groups readings by visit (booking), not by
  // reading row. The 7 standard templates are the fixed row/column headers;
  // "Others" readings exist but aren't shown in this summary grid/table.
  const defaultVitalTemplates = mockVitalFieldTemplates.filter((t) => t.isDefault);
  const patientVitalReadings = mockVitalReadings.filter((r) => r.patientId === patient.id);
  const vitalBookingIds = Array.from(new Set(patientVitalReadings.map((r) => r.bookingId)));
  const vitalBookings = vitalBookingIds
    .map((bookingId) => patientBookings.find((b) => b.id === bookingId))
    .filter((b): b is (typeof patientBookings)[number] => !!b)
    .sort((a, b) =>
      vitalsSort === "desc" ? b.appointmentDate.localeCompare(a.appointmentDate) : a.appointmentDate.localeCompare(b.appointmentDate),
    );

  // Prescriptions — clinic-prescriptions-fe.md groups by visit; Pencil/Copy/
  // Trash only show when isAppointmentReferred (mapped to referredBookingId).
  const patientPrescriptionGroups = [...prescriptionGroups].sort((a, b) =>
    rxSort === "desc" ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt),
  );

  return (
    <AppShell role="doctor">
      <div className="mx-auto max-w-[44rem] space-y-lg">
        <Card>
          <h1 className="text-headline-md text-on-surface">{patient.fullName}</h1>
          <p className="text-label-md text-on-surface-variant">
            {patient.patientCode} · {patient.sex} · {patient.dateOfBirth} · {patient.contactNumber}
          </p>
        </Card>

        <Card>
          <Tabs tabs={TABS} activeId={tab} onChange={setTab} className="mb-lg" />
          <p className="mb-md inline-block rounded-full bg-surface-container-high px-sm py-xs text-label-sm text-on-surface-variant">
            Read-only
          </p>

          {tab === "timeline" && (
            <div className="space-y-sm">
              {patientBookings.map((b) => (
                <div key={b.id} className="flex items-center gap-md text-body-md text-on-surface-variant">
                  <Icon name="event" className="text-[18px]" />
                  {b.appointmentDate} — {b.serviceNames.join(", ")} ({b.status})
                </div>
              ))}
            </div>
          )}
          {tab === "appointments" && (
            <div className="overflow-x-auto">
              <table className="w-full text-body-md">
                <thead>
                  <tr className="text-left text-label-md text-on-surface-variant">
                    <th className="py-sm">Date</th><th className="py-sm">Service</th><th className="py-sm">Status</th><th className="py-sm text-center">Queue #</th>
                  </tr>
                </thead>
                <tbody>
                  {patientBookings.map((b) => (
                    <tr key={b.id} className="border-t border-outline-variant/40">
                      <td className="py-sm">{b.appointmentDate}</td>
                      <td className="py-sm">{b.serviceNames.join(", ")}</td>
                      <td className="py-sm"><StatusPill status={b.status} /></td>
                      <td className="py-sm text-center">{b.queueNumber ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {tab === "consultations" && (
            <div className="space-y-sm">
              {patientConsultations.map((c) => (
                <div key={c.id} className="rounded-lg border border-outline-variant p-md text-body-md text-on-surface-variant">
                  <p><strong>{c.appointmentDate}</strong> — {c.chiefComplaint}</p>
                  <p>{c.diagnosisDescriptions.join(", ")}</p>
                </div>
              ))}
            </div>
          )}
          {tab === "vitals" && (
            <div className="space-y-md">
              <div className="flex flex-wrap items-center justify-between gap-md">
                <div className="flex gap-xs rounded-lg border border-outline-variant p-1">
                  <button
                    type="button"
                    onClick={() => setVitalsView("list")}
                    className={cn(
                      "rounded-md px-sm py-xs text-label-sm transition-colors",
                      vitalsView === "list" ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container-low",
                    )}
                    aria-label="List view"
                  >
                    <Icon name="view_list" className="text-[16px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setVitalsView("table")}
                    className={cn(
                      "rounded-md px-sm py-xs text-label-sm transition-colors",
                      vitalsView === "table" ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container-low",
                    )}
                    aria-label="Table view"
                  >
                    <Icon name="table_rows" className="text-[16px]" />
                  </button>
                </div>
                <div className="flex items-center gap-sm">
                  {vitalBookings.length > 0 && (
                    <select
                      value={vitalsSort}
                      onChange={(e) => setVitalsSort(e.target.value as "desc" | "asc")}
                      className="rounded-lg border border-outline-variant px-sm py-xs text-label-sm"
                    >
                      <option value="desc">Newest first</option>
                      <option value="asc">Oldest first</option>
                    </select>
                  )}
                  {referredBookingId && (
                    <Button onClick={() => router.push(`/doctor/consultation/${referredBookingId}/vitals`)}>
                      <Icon name="add_circle" className="text-[16px]" />
                      Add Vitals
                    </Button>
                  )}
                </div>
              </div>

              {vitalBookings.length === 0 ? (
                <EmptyState icon="monitoring" message="No vital signs recorded yet." />
              ) : vitalsView === "list" ? (
                <div className="space-y-md">
                  {vitalBookings.map((b) => {
                    const readingsForBooking = patientVitalReadings.filter((r) => r.bookingId === b.id);
                    return (
                      <Card
                        key={b.id}
                        hoverable
                        onClick={() => router.push(`/doctor/consultation/${b.id}/vitals`)}
                      >
                        <p className="mb-md text-label-md font-medium text-on-surface">{b.appointmentDate}</p>
                        <div className="grid grid-cols-2 gap-md sm:grid-cols-4">
                          {defaultVitalTemplates.map((t) => {
                            const reading = readingsForBooking.find((r) => r.templateId === t.id);
                            return (
                              <div key={t.id} className="flex items-center gap-sm text-body-md text-on-surface-variant">
                                <Icon name={t.icon} className="text-[16px] text-primary" />
                                <span>
                                  {reading?.value ?? "—"}
                                  {reading && t.unit ? ` ${t.unit}` : ""}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-outline-variant">
                  <table className="w-full text-body-md">
                    <thead>
                      <tr className="border-b border-outline-variant bg-surface-container-low text-left text-label-md text-on-surface-variant">
                        <th className="sticky left-0 z-10 bg-surface-container-low px-lg py-md">Vital</th>
                        {vitalBookings.map((b) => (
                          <th key={b.id} className="px-lg py-md text-center">{b.appointmentDate}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {defaultVitalTemplates.map((t) => (
                        <tr key={t.id} className="border-t border-outline-variant/40">
                          <td className="sticky left-0 z-10 flex items-center gap-sm bg-surface-container-lowest px-lg py-md text-on-surface">
                            <Icon name={t.icon} className="text-[16px] text-primary" />
                            {t.description}
                          </td>
                          {vitalBookings.map((b) => {
                            const reading = patientVitalReadings.find((r) => r.bookingId === b.id && r.templateId === t.id);
                            return (
                              <td key={b.id} className="px-lg py-md text-center text-on-surface-variant">
                                {reading ? `${reading.value}${t.unit ? ` ${t.unit}` : ""}` : "—"}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
          {tab === "prescriptions" && (
            <div className="space-y-md">
              <div className="flex flex-wrap items-center justify-between gap-md">
                {patientPrescriptionGroups.length > 0 ? (
                  <select
                    value={rxSort}
                    onChange={(e) => setRxSort(e.target.value as "desc" | "asc")}
                    className="rounded-lg border border-outline-variant px-sm py-xs text-label-sm"
                  >
                    <option value="desc">Newest first</option>
                    <option value="asc">Oldest first</option>
                  </select>
                ) : (
                  <span />
                )}
                {referredBookingId && (
                  <Button onClick={() => router.push(`/doctor/patients/${patient.id}/prescriptions/create?bookingId=${referredBookingId}`)}>
                    <Icon name="add_circle" className="text-[16px]" />
                    New Prescription
                  </Button>
                )}
              </div>

              {patientPrescriptionGroups.length === 0 ? (
                <EmptyState icon="prescriptions" message="No Record found!" />
              ) : (
                <div className="space-y-md">
                  {patientPrescriptionGroups.map((group) => (
                    <Card key={group.id}>
                      <div className="flex items-center justify-between border-b border-outline-variant pb-sm">
                        <p className="text-headline-sm text-on-surface">{group.createdAt}</p>
                        <div className="flex items-center gap-md">
                          <button
                            type="button"
                            onClick={() => setPrintPreviewGroup(group)}
                            aria-label="Print prescription"
                            className="text-primary"
                          >
                            <Icon name="print" className="text-[18px]" />
                          </button>
                          {referredBookingId && (
                            <>
                              <button
                                type="button"
                                onClick={() => router.push(`/doctor/patients/${patient.id}/prescriptions/${group.id}`)}
                                aria-label="Edit prescription"
                                className="text-primary"
                              >
                                <Icon name="edit" className="text-[18px]" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(`/doctor/patients/${patient.id}/prescriptions/create?copyFrom=${group.id}&bookingId=${referredBookingId}`)
                                }
                                aria-label="Copy prescription"
                                className="text-primary"
                              >
                                <Icon name="copy" className="text-[18px]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteRxGroupId(group.id)}
                                aria-label="Delete prescription"
                                className="text-error"
                              >
                                <Icon name="delete" className="text-[18px]" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="mt-md space-y-sm">
                        <Icon name="prescriptions" className="text-[24px] text-primary" />
                        {group.items.map((item, i) => (
                          <p key={item.id} className="text-body-md text-on-surface-variant">
                            <span className="text-on-surface">
                              {i + 1}. {item.genericName} #{item.quantity}
                            </span>
                            <br />
                            Sig. {item.dosage} {item.instruction}
                          </p>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
          {tab === "labs" && (
            <div className="grid grid-cols-2 gap-md sm:grid-cols-3">
              {patientLabResults.map((l) => (
                <div key={l.id} className="rounded-lg border border-outline-variant p-md text-center text-label-md text-on-surface-variant">
                  <Icon name="science" className="mb-xs block text-[24px]" />
                  {l.resultTitle}
                </div>
              ))}
            </div>
          )}
          {tab === "documents" && (
            <div className="grid grid-cols-2 gap-md sm:grid-cols-3">
              {patientDocuments.map((d) => (
                <div key={d.id} className="rounded-lg border border-outline-variant p-md text-center text-label-md text-on-surface-variant">
                  <Icon name="description" className="mb-xs block text-[24px]" />
                  {d.title}
                </div>
              ))}
            </div>
          )}
          {tab === "vaccinations" && (
            <div className="overflow-x-auto">
              <table className="w-full text-body-md">
                <thead>
                  <tr className="text-left text-label-md text-on-surface-variant">
                    <th className="py-sm">Vaccine</th><th className="py-sm">Dose #</th><th className="py-sm">Date</th><th className="py-sm">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {patientVaccinations.map((v) => (
                    <tr key={v.id} className="border-t border-outline-variant/40">
                      <td className="py-sm">{v.vaccineName}</td>
                      <td className="py-sm">{v.doseNumber}</td>
                      <td className="py-sm">{v.administeredDate}</td>
                      <td className="py-sm"><StatusPill tone={v.status === "Administered" ? "success" : "warning"} label={v.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Modal
        isOpen={printPreviewGroup !== null}
        onClose={() => setPrintPreviewGroup(null)}
        title="Print Preview"
        footer={<Button onClick={() => window.print()}>Print</Button>}
      >
        {printPreviewGroup && (
          <div className="space-y-md rounded-lg border border-outline-variant p-lg">
            <div className="flex items-center justify-between border-b border-outline-variant pb-sm">
              <div>
                <p className="text-headline-sm text-on-surface">{patient.fullName}</p>
                <p className="text-label-md text-on-surface-variant">{printPreviewGroup.createdAt}</p>
              </div>
              <Icon name="prescriptions" className="text-[28px] text-primary" />
            </div>
            <div className="space-y-sm">
              {printPreviewGroup.items.map((item, i) => (
                <p key={item.id} className="text-body-md text-on-surface-variant">
                  <span className="text-on-surface">
                    {i + 1}. {item.genericName} #{item.quantity}
                  </span>
                  <br />
                  Sig. {item.dosage} {item.instruction}
                </p>
              ))}
            </div>
            <p className="text-label-sm text-on-surface-variant">
              File name: {patient.fullName.replace(/\s+/g, "_")}_{printPreviewGroup.bookingId}
            </p>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={deleteRxGroupId !== null}
        onClose={() => setDeleteRxGroupId(null)}
        title="Delete Prescription?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteRxGroupId(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                const supabase = createClient();
                await supabase.from("prescription_groups").delete().eq("group_id", deleteRxGroupId!);
                setPrescriptionGroups((prev) => prev.filter((g) => g.id !== deleteRxGroupId));
                setDeleteRxGroupId(null);
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-body-md text-on-surface-variant">Are you sure you want to delete prescription/s?</p>
      </Modal>
    </AppShell>
  );
}

export default function DoctorPatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense>
      <DoctorPatientDetailWorkflow id={id} />
    </Suspense>
  );
}
