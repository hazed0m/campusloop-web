import React, { useEffect, useState } from 'react';
import { Calendar, Search, User, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { EventResponse, GroupResponse, UserProfileResponse } from '../types/api';
import { formatDateTime } from '../utils/format';

export const SearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    service,
    setActiveTab,
    setSelectedEventId,
    toast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [events, setEvents] = useState<EventResponse[]>([]);
  const [groups, setGroups] = useState<GroupResponse[]>([]);
  const [users, setUsers] = useState<UserProfileResponse[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(!isSearchOpen);
      } else if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const q = query.trim().toLowerCase();
        const [evAll, grpRes, usrRes] = await Promise.all([
          service.getUpcomingEvents().catch(() => []),
          q ? service.searchGroups(query.trim()).catch(() => []) : service.getGroups().catch(() => []),
          q ? service.searchUsers(query.trim()).catch(() => []) : Promise.resolve([]),
        ]);
        if (cancelled) return;
        setEvents(
          q
            ? evAll.filter(
                (ev) =>
                  ev.title.toLowerCase().includes(q) ||
                  ev.locationName.toLowerCase().includes(q) ||
                  ev.category.toLowerCase().includes(q)
              )
            : evAll.slice(0, 4)
        );
        setGroups(grpRes.slice(0, 4));
        setUsers(usrRes.slice(0, 4));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isSearchOpen, query, service]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[1100] flex items-start justify-center bg-black/60 p-4 pt-16 backdrop-blur-xs"
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--outline)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--outline)] px-4 py-3">
          <Search className="h-5 w-5 text-indigo-500" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, groups, or students..."
            className="flex-1 bg-transparent text-sm outline-none"
          />
          <button
            onClick={() => setIsSearchOpen(false)}
            className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--elevated)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] space-y-5 overflow-y-auto p-4">
          {loading && (
            <div className="text-center text-xs text-[var(--text-secondary)]">Searching...</div>
          )}

          {/* Events */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <Calendar className="h-3.5 w-3.5 text-indigo-500" /> Events ({events.length})
            </div>
            {events.length === 0 ? (
              <div className="text-xs text-[var(--text-secondary)]">No matching events.</div>
            ) : (
              <div className="space-y-1.5">
                {events.slice(0, 5).map((ev) => (
                  <button
                    key={ev.id}
                    onClick={() => {
                      setIsSearchOpen(false);
                      setSelectedEventId(ev.id);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-[var(--outline)] bg-[var(--bg)]/60 px-3.5 py-2.5 text-left transition hover:border-indigo-500 cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-semibold">{ev.title}</div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {ev.locationName} · {formatDateTime(ev.startTime)}
                      </div>
                    </div>
                    <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-400">
                      {ev.category}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Groups */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <Users className="h-3.5 w-3.5 text-blue-500" /> Groups ({groups.length})
            </div>
            {groups.length === 0 ? (
              <div className="text-xs text-[var(--text-secondary)]">No matching groups.</div>
            ) : (
              <div className="space-y-1.5">
                {groups.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => {
                      setIsSearchOpen(false);
                      setActiveTab('groups');
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-[var(--outline)] bg-[var(--bg)]/60 px-3.5 py-2 text-left transition hover:border-indigo-500 cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-semibold">{g.name}</div>
                      <div className="text-xs text-[var(--text-secondary)]">{g.memberCount} members</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Students */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <User className="h-3.5 w-3.5 text-emerald-500" /> Students ({users.length})
            </div>
            {users.length === 0 ? (
              <div className="text-xs text-[var(--text-secondary)]">No matching students.</div>
            ) : (
              <div className="space-y-1.5">
                {users.map((u) => (
                  <div
                    key={u.userId}
                    className="flex items-center justify-between rounded-xl border border-[var(--outline)] bg-[var(--bg)]/60 px-3.5 py-2"
                  >
                    <div>
                      <div className="text-sm font-semibold">{u.fullName}</div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        @{u.username} {u.course ? `· ${u.course}` : ''}
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        try {
                          await service.sendFriendRequest(u.userId);
                          toast(`Friend request sent to ${u.fullName}`, 'success');
                        } catch (err) {
                          toast(err instanceof Error ? err.message : 'Already connected', 'info');
                        }
                      }}
                      className="rounded-lg bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-400 hover:bg-indigo-500/25 cursor-pointer"
                    >
                      Add Friend
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
