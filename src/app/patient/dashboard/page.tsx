"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { StatCard } from "@/components/ui/Card";
import { Toast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { mockPatient, mockDoctors, mockBookings, mockPrescriptionGroups, mockConsultations } from "@/data/mock";

// Stitch screen_2_patient_dashboard.
export default function PatientDashboardPage() {
  const upcoming = mockBookings.filter((b) => ["Confirmed", "CheckedIn"].includes(b.status));
  const pendingProof = mockBookings.filter((b) => b.status === "Completed" && b.paymentStatus === "Unpaid");
  const completed = mockBookings.filter((b) => b.status === "Completed" && b.paymentStatus === "Paid");
  const nextBooking = upcoming[0];

  const myPrescriptionGroups = mockPrescriptionGroups.filter((g) => g.patientId === mockPatient.id);

  // Patient.md §1: "the 2 most recent medical records/prescriptions" — a
  // combined, date-sorted feed of both, not a single hardcoded record.
  const recentItems = [
    ...mockConsultations.map((c) => ({
      kind: "record" as const,
      date: c.appointmentDate,
      title: c.chiefComplaint,
      subtitle: `${c.doctorName} • ${c.appointmentDate}`,
    })),
    ...myPrescriptionGroups.map((g) => {
      const booking = mockBookings.find((b) => b.id === g.bookingId);
      return {
        kind: "prescription" as const,
        date: g.createdAt,
        title: g.items.map((i) => i.genericName).join(", "),
        subtitle: `${booking?.doctorName ?? ""} • ${g.createdAt}`,
      };
    }),
  ]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 2);

  return (
    <AppShell role="patient">
      <div className="space-y-xl">
        <div className="space-y-sm">
          {!mockPatient.isEmailVerified && (
            <Toast
              variant="warning"
              message="Please verify your email address to ensure full access to your medical records."
              actionLabel="Resend Verification Email"
            />
          )}
          {!mockPatient.consentedAt && (
            <Toast
              variant="warning"
              message="Your privacy consent needs review to comply with updated healthcare regulations."
              actionLabel="Review Now"
            />
          )}
        </div>

        <div>
          <h2 className="text-headline-lg text-on-surface">Welcome back, {mockPatient.firstName}</h2>
          <p className="text-body-lg text-on-surface-variant">
            Here is an overview of your health status and upcoming tasks.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-lg md:grid-cols-4">
          <StatCard icon="calendar_today" value={upcoming.length} label="Scheduled Appointments" eyebrow="Upcoming" href="/patient/bookings" />
          <StatCard icon="receipt_long" value={pendingProof.length} label="Payment Proof Needed" eyebrow="Pending" href="/patient/bookings" />
          <StatCard icon="check_circle" value={completed.length} label="Completed Visits" eyebrow="History" href="/patient/bookings" />
          <StatCard icon="medication" value={myPrescriptionGroups.length} label="Current Prescriptions" eyebrow="Active" href="/patient/prescriptions" />
        </div>

        <div className="hide-scrollbar overflow-x-auto pb-sm">
          <h3 className="mb-md text-headline-sm text-on-surface">Quick Actions</h3>
          <div className="flex min-w-max gap-md">
            <Link href="/patient/doctors">
              <Button>
                <Icon name="add_circle" className="text-[20px]" />
                Book Appointment
              </Button>
            </Link>
            <Link href="/patient/bookings">
              <Button variant="secondary">
                <Icon name="calendar_month" className="text-[20px]" />
                My Bookings
              </Button>
            </Link>
            <Link href="/patient/privacy-consent">
              <Button variant="secondary">
                <Icon name="gavel" className="text-[20px]" />
                Review Consent
              </Button>
            </Link>
            <Link href="/patient/medical-records">
              <Button variant="secondary">
                <Icon name="folder_shared" className="text-[20px]" />
                Medical Records
              </Button>
            </Link>
            <Link href="/patient/prescriptions">
              <Button variant="secondary">
                <Icon name="prescriptions" className="text-[20px]" />
                Prescriptions
              </Button>
            </Link>
            <Link href="/patient/documents">
              <Button variant="secondary">
                <Icon name="description" className="text-[20px]" />
                My Documents
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-lg lg:grid-cols-12">
          <div className="space-y-lg lg:col-span-8">
            <section>
              <div className="mb-md flex items-center justify-between">
                <h3 className="text-headline-sm text-on-surface">Available Specialists</h3>
                <Link href="/patient/doctors" className="text-label-md text-primary hover:underline">
                  View All
                </Link>
              </div>
              <div className="flex gap-lg overflow-x-auto pb-md">
                {mockDoctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex min-w-[280px] flex-col items-center rounded-xl border border-outline-variant bg-surface-container-lowest p-md text-center"
                  >
                    <div className="mb-md flex h-20 w-20 items-center justify-center rounded-full border-2 border-primary-fixed bg-surface-container-high">
                      <Icon name="person" className="text-[32px] text-on-surface-variant" />
                    </div>
                    <h4 className="text-headline-sm text-on-surface">{doc.name}</h4>
                    <p className="mb-md text-label-md text-on-surface-variant">{doc.specialization}</p>
                    <div className="mb-lg flex items-center gap-xs">
                      <Icon name="star" className="text-sm text-tertiary" />
                      <span className="text-label-sm font-bold">{doc.rating}</span>
                      <span className="text-label-sm text-on-surface-variant">({doc.reviewCount} reviews)</span>
                    </div>
                    <Link href={`/patient/doctors/${doc.id}`} className="w-full">
                      <Button variant="secondary" className="w-full">
                        Profile
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="mb-md text-headline-sm text-on-surface">Recent Medical Records &amp; Prescriptions</h3>
              <div className="space-y-sm">
                {recentItems.length === 0 && (
                  <p className="text-body-md text-on-surface-variant">No records yet.</p>
                )}
                {recentItems.map((item, i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl border border-outline-variant bg-surface-container-lowest p-md">
                    <div className="flex items-center gap-md">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant">
                        <Icon name={item.kind === "record" ? "analytics" : "medication"} />
                      </div>
                      <div>
                        <h5 className="text-headline-sm text-on-surface">{item.title}</h5>
                        <p className="text-label-md text-on-surface-variant">{item.subtitle}</p>
                      </div>
                    </div>
                    <button type="button" className="rounded-lg p-xs text-on-surface-variant transition-all hover:bg-surface-container-high">
                      <Icon name="download" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-lg lg:col-span-4">
            {nextBooking && (
              <div className="relative overflow-hidden rounded-xl bg-primary p-lg text-on-primary shadow-lg">
                <h3 className="mb-md text-label-sm uppercase tracking-widest opacity-80">Next Appointment</h3>
                <h4 className="text-headline-md">{nextBooking.doctorName}</h4>
                <p className="mb-lg text-label-md opacity-80">{nextBooking.serviceNames.join(", ")}</p>
                <div className="mb-lg flex items-center justify-between rounded-lg bg-on-primary/10 p-md">
                  <div className="flex items-center gap-sm">
                    <Icon name="calendar_today" />
                    <span className="text-label-md">{nextBooking.appointmentDate}</span>
                  </div>
                  <div className="flex items-center gap-sm">
                    <Icon name="schedule" />
                    <span className="text-label-md">{nextBooking.slotStartTime}</span>
                  </div>
                </div>
                <Link href={`/patient/bookings/${nextBooking.id}`}>
                  <Button variant="secondary" className="w-full !bg-on-primary !text-primary">
                    View Booking
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
