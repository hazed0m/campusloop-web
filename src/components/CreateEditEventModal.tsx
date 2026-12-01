import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Lock, MapPin, ShieldCheck, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CAMPUS_PRESET_LOCATIONS,
  DUBLIN_CAMPUS_CENTER,
  EVENT_CATEGORY_META,
  getEventCategoryMeta,
  type EventCategory,
  type EventResponse,
  type EventType,
} from '../types/api';
import { toLocalDateTimeInput } from '../utils/format';
import { CampusMap, type MapMarkerItem } from './CampusMap';

interface CreateEditEventModalProps {
  open: boolean;
  editingEvent?: EventResponse | null;
  initialCoords?: { lat: number; lng: number } | null;
  onClose: () => void;
  onSaved: (ev: EventResponse) => void;
}

const CATEGORIES: EventCategory[] = [
  'STUDY',
  'IT',
  'SPORT',
  'ENTERTAINMENT',
  'COMPETITION',
  'EDUCATION',
];

export const CreateEditEventModal: React.FC<CreateEditEventModalProps> = ({
  open,
  editingEvent,
  initialCoords,
  onClose,
  onSaved,
}) => {
  const { service, resolvedDark, toast, triggerRefresh } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<EventCategory>('IT');
  const [eventType, setEventType] = useState<EventType>('OPEN');
  const [startTimeLocal, setStartTimeLocal] = useState(toLocalDateTimeInput());
  const [locationName, setLocationName] = useState(CAMPUS_PRESET_LOCATIONS[0].name);
  const [latitude, setLatitude] = useState<number>(DUBLIN_CAMPUS_CENTER[0]);
  const [longitude, setLongitude] = useState<number>(DUBLIN_CAMPUS_CENTER[1]);
  const [maxParticipants, setMaxParticipants] = useState<string>('15');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingEvent) {
      setTitle(editingEvent.title);
      setDescription(editingEvent.description || '');
      setCategory(getEventCategoryMeta(editingEvent.category) ? (editingEvent.category in EVENT_CATEGORY_META ? editingEvent.category : 'STUDY') : 'STUDY');
      setEventType(editingEvent.eventType);
      setStartTimeLocal(toLocalDateTimeInput(editingEvent.startTime));
      setLocationName(editingEvent.locationName);
      setLatitude(editingEvent.latitude);
      setLongitude(editingEvent.longitude);
      setMaxParticipants(editingEvent.maxParticipants != null ? String(editingEvent.maxParticipants) : '');
    } else {
      setTitle('');
      setDescription('');
      setCategory('IT');
      setEventType('OPEN');
      setStartTimeLocal(toLocalDateTimeInput());
      setLocationName(
        initialCoords ? 'Selected Campus Pin' : CAMPUS_PRESET_LOCATIONS[0].name
      );
      setLatitude(initialCoords?.lat ?? DUBLIN_CAMPUS_CENTER[0]);
      setLongitude(initialCoords?.lng ?? DUBLIN_CAMPUS_CENTER[1]);
      setMaxParticipants('15');
    }
  }, [open, editingEvent, initialCoords]);

  const pinMarker = useMemo<MapMarkerItem[]>(
    () => [
      {
        id: 'picker-pin',
        lat: latitude,
        lng: longitude,
        title: locationName || 'Event Location',
        color: EVENT_CATEGORY_META[category].color,
        kind: 'pin',
      },
    ],
    [latitude, longitude, locationName, category]
  );

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Event title is required.');
      return;
    }
    if (!locationName.trim()) {
      setError('Location name is required.');
      return;
    }
    const parsedMax = maxParticipants.trim() ? Number(maxParticipants.trim()) : null;
    if (parsedMax !== null && (!Number.isFinite(parsedMax) || parsedMax < 1)) {
      setError('Max participants must be at least 1 (or leave blank for unlimited).');
      return;
    }

    const isoStart = new Date(startTimeLocal).toISOString();
    setSubmitting(true);
    setError(null);
    try {
      const saved = editingEvent
        ? await service.updateEvent(editingEvent.id, {
            title: title.trim(),
            description: description.trim() || undefined,
            category,
            startTime: isoStart,
            locationName: locationName.trim(),
            latitude,
            longitude,
            maxParticipants: parsedMax,
          })
        : await service.createEvent({
            title: title.trim(),
            description: description.trim() || undefined,
            category,
            eventType,
            startTime: isoStart,
            locationName: locationName.trim(),
            latitude,
            longitude,
            maxParticipants: parsedMax,
          });
      toast(
        editingEvent
          ? `Updated "${saved.title}"`
          : `Created "${saved.title}" (you are auto-joined as Organizer)`,
        'success'
      );
      triggerRefresh();
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save event');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--outline)] bg-[var(--surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--outline)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {editingEvent ? 'Edit Campus Event' : 'Create Campus Event'}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Organizers are automatically added as approved participants.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--elevated)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-6">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-500">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                Event Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Spring Boot & Kotlin Study Jam"
                className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What should students bring or expect?"
                className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                Category
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  const meta = EVENT_CATEGORY_META[cat];
                  return (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`rounded-xl border px-2 py-2 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-500'
                          : 'border-[var(--outline)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                Access Type {editingEvent ? '(Locked after creation)' : ''}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={Boolean(editingEvent)}
                  onClick={() => setEventType('OPEN')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                    eventType === 'OPEN'
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-500'
                      : 'border-[var(--outline)] bg-[var(--bg)] text-[var(--text-secondary)]'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  Open (Instant)
                </button>
                <button
                  type="button"
                  disabled={Boolean(editingEvent)}
                  onClick={() => setEventType('CLOSED')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                    eventType === 'CLOSED'
                      ? 'border-amber-500 bg-amber-500/15 text-amber-500'
                      : 'border-[var(--outline)] bg-[var(--bg)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Lock className="h-4 w-4" />
                  Closed (Approval)
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                Start Date &amp; Time *
              </label>
              <input
                type="datetime-local"
                value={startTimeLocal}
                onChange={(e) => setStartTimeLocal(e.target.value)}
                className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                Max Participants (blank = unlimited)
              </label>
              <div className="relative">
                <Users className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  type="number"
                  min={1}
                  value={maxParticipants}
                  onChange={(e) => setMaxParticipants(e.target.value)}
                  placeholder="e.g. 15"
                  className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] py-2.5 pl-9 pr-3.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Location & Interactive Map Picker */}
          <div className="space-y-3 rounded-2xl border border-[var(--outline)] bg-[var(--bg)]/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                <MapPin className="h-4 w-4 text-indigo-500" />
                Campus Location (Click map or pick preset)
              </div>
              <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                {latitude.toFixed(5)}, {longitude.toFixed(5)}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CAMPUS_PRESET_LOCATIONS.slice(0, 6).map((preset) => (
                <button
                  type="button"
                  key={preset.name}
                  onClick={() => {
                    setLocationName(preset.name);
                    setLatitude(preset.latitude);
                    setLongitude(preset.longitude);
                  }}
                  className="rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-indigo-500 hover:text-indigo-500 cursor-pointer"
                >
                  {preset.name.split('—')[0].split('(')[0].trim()}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="Location name (e.g. Central Quad Room 204)"
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />

            <div className="h-48 overflow-hidden rounded-xl border border-[var(--outline)]">
              <CampusMap
                center={[latitude, longitude]}
                zoom={16}
                dark={resolvedDark}
                markers={pinMarker}
                onMapClick={(lat, lng) => {
                  setLatitude(lat);
                  setLongitude(lng);
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[var(--outline)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--outline)] px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--elevated)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 hover:brightness-110 disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'Saving...'
                : editingEvent
                ? 'Save Changes'
                : 'Publish Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
