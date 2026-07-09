"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { useSession } from "@/components/providers/SessionProvider";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/data/supabase-types";

type DbLineItem = Database["public"]["Tables"]["prescription_line_items"]["Row"];

interface PrescriptionLine {
  id: string;
  genericName: string;
  quantity: string;
  dosage: string;
  instruction: string;
}

interface PrescriptionGroupRow {
  id: string;
  createdAt: string;
  doctorName: string;
  items: PrescriptionLine[];
}

// Stitch screen_19_prescriptions. Rebuilt per clinic-prescriptions-fe.md's
// list-card format (one card per visit, numbered "Sig." lines) — was reading
// a single hardcoded mockPatient rather than the actual signed-in patient.
export default function PrescriptionsPage() {
  const { session } = useSession();
  const [search, setSearch] = useState("");
  const [groups, setGroups] = useState<PrescriptionGroupRow[]>([]);

  useEffect(() => {
    if (!session?.patientId) return;
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("prescription_groups")
        .select("*, prescription_line_items(*), bookings(appointment_date, doctors(staff_accounts(full_name)))")
        .eq("patient_id", session!.patientId);
      const mapped: PrescriptionGroupRow[] = (data ?? []).map((g) => {
        const booking = Array.isArray(g.bookings) ? g.bookings[0] : g.bookings;
        const doctor = booking ? (Array.isArray(booking.doctors) ? booking.doctors[0] : booking.doctors) : undefined;
        const staff = doctor ? (Array.isArray(doctor.staff_accounts) ? doctor.staff_accounts[0] : doctor.staff_accounts) : undefined;
        return {
          id: g.group_id,
          createdAt: g.created_at.slice(0, 10),
          doctorName: staff?.full_name ?? "",
          items: (g.prescription_line_items ?? []).map((i: DbLineItem) => ({
            id: i.id,
            genericName: i.generic_name,
            quantity: i.quantity,
            dosage: i.dosage,
            instruction: i.instruction ?? "",
          })),
        };
      });
      mapped.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setGroups(mapped);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.patientId]);

  const filtered = groups.filter((g) =>
    `${g.doctorName} ${g.createdAt} ${g.items.map((i) => i.genericName).join(" ")}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <AppShell role="patient">
      <div className="space-y-lg">
        <h2 className="text-headline-lg text-on-surface">Prescriptions</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search prescriptions..."
          className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-md sm:w-80"
        />

        {filtered.length === 0 ? (
          <EmptyState icon="prescriptions" message="No prescriptions found." />
        ) : (
          <div className="space-y-md">
            {filtered.map((group) => (
              <Card key={group.id}>
                <div className="flex items-center justify-between border-b border-outline-variant pb-sm">
                  <div>
                    <p className="text-headline-sm text-on-surface">{group.createdAt}</p>
                    <p className="text-label-md text-on-surface-variant">{group.doctorName || "—"}</p>
                  </div>
                  <button type="button" className="text-primary" aria-label="Print prescription">
                    <Icon name="download" />
                  </button>
                </div>
                <div className="mt-md space-y-sm">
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
    </AppShell>
  );
}
