import { Bell } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const NOTIFICATIONS = [
  {
    id: 1,
    text: 'reader@next.local thích bài "Optimistic UI"',
    ago: '2 phút',
    unread: true,
  },
  {
    id: 2,
    text: 'Bình luận mới trên "Server Components là gì"',
    ago: '1 giờ',
    unread: true,
  },
  {
    id: 3,
    text: 'Bản backup database tuần hoàn thành',
    ago: '6 giờ',
    unread: false,
  },
  {
    id: 4,
    text: 'writer@next.local xuất bản 1 bài mới',
    ago: '1 ngày',
    unread: false,
  },
];

/** Slot 2 — 0.6s delay, chứng minh slot này không chờ @analytics. */
export default async function NotificationsSlot() {
  await new Promise((resolve) => setTimeout(resolve, 600));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Bell className="size-4" aria-hidden /> Thông báo
          <span className="text-muted-foreground font-mono text-[10px]">
            (@notifications, 0.6s)
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {NOTIFICATIONS.map((n) => (
          <div
            key={n.id}
            className="flex items-start justify-between gap-3 text-sm"
          >
            <p>
              {n.unread ? (
                <Badge className="mr-2 align-middle" variant="default">
                  mới
                </Badge>
              ) : null}
              {n.text}
            </p>
            <span className="text-muted-foreground shrink-0 text-xs">
              {n.ago}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
