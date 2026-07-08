import { AppShell } from "@/components/shell/AppShell";
import { Card } from "@/components/ui/Card";
import { mockAnnouncements } from "@/data/mock";

// Stitch announcements_staff — view-only per Staff.md §9 / admin.md's
// confirmed Admin-only write authorization.
export default function StaffAnnouncementsPage() {
  return (
    <AppShell role="staff">
      <div className="space-y-lg">
        <div>
          <h2 className="text-headline-lg text-on-surface">Announcements</h2>
          <p className="text-label-md text-on-surface-variant">
            Announcements are managed by clinic administrators.
          </p>
        </div>
        <div className="space-y-md">
          {mockAnnouncements.map((a) => (
            <Card key={a.id}>
              <h3 className="text-headline-sm text-on-surface">{a.title}</h3>
              <p className="mt-xs text-body-md text-on-surface-variant">{a.body}</p>
              <p className="mt-sm text-label-sm text-on-surface-variant">
                {a.postedDate} · Posted by {a.postedBy}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
