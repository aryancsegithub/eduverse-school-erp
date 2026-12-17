"use client";

import React, { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NotifItem {
  id: string;
  title: string;
  body: string;
  channel: string;
  isRead: boolean;
  createdAt: string;
}

interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  publishedAt: string;
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotifItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = async () => {
    const res = await fetch("/api/v1/notifications");
    if (res.ok) {
      const data = await res.json();
      setNotifications(data.notifications ?? []);
      setAnnouncements(data.recentAnnouncements ?? []);
      setUnreadCount(data.unreadCount ?? 0);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    const res = await fetch("/api/v1/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    if (res.ok) {
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    }
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notification Center"
        className="relative"
      >
        <Bell className="h-4 w-4" />
        {(unreadCount > 0 || announcements.length > 0) && (
          <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 rounded-full bg-[#FF7000] text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 0 ? unreadCount : announcements.length}
          </span>
        )}
      </Button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-sm font-bold">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs font-semibold text-[#1769E8] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3.5 text-xs ${
                  n.isRead ? "opacity-70" : "bg-blue-50/40 dark:bg-blue-950/30"
                }`}
              >
                <p className="font-bold text-slate-900 dark:text-slate-100">{n.title}</p>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">{n.body}</p>
              </div>
            ))}

            {announcements.map((a) => (
              <div key={a.id} className="p-3.5 text-xs">
                <span className="text-[10px] font-bold uppercase text-[#1769E8]">
                  School Announcement
                </span>
                <p className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {a.title}
                </p>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">{a.body}</p>
              </div>
            ))}

            {notifications.length === 0 && announcements.length === 0 && (
              <p className="p-6 text-center text-xs text-slate-400">
                No notifications yet.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
