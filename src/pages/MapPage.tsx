import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Camera,
  Eye,
  EyeOff,
  LocateFixed,
  MapPin,
  MessageSquare,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CampusMap, type MapMarkerItem } from '../components/CampusMap';
import { useApp } from '../context/AppContext';
import {
  CAMPUS_PRESET_LOCATIONS,
  DUBLIN_CAMPUS_CENTER,
  EVENT_CATEGORY_META,
  getEventCategoryMeta,
  type CustomPlace,
  type EventCategory,
  type EventResponse,
  type PlaceCategory,
  type StoryMapMarkerResponse,
  type UserLocationDto,
} from '../types/api';
import { formatDateTime, formatRelativeTime, getInitials } from '../utils/format';

type Selection =
  | { type: 'event'; item: EventResponse }
  | { type: 'friend'; item: UserLocationDto }
  | { type: 'story'; item: StoryMapMarkerResponse }
  | { type: 'place'; item: CustomPlace }
  | null;

const PLACE_COLORS: Record<PlaceCategory, string> = {
  BAR: '#F59E0B',
  CAFE: '#EC4899',
  RESTAURANT: '#EF4444',
  LIBRARY: '#3B82F6',
  GYM: '#10B981',
  FACILITY: '#6366F1',
  PARK: '#22C55E',
  OTHER: '#8B5CF6',
};

