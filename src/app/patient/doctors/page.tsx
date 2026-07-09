import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { createClient } from "@/lib/supabase/server";

// Stitch screen_4_browse_doctors. Retiring mockDoctors per
// Implementation-Phases/05-doctors-staff.md — real doctors only from here on.
// rating/reviewCount previously lived directly on the mock Doctor object;
// the real schema deliberately doesn't store them (see schema.sql's comment
// on `doctors`) — v_doctor_ratings derives them live from `reviews` so the
// average can never drift out of sync.
export default async function BrowseDoctorsPage() {
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const [doctorsRes, ratingsRes, dayStatusRes] = await Promise.all([
    supabase.from("doctors").select("*, staff_accounts(full_name, status)"),
    supabase.from("v_doctor_ratings").select("*"),
    supabase.from("doctor_day_statuses").select("*").eq("status_date", today),
  ]);
  // admin/doctors' own Deactivate confirmation text says it plainly: "They
  // will no longer appear in patient-facing booking" — that's what Inactive
  // means here, not "hasn't logged in yet." A just-invited doctor (still
  // `Invited`) should show immediately, matching Phase 5's own verification
  // step (new doctor appears on patient/doctors right after creation, before
  // anyone has clicked the invite email).
  const doctors = (doctorsRes.data ?? []).filter((d) => d.staff_accounts?.status !== "Inactive");
  const ratingByDoctor = new Map((ratingsRes.data ?? []).map((r) => [r.doctor_id, r]));
  const dayStatusByDoctor = new Map((dayStatusRes.data ?? []).map((s) => [s.doctor_id, s.status]));

  const specializations = [...new Set(doctors.map((d) => d.specialization))];

  return (
    <AppShell role="patient">
      <div className="space-y-lg">
        <h2 className="text-headline-lg text-on-surface">Browse Doctors</h2>

        <Card className="flex flex-col gap-md sm:flex-row">
          <select className="rounded-lg border border-outline-variant px-md py-sm text-body-md">
            <option>All Specializations</option>
            {specializations.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select className="rounded-lg border border-outline-variant px-md py-sm text-body-md">
            <option>Alphabetical</option>
            <option>Soonest Available</option>
          </select>
        </Card>

        <div className="grid grid-cols-1 gap-lg sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doc) => {
            const rating = ratingByDoctor.get(doc.doctor_id);
            return (
              <Card key={doc.doctor_id}>
                <div className="mb-md flex items-center gap-md">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-container-high">
                    <Icon name="person" className="text-[28px] text-on-surface-variant" />
                  </div>
                  <div>
                    <h3 className="text-headline-sm text-on-surface">{doc.staff_accounts?.full_name}</h3>
                    <p className="text-label-md text-on-surface-variant">{doc.specialization}</p>
                  </div>
                </div>
                <div className="mb-md flex items-center justify-between">
                  <div className="flex items-center gap-xs">
                    <Icon name="star" className="text-sm text-tertiary" />
                    <span className="text-label-sm font-bold">{rating?.average_rating ?? 0}</span>
                    <span className="text-label-sm text-on-surface-variant">({rating?.review_count ?? 0})</span>
                  </div>
                  <StatusPill status={dayStatusByDoctor.get(doc.doctor_id) ?? "Available"} />
                </div>
                <Link href={`/patient/doctors/${doc.doctor_id}`}>
                  <Button variant="secondary" className="w-full">
                    View Profile
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
