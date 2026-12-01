import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Lock,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  EVENT_CATEGORY_META,
  getEventCategoryMeta,
  type EventCategory,
  type EventResponse,
  type ParticipantResponse,
} from '../types/api';
import { formatDateTime } from '../utils/format';

type EventTab = 'upcoming' | 'created' | 'participating' | 'past';

export const EventsPage: React.FC = () => {
  const {
    user,
    service,
    refreshVersion,
    setSelectedEventId,
    setIsCreateEventOpen,
    setOpenCreateEventCoords,
  } = useApp();

  const [tab, setTab] = useState<EventTab>('upcoming');
  const [category, setCategory] = useState<EventCategory | 'ALL'>('ALL');
  const [query, setQuery] = useState('');
  const [upcoming, setUpcoming] = useState<EventResponse[]>([]);
  const [myCreated, setMyCreated] = useState<EventResponse[]>([]);
  const [myParticipants, setMyParticipants] = useState<ParticipantResponse[]>([]);
  const [participantEvents, setParticipantEvents] = useState<EventResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const [up, created, myParts] = await Promise.all([
        service.getUpcomingEvents().catch(() => []),
        service.getMyCreatedEvents().catch(() => []),
        service.getMyParticipants().catch(() => []),
      ]);
      setUpcoming(up);
      setMyCreated(created);
      setMyParticipants(myParts);

      const knownById = new Map<string, EventResponse>();
      [...up, ...created].forEach((e) => knownById.set(e.id, e));
      const missingIds = myParts
        .map((p) => p.eventId)
        .filter((id) => !knownById.has(id));
      if (missingIds.length > 0) {
        const fetched = await Promise.all(
          missingIds.map((id) => service.getEventDetails(id).catch(() => null))
        );
        fetched.forEach((ev) => {
          if (ev) knownById.set(ev.id, ev);
        });
      }
      const partEvs = myParts
        .map((p) => knownById.get(p.eventId))
        .filter((e): e is EventResponse => Boolean(e));
      setParticipantEvents(partEvs);
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents, refreshVersion]);

  const myStatusByEventId = useMemo(() => {
    const map = new Map<string, ParticipantResponse>();
    myParticipants.forEach((p) => map.set(p.eventId, p));
    return map;
  }, [myParticipants]);

  const displayedEvents = useMemo(() => {
    let base: EventResponse[] = [];
    if (tab === 'upcoming') {
      base = upcoming;
    } else if (tab === 'created') {
      base = myCreated;
    } else if (tab === 'participating') {
      base = participantEvents;
    } else {
      base = [...myCreated, ...participantEvents].filter(
        (e, idx, arr) =>
          (e.eventStatus === 'COMPLETED' || e.eventStatus === 'CANCELLED') &&
          arr.findIndex((x) => x.id === e.id) === idx
      );
    }

    const q = query.trim().toLowerCase();
    return base.filter((e) => {
      if (category !== 'ALL' && e.category !== category) return false;
      if (
        q &&
        !e.title.toLowerCase().includes(q) &&
        !e.locationName.toLowerCase().includes(q) &&
        !(e.description || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [tab, upcoming, myCreated, participantEvents, category, query]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Campus Events</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Create open or closed-approval events, manage participants, and explore what&apos;s happening around TU Dublin.
          </p>
        </div>
        <button
          onClick={() => {
            setOpenCreateEventCoords(null);
            setIsCreateEventOpen(true);
          }}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-500/20 hover:brightness-110 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create New Event
        </button>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-1">
          {(
            [
              { id: 'upcoming', label: `Upcoming (${upcoming.length})` },
              { id: 'created', label: `My Created (${myCreated.length})` },
              { id: 'participating', label: `Participating (${myParticipants.length})` },
              { id: 'past', label: 'Completed / Cancelled' },
            ] as Array<{ id: EventTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                tab === t.id
                  ? 'bg-indigo-500 text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title or location..."
            className="w-full rounded-xl border border-[var(--outline)] bg-[var(--surface)] py-2 pl-9 pr-3.5 text-sm outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setCategory('ALL')}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
            category === 'ALL'
              ? 'border-indigo-500 bg-indigo-500 text-white'
              : 'border-[var(--outline)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          All Categories
        </button>
        {(Object.keys(EVENT_CATEGORY_META) as EventCategory[]).map((cat) => {
          const meta = EVENT_CATEGORY_META[cat];
          const active = category === cat;
          return (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'border-indigo-500 bg-indigo-500/15 text-indigo-400'
                  : 'border-[var(--outline)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {meta.label}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-52 animate-pulse rounded-2xl border border-[var(--outline)] bg-[var(--surface)]"
            />
          ))}
        </div>
      ) : displayedEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--outline)] bg-[var(--surface)]/50 p-12 text-center">
          <Calendar className="mb-3 h-10 w-10 text-[var(--text-secondary)]" />
          <div className="text-base font-bold">No events found</div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Try switching filters or create a brand-new campus event.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayedEvents.map((ev) => {
            const catMeta = getEventCategoryMeta(ev.category);
            const isCreator = ev.creatorId === user?.userId;
            const myPart = myStatusByEventId.get(ev.id);

            return (
              <div
                key={ev.id}
                onClick={() => setSelectedEventId(ev.id)}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-5 transition hover:-translate-y-0.5 hover:border-indigo-500/60 hover:shadow-lg"
              >
                <div>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${catMeta.badge}`}
                    >
                      {catMeta.label}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isCreator && (
                        <span className="rounded-full bg-indigo-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          Organizer
                        </span>
                      )}
                      {!isCreator && myPart && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            myPart.status === 'APPROVED'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : myPart.status === 'PENDING'
                              ? 'bg-amber-500/15 text-amber-500'
                              : 'bg-rose-500/15 text-rose-500'
                          }`}
                        >
                          {myPart.status}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)]">
                        {ev.eventType === 'OPEN' ? (
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 text-amber-500" />
                        )}
                        {ev.eventType}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base font-bold leading-snug group-hover:text-indigo-400">
                    {ev.title}
                  </h3>
                  {ev.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {ev.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 space-y-2 border-t border-[var(--outline)] pt-3 text-xs text-[var(--text-secondary)]">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                    <span className="truncate">{formatDateTime(ev.startTime)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                      <span className="truncate">{ev.locationName}</span>
                    </span>
                    {ev.maxParticipants != null && (
                      <span className="flex shrink-0 items-center gap-1 font-semibold">
                        <Users className="h-3.5 w-3.5" />
                        Max {ev.maxParticipants}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