export const MapPage: React.FC = () => {
  const {
    service,
    resolvedDark,
    refreshVersion,
    toast,
    setSelectedEventId,
    setOpenCreateEventCoords,
    setIsCreateEventOpen,
    setActiveTab,
    setActiveChannelId,
  } = useApp();

  const [events, setEvents] = useState<EventResponse[]>([]);
  const [friendsLoc, setFriendsLoc] = useState<UserLocationDto[]>([]);
  const [stories, setStories] = useState<StoryMapMarkerResponse[]>([]);
  const [places, setPlaces] = useState<CustomPlace[]>([]);

  const [showEvents, setShowEvents] = useState(true);
  const [showFriends, setShowFriends] = useState(true);
  const [showStories, setShowStories] = useState(true);
  const [showPlaces, setShowPlaces] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<EventCategory | 'ALL'>('ALL');
  const [ghostMode, setGhostMode] = useState(false);

  const [mapCenter, setMapCenter] = useState<[number, number]>(DUBLIN_CAMPUS_CENTER);
  const [selection, setSelection] = useState<Selection>(null);
  const [pinMode, setPinMode] = useState<'none' | 'event' | 'place'>('none');

  // Add Custom Place Modal
  const [newPlaceCoords, setNewPlaceCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [placeName, setPlaceName] = useState('');
  const [placeCategory, setPlaceCategory] = useState<PlaceCategory>('FACILITY');

  const loadMapData = useCallback(async () => {
    const [evs, locs, friendsList, sts, pls] = await Promise.all([
      service.getUpcomingEvents().catch(() => []),
      service.getFriendsLocations().catch(() => []),
      service.getFriends().catch(() => []),
      service.getNearbyStories(DUBLIN_CAMPUS_CENTER[0], DUBLIN_CAMPUS_CENTER[1]).catch(() => []),
      service.getCustomPlaces().catch(() => []),
    ]);

    const profileByUserId = new Map<
      string,
      { username?: string; fullName?: string; course?: string }
    >();
    friendsList.forEach((f) => {
      const u = f.user as {
        userId?: string;
        id?: string;
        username?: string;
        fullName?: string;
        course?: string | null;
      };
      const uid = u.userId || u.id;
      if (uid) {
        profileByUserId.set(uid, {
          username: u.username,
          fullName: u.fullName,
          course: u.course || undefined,
        });
      }
    });

    const enrichedLocs = locs.map((loc) => {
      const profile = profileByUserId.get(loc.userId);
      return {
        ...loc,
        username: loc.username || profile?.username,
        fullName: loc.fullName || profile?.fullName,
        course: loc.course || profile?.course,
      };
    });

    setEvents(evs);
    setFriendsLoc(enrichedLocs);
    setStories(sts);
    setPlaces(pls);
  }, [service]);

  useEffect(() => {
    loadMapData();
  }, [loadMapData, refreshVersion]);

  const markers = useMemo<MapMarkerItem[]>(() => {
    const list: MapMarkerItem[] = [];

    if (showEvents) {
      events
        .filter(
          (e) =>
            (categoryFilter === 'ALL' || e.category === categoryFilter) &&
            Number.isFinite(e.latitude) &&
            Number.isFinite(e.longitude)
        )
        .forEach((ev) => {
          const meta = getEventCategoryMeta(ev.category);
          list.push({
            id: `ev-${ev.id}`,
            lat: ev.latitude,
            lng: ev.longitude,
            title: ev.title,
            subtitle: ev.locationName,
            color: meta.color,
            kind: 'event',
            badgeText: meta.label,
            onClick: () => setSelection({ type: 'event', item: ev }),
          });
        });
    }

    if (showFriends) {
      friendsLoc
        .filter((f) => Number.isFinite(f.latitude) && Number.isFinite(f.longitude))
        .forEach((f) => {
          list.push({
            id: `fr-${f.userId}`,
            lat: f.latitude,
            lng: f.longitude,
            title: f.fullName || f.username || 'Friend',
            subtitle: f.course,
            color: '#3B82F6',
            kind: 'friend',
            badgeText: getInitials(f.fullName || f.username),
            onClick: () => setSelection({ type: 'friend', item: f }),
          });
        });
    }

    if (showStories) {
      stories
        .filter((s) => Number.isFinite(s.latitude) && Number.isFinite(s.longitude))
        .forEach((s) => {
          list.push({
            id: `st-${s.storyId}`,
            lat: s.latitude,
            lng: s.longitude,
            title: s.authorName,
            subtitle: s.caption || 'Campus Story',
            color: '#EC4899',
            kind: 'story',
            badgeText: getInitials(s.authorName),
            onClick: () => setSelection({ type: 'story', item: s }),
          });
        });
    }

    if (showPlaces) {
      places
        .filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude))
        .forEach((p) => {
          list.push({
            id: `pl-${p.id}`,
            lat: p.latitude,
            lng: p.longitude,
            title: p.name,
            color: PLACE_COLORS[p.category] || '#6366F1',
            kind: 'place',
            onClick: () => setSelection({ type: 'place', item: p }),
          });
        });
    }

    return list;
  }, [
    showEvents,
    showFriends,
    showStories,
    showPlaces,
    categoryFilter,
    events,
    friendsLoc,
    stories,
    places,
  ]);

  const handleToggleGhost = async () => {
    try {
      if (ghostMode) {
        await service.updateMyLocation(DUBLIN_CAMPUS_CENTER[0], DUBLIN_CAMPUS_CENTER[1]);
        setGhostMode(false);
        toast('Location sharing resumed on campus map', 'success');
      } else {
        await service.enableGhostMode();
        setGhostMode(true);
        toast('Ghost Mode enabled — your location is hidden', 'info');
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update Ghost Mode', 'error');
    }
  };

  const handleMapClick = (lat: number, lng: number) => {
    if (pinMode === 'event') {
      setPinMode('none');
      setOpenCreateEventCoords({ lat, lng });
      setIsCreateEventOpen(true);
    } else if (pinMode === 'place') {
      setPinMode('none');
      setNewPlaceCoords({ lat, lng });
    } else {
      setSelection(null);
    }
  };

  const handleSaveCustomPlace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaceCoords || !placeName.trim()) return;
    await service.addCustomPlace(placeName.trim(), placeCategory, newPlaceCoords.lat, newPlaceCoords.lng);
    toast(`Pinned "${placeName.trim()}" to your campus map`, 'success');
    setPlaceName('');
    setNewPlaceCoords(null);
    loadMapData();
  };

  return (
    <div className="relative flex h-[calc(100vh-4rem)] w-full flex-col overflow-hidden">
      {/* Floating Top Controls */}
      <div className="pointer-events-none absolute left-4 right-4 top-4 z-[400] flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--outline)] bg-[var(--surface)]/92 p-1.5 shadow-xl backdrop-blur-md">
          <button
            onClick={() => setShowEvents(!showEvents)}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              showEvents ? 'bg-indigo-500 text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--elevated)]'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" /> Events ({events.length})
          </button>
          <button
            onClick={() => setShowFriends(!showFriends)}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              showFriends ? 'bg-blue-500 text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--elevated)]'
            }`}
          >
            <Users className="h-3.5 w-3.5" /> Friends ({friendsLoc.length})
          </button>
          <button
            onClick={() => setShowStories(!showStories)}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              showStories ? 'bg-pink-500 text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--elevated)]'
            }`}
          >
            <Camera className="h-3.5 w-3.5" /> Stories ({stories.length})
          </button>
          <button
            onClick={() => setShowPlaces(!showPlaces)}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              showPlaces ? 'bg-emerald-500 text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--elevated)]'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" /> Places ({places.length})
          </button>

          <select
            aria-label="Filter events by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as EventCategory | 'ALL')}
            className="ml-1 rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold outline-none cursor-pointer"
          >
            <option value="ALL">All Categories</option>
            {(Object.keys(EVENT_CATEGORY_META) as EventCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {EVENT_CATEGORY_META[cat].label}
              </option>
            ))}
          </select>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            onClick={() => setPinMode(pinMode === 'event' ? 'none' : 'event')}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold shadow-lg backdrop-blur-md transition cursor-pointer ${
              pinMode === 'event'
                ? 'border-indigo-400 bg-indigo-600 text-white'
                : 'border-[var(--outline)] bg-[var(--surface)]/92 text-[var(--text-primary)] hover:border-indigo-500'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            {pinMode === 'event' ? 'Click map to place event...' : 'Drop Pin for Event'}
          </button>

          <button
            onClick={() => setPinMode(pinMode === 'place' ? 'none' : 'place')}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold shadow-lg backdrop-blur-md transition cursor-pointer ${
              pinMode === 'place'
                ? 'border-emerald-400 bg-emerald-600 text-white'
                : 'border-[var(--outline)] bg-[var(--surface)]/92 text-[var(--text-primary)] hover:border-emerald-500'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            {pinMode === 'place' ? 'Click map to pin place...' : 'Add Place'}
          </button>

          <button
            onClick={handleToggleGhost}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold shadow-lg backdrop-blur-md transition cursor-pointer ${
              ghostMode
                ? 'border-amber-500/50 bg-amber-500/20 text-amber-400'
                : 'border-[var(--outline)] bg-[var(--surface)]/92 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            title="Toggle location visibility"
          >
            {ghostMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {ghostMode ? 'Ghost On' : 'Visible'}
          </button>

          <button
            onClick={() => setMapCenter([...DUBLIN_CAMPUS_CENTER])}
            title="Recenter on TU Dublin Grangegorman"
            className="rounded-xl border border-[var(--outline)] bg-[var(--surface)]/92 p-2 text-[var(--text-secondary)] shadow-lg backdrop-blur-md hover:text-indigo-500 cursor-pointer"
          >
            <LocateFixed className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Campus Quick Jump Bar */}
      <div className="pointer-events-none absolute bottom-4 left-14 z-[400] hidden items-center gap-1.5 md:flex">
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-2xl border border-[var(--outline)] bg-[var(--surface)]/92 p-1.5 shadow-xl backdrop-blur-md">
          {CAMPUS_PRESET_LOCATIONS.slice(0, 4).map((loc) => (
            <button
              key={loc.name}
              onClick={() => setMapCenter([loc.latitude, loc.longitude])}
              className="rounded-xl px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--elevated)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {loc.name.split('(')[0].split('—')[0].trim()}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Marker Inspector Card */}
      {selection && (
        <div className="absolute bottom-4 right-4 z-[400] w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--outline)] bg-[var(--surface)]/95 p-4 shadow-2xl backdrop-blur-md">
          <div className="mb-2 flex items-start justify-between gap-2">
            <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-400">
              {selection.type}
            </span>
            <button
              onClick={() => setSelection(null)}
              className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--elevated)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {selection.type === 'event' && (
            <div className="space-y-2.5">
              <h3 className="text-base font-bold leading-snug">{selection.item.title}</h3>
              <div className="text-xs text-[var(--text-secondary)]">
                <div>{selection.item.locationName}</div>
                <div className="mt-0.5">{formatDateTime(selection.item.startTime)}</div>
              </div>
              <button
                onClick={() => setSelectedEventId(selection.item.id)}
                className="w-full rounded-xl bg-indigo-500 py-2 text-xs font-bold text-white hover:brightness-110 cursor-pointer"
              >
                Open Event &amp; Participants
              </button>
            </div>
          )}

          {selection.type === 'friend' && (
            <div className="space-y-3">
              <div>
                <h3 className="text-base font-bold">
                  {selection.item.fullName || selection.item.username || 'Friend'}
                </h3>
                <div className="text-xs text-[var(--text-secondary)]">
                  {selection.item.username ? `@${selection.item.username} · ` : ''}
                  Updated {formatRelativeTime(selection.item.updatedAt)}
                </div>
                {selection.item.course && (
                  <div className="mt-1 text-xs text-[var(--text-secondary)]">{selection.item.course}</div>
                )}
              </div>
              <button
                onClick={async () => {
                  try {
                    const ch = await service.createDirectChannel(selection.item.userId);
                    setActiveChannelId(ch.id);
                    setActiveTab('messages');
                  } catch (err) {
                    toast(err instanceof Error ? err.message : 'Cannot start DM', 'error');
                  }
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-500 py-2 text-xs font-bold text-white hover:brightness-110 cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" /> Message Friend
              </button>
            </div>
          )}

          {selection.type === 'story' && (
            <div className="space-y-2.5">
              <img
                src={selection.item.mediaUrl}
                alt={selection.item.caption || 'Story'}
                className="h-36 w-full rounded-xl object-cover"
              />
              <div className="text-sm font-bold">{selection.item.authorName}</div>
              {selection.item.caption && (
                <p className="text-xs text-[var(--text-secondary)]">{selection.item.caption}</p>
              )}
              <button
                onClick={() => setActiveTab('stories')}
                className="w-full rounded-xl bg-pink-500 py-2 text-xs font-bold text-white cursor-pointer"
              >
                View All Campus Stories
              </button>
            </div>
          )}

          {selection.type === 'place' && (
            <div className="space-y-3">
              <div>
                <h3 className="text-base font-bold">{selection.item.name}</h3>
                <div className="text-xs text-[var(--text-secondary)]">{selection.item.category}</div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setOpenCreateEventCoords({
                      lat: selection.item.latitude,
                      lng: selection.item.longitude,
                    });
                    setIsCreateEventOpen(true);
                  }}
                  className="flex-1 rounded-xl bg-indigo-500 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  Create Event Here
                </button>
                <button
                  onClick={async () => {
                    await service.deleteCustomPlace(selection.item.id);
                    setSelection(null);
                    loadMapData();
                    toast('Custom place removed', 'info');
                  }}
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-500 cursor-pointer"
                  title="Remove place"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Map Canvas */}
      <div className="flex-1">
        <CampusMap
          center={mapCenter}
          zoom={16}
          dark={resolvedDark}
          markers={markers}
          onMapClick={handleMapClick}
        />
      </div>

      {/* Add Custom Place Modal */}
      {newPlaceCoords && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveCustomPlace}
            className="w-full max-w-sm space-y-4 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Pin Custom Campus Place</h3>
              <button
                type="button"
                onClick={() => setNewPlaceCoords(null)}
                className="text-[var(--text-secondary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              autoFocus
              required
              type="text"
              value={placeName}
              onChange={(e) => setPlaceName(e.target.value)}
              placeholder="e.g. Secret Study Corner"
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <select
              value={placeCategory}
              onChange={(e) => setPlaceCategory(e.target.value as PlaceCategory)}
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-sm outline-none"
            >
              {(['FACILITY', 'LIBRARY', 'CAFE', 'RESTAURANT', 'GYM', 'PARK', 'BAR', 'OTHER'] as PlaceCategory[]).map(
                (c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                )
              )}
            </select>
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-white hover:brightness-110 cursor-pointer"
            >
              Save Campus Place
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
