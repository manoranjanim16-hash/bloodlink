'use client';

import Link from 'next/link';

export default function NotificationBell({ count = 0 }) {
  return <Link href="/notifications" aria-label={`${count} unread notifications`}>Notifications{count > 0 && <span className="badge">{count}</span>}</Link>;
}
