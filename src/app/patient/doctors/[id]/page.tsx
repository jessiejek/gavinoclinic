import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { mockDoctors } from "@/data/mock";

// Stitch screen_5_doctor_profile.
export default async function DoctorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doctor = mockDoctors.find((d) => d.id === id);
  if (!doctor) notFound();

  return (
    <AppShell role="patient">
      <div className="space-y-lg pb-24">
        <Card className="flex flex-col items-center gap-lg text-center sm:flex-row sm:text-left">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-surface-container-high">
            <Icon name="person" className="text-[40px] text-on-surface-variant" />
          </div>
          <div>
            <h1 className="text-headline-lg text-on-surface">{doctor.name}</h1>
            <p className="text-body-lg text-on-surface-variant">{doctor.specialization}</p>
            <div className="mt-sm flex flex-wrap items-center justify-center gap-md sm:justify-start">
              <span className="text-label-md font-bold text-primary">₱{doctor.consultationFee}</span>
              <span className="flex items-center gap-xs text-label-md">
                <Icon name="star" className="text-sm text-tertiary" />
                {doctor.rating} ({doctor.reviewCount} reviews)
              </span>
              <StatusPill status={doctor.dayStatus} />
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-sm text-headline-sm text-on-surface">About</h2>
          <p className="text-body-md text-on-surface-variant">{doctor.bio}</p>
        </Card>

        <Card>
          <h2 className="mb-md text-headline-sm text-on-surface">Services</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-outline-variant text-left text-label-md text-on-surface-variant">
                  <th className="py-sm">Service</th>
                  <th className="py-sm">Category</th>
                  <th className="py-sm">Price</th>
                  <th className="py-sm">Duration</th>
                </tr>
              </thead>
              <tbody>
                {doctor.services.map((s) => (
                  <tr key={s.id} className="border-b border-outline-variant/40">
                    <td className="py-sm text-body-md">{s.name}</td>
                    <td className="py-sm text-body-md text-on-surface-variant">{s.category}</td>
                    <td className="py-sm text-body-md">₱{s.price}</td>
                    <td className="py-sm text-body-md">{s.durationMinutes} min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Patient.md §4: "formatted schedule, today's day-status" — the
            weekly schedule was entirely missing from this page. */}
        <Card>
          <h2 className="mb-md text-headline-sm text-on-surface">Weekly Schedule</h2>
          <div className="flex flex-wrap gap-sm">
            {doctor.schedule.map((s) => (
              <div key={s.day} className="flex flex-col items-center gap-xs">
                <span
                  className={
                    s.isActive
                      ? "rounded-full bg-primary-container px-md py-xs text-label-sm text-on-primary-container"
                      : "rounded-full bg-surface-container-high px-md py-xs text-label-sm text-on-surface-variant/50"
                  }
                >
                  {s.day}
                </span>
                {s.isActive && <span className="text-label-sm text-on-surface-variant">{s.startTime}–{s.endTime}</span>}
              </div>
            ))}
          </div>
          <p className="mt-md text-label-md text-on-surface-variant">
            Today&apos;s status: <StatusPill status={doctor.dayStatus} />
          </p>
        </Card>

        <Card>
          <h2 className="mb-md text-headline-sm text-on-surface">Patient Reviews</h2>
          <p className="text-body-md text-on-surface-variant">No reviews yet.</p>
        </Card>

        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-outline-variant bg-surface-container-lowest p-md md:left-sidebar">
          <div className="mx-auto max-w-content">
            <Link href={`/booking?doctorId=${doctor.id}`}>
              <Button className="w-full">Book with {doctor.name}</Button>
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
