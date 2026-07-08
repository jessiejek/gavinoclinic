"use client";

import { use } from "react";
import { useRouter, notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Icon } from "@/components/ui/Icon";
import { VitalsEditor } from "@/components/doctor/VitalsEditor";
import { mockBookings } from "@/data/mock";

function VitalsDetailWorkflow({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const booking = mockBookings.find((b) => b.id === bookingId);

  if (!booking) notFound();

  return (
    <AppShell role="doctor">
      <div className="mx-auto max-w-[48rem] space-y-lg">
        <div>
          <button
            type="button"
            onClick={() => router.push(`/doctor/consultation/${bookingId}`)}
            className="mb-xs flex items-center gap-xs text-label-md text-primary hover:underline"
          >
            <Icon name="chevron_left" className="text-[16px]" />
            Back to Consultation
          </button>
          <h1 className="text-headline-md text-on-surface">Vital Signs — {booking.serviceNames.join(", ")}</h1>
          <p className="text-label-md text-on-surface-variant">{booking.appointmentDate}</p>
        </div>

        <VitalsEditor bookingId={bookingId} patientId={booking.patientId} />
      </div>
    </AppShell>
  );
}

export default function VitalsDetailPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = use(params);
  return <VitalsDetailWorkflow bookingId={bookingId} />;
}
