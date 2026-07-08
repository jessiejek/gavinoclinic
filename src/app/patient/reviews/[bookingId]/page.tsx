"use client";

import { use, useState } from "react";
import { useRouter, notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { faStar as faStarOutline } from "@fortawesome/free-regular-svg-icons";
import { cn } from "@/lib/cn";
import { mockBookings } from "@/data/mock";

// Stitch screen_15_leave_a_review. Per Patient.md §14: only for Completed
// bookings, one review per booking/doctor pair (not re-checked here — mock
// data only, per §1 scope).
export default function LeaveReviewPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = use(params);
  const router = useRouter();
  const booking = mockBookings.find((b) => b.id === bookingId);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  if (!booking) notFound();

  return (
    <AppShell role="patient">
      <Card className="mx-auto max-w-[28rem] text-center">
        <div className="mb-md flex items-center justify-center gap-md">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-container-high">
            <Icon name="person" className="text-[28px] text-on-surface-variant" />
          </div>
        </div>
        <h2 className="mb-xs text-headline-md text-on-surface">{booking.doctorName}</h2>
        <p className="mb-lg text-body-md text-on-surface-variant">How was your visit?</p>
        <div className="mb-lg flex justify-center gap-xs">
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} type="button" onClick={() => setRating(star)} aria-label={`${star} stars`}>
              <FontAwesomeIcon
                icon={star <= rating ? faStar : faStarOutline}
                className={cn("text-[36px]", star <= rating ? "text-tertiary" : "text-outline-variant")}
              />
            </button>
          ))}
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Optional comment"
          rows={4}
          className="mb-lg w-full rounded-lg border border-outline-variant p-md text-body-md"
        />
        <Button disabled={rating === 0} className="w-full" onClick={() => router.push(`/patient/bookings/${booking.id}`)}>
          Submit Review
        </Button>
      </Card>
    </AppShell>
  );
}
