import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { NotificationResponse } from '../types/api';
import { formatRelativeTime } from '../utils/format';

export const NotificationsPage: React.FC = () => {
  const { service, refreshVersion, triggerRefresh, toast } = useApp();
  const [items, setItems] = useState<NotificationResponse[]>([]);

  const load = useCallback(async () => {
    const list = await service.getNotifications().catch(() => []);
    setItems(list);
  }, [service]);

  useEffect(() => {
    load();
  }, [load, refreshVersion]);

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Notifications</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {unreadCount} unread alert{unreadCount === 1 ? '' : 's'} across events, friends, and groups.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={async () => {
              await service.markAllNotificationsRead();
              toast('All notifications marked as read', 'success');
              triggerRefresh();
              load();
            }}
            className="flex items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3.5 py-2 text-xs font-bold hover:border-indigo-500 cursor-pointer"
          >
            <CheckCheck className="h-4 w-4 text-indigo-500" />
            Mark All Read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--outline)] p-12 text-center">
          <Bell className="mb-2 h-8 w-8 text-[var(--text-secondary)]" />
          <div className="text-sm font-bold">You&apos;re all caught up!</div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <div
              key={n.id}
              className={`flex items-start justify-between gap-4 rounded-2xl border p-4 transition ${
                n.isRead
                  ? 'border-[var(--outline)] bg-[var(--surface)]'
                  : 'border-indigo-500/40 bg-indigo-500/8'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-indigo-500" />}
                  <span className="text-sm font-bold">{n.title}</span>
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    {formatRelativeTime(n.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{n.message}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {!n.isRead && (
                  <button
                    onClick={async () => {
                      await service.markNotificationRead(n.id);
                      triggerRefresh();
                      load();
                    }}
                    title="Mark as read"
                    className="rounded-lg bg-indigo-500/15 p-1.5 text-indigo-400 hover:bg-indigo-500/25 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  onClick={async () => {
                    await service.deleteNotification(n.id);
                    triggerRefresh();
                    load();
                  }}
                  title="Delete notification"
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-rose-500/15 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
