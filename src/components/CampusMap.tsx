import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { DUBLIN_CAMPUS_CENTER } from '../types/api';

export interface MapMarkerItem {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  color: string;
  kind: 'event' | 'story' | 'friend' | 'place' | 'pin';
  badgeText?: string;
  onClick?: () => void;
}

interface CampusMapProps {
  center?: [number, number];
  zoom?: number;
  dark: boolean;
  markers?: MapMarkerItem[];
  onMapClick?: (lat: number, lng: number) => void;
  className?: string;
  interactive?: boolean;
}

const LOCAL_MAPBOX_TOKEN_KEY = 'campusloop_mapbox_token';

function resolveMapboxToken(): string {
  try {
    const saved = localStorage.getItem(LOCAL_MAPBOX_TOKEN_KEY)?.trim();
    if (saved && saved.startsWith('pk.')) return saved;
  } catch {
    // ignore storage errors
  }
  return (import.meta.env.VITE_MAPBOX_TOKEN || '').trim();
}

function buildMarkerElement(m: MapMarkerItem): { el: HTMLElement; anchor: 'center' | 'bottom' } {
  const el = document.createElement('div');
  const safeTitle = m.title.replace(/[<>&"]/g, '');

  if (m.kind === 'friend') {
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
        <div style="position:relative;width:36px;height:36px;border-radius:999px;background:${m.color};color:#fff;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;border:2.5px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.4);">
          ${m.badgeText || 'FR'}
          <span style="position:absolute;bottom:-1px;right:-1px;width:10px;height:10px;border-radius:999px;background:#10B981;border:2px solid #fff;"></span>
        </div>
        <div style="margin-top:2px;padding:1px 6px;border-radius:6px;background:rgba(15,23,42,0.88);color:#fff;font-size:10px;font-weight:600;white-space:nowrap;">${safeTitle}</div>
      </div>
    `;
    return { el, anchor: 'center' };
  }

  if (m.kind === 'story') {
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
        <div style="width:36px;height:36px;border-radius:999px;padding:2.5px;background:linear-gradient(135deg,#F59E0B,#EC4899,#6366F1);box-shadow:0 4px 12px rgba(0,0,0,0.4);">
          <div style="width:100%;height:100%;border-radius:999px;background:#161B26;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;">
            ${m.badgeText || 'ST'}
          </div>
        </div>
      </div>
    `;
    return { el, anchor: 'center' };
  }

  if (m.kind === 'place') {
    el.innerHTML = `
      <div style="display:flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;background:rgba(15,23,42,0.9);color:#fff;border:1.5px solid ${m.color};font-size:11px;font-weight:600;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,0.3);cursor:pointer;">
        <span style="width:7px;height:7px;border-radius:999px;background:${m.color};display:inline-block;"></span>
        ${safeTitle}
      </div>
    `;
    return { el, anchor: 'center' };
  }

  if (m.kind === 'pin') {
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;">
        <div style="width:26px;height:26px;border-radius:999px 999px 999px 0;transform:rotate(-45deg);background:${m.color};border:3px solid #fff;box-shadow:0 6px 14px rgba(0,0,0,0.45);"></div>
      </div>
    `;
    return { el, anchor: 'bottom' };
  }

  // Event marker
  el.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
      <div style="display:flex;align-items:center;gap:5px;padding:4px 9px;border-radius:999px;background:${m.color};color:#fff;font-size:11px;font-weight:700;border:2px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,0.4);white-space:nowrap;max-width:175px;overflow:hidden;text-overflow:ellipsis;">
        <span>${m.badgeText || 'EV'}</span>
        <span style="overflow:hidden;text-overflow:ellipsis;">${safeTitle}</span>
      </div>
      <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid ${m.color};margin-top:-1px;"></div>
    </div>
  `;
  return { el, anchor: 'bottom' };
}

function add3DBuildingsLayer(map: mapboxgl.Map, dark: boolean) {
  if (map.getLayer('campus-3d-buildings')) return;
  const layers = map.getStyle().layers || [];
  const labelLayerId = layers.find(
    (l) => l.type === 'symbol' && l.layout && 'text-field' in l.layout
  )?.id;

  if (!map.getSource('composite')) return;

  map.addLayer(
    {
      id: 'campus-3d-buildings',
      source: 'composite',
      'source-layer': 'building',
      filter: ['==', 'extrude', 'true'],
      type: 'fill-extrusion',
      minzoom: 14.5,
      paint: {
        'fill-extrusion-color': dark ? '#1E293B' : '#CBD5E1',
        'fill-extrusion-height': ['get', 'height'],
        'fill-extrusion-base': ['get', 'min_height'],
        'fill-extrusion-opacity': 0.55,
      },
    },
    labelLayerId
  );
}

export const CampusMap: React.FC<CampusMapProps> = ({
  center = DUBLIN_CAMPUS_CENTER,
  zoom = 16,
  dark,
  markers = [],
  onMapClick,
  className = 'h-full w-full',
  interactive = true,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerInstancesRef = useRef<mapboxgl.Marker[]>([]);
  const onMapClickRef = useRef(onMapClick);
  onMapClickRef.current = onMapClick;
  const darkRef = useRef(dark);
  darkRef.current = dark;

  const [token, setToken] = useState<string>(() => resolveMapboxToken());
  const [tokenInput, setTokenInput] = useState('');
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current || !token || mapRef.current) return;

    mapboxgl.accessToken = token;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: dark ? 'mapbox://styles/mapbox/dark-v11' : 'mapbox://styles/mapbox/light-v11',
      center: [center[1], center[0]],
      zoom,
      minZoom: 8.5,
      maxZoom: 20,
      pitch: 20,
      bearing: 0,
      interactive,
      antialias: true,
    });

    if (interactive) {
      map.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), 'bottom-left');
    }

    map.on('style.load', () => {
      add3DBuildingsLayer(map, darkRef.current);
    });

    map.on('error', (e) => {
      const msg = e.error?.message || '';
      if (msg.toLowerCase().includes('access token') || msg.includes('401') || msg.includes('403')) {
        setMapError('Mapbox token rejected or restricted for this domain.');
      }
    });

    map.on('click', (e) => {
      onMapClickRef.current?.(e.lngLat.lat, e.lngLat.lng);
    });

    mapRef.current = map;

    const timer = window.setTimeout(() => map.resize(), 120);
    const observer = new ResizeObserver(() => map.resize());
    observer.observe(containerRef.current);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      markerInstancesRef.current.forEach((mk) => mk.remove());
      markerInstancesRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Switch between Mapbox Dark and Light styles when theme changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const targetStyle = dark
      ? 'mapbox://styles/mapbox/dark-v11'
      : 'mapbox://styles/mapbox/light-v11';
    map.setStyle(targetStyle);
  }, [dark]);

  // Fly to center when updated
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: [center[1], center[0]],
      essential: true,
      duration: 650,
    });
  }, [center[0], center[1]]);

  // Sync markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markerInstancesRef.current.forEach((mk) => mk.remove());
    markerInstancesRef.current = [];

    markers.forEach((m) => {
      const { el, anchor } = buildMarkerElement(m);
      if (m.onClick) {
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          m.onClick?.();
        });
      } else if (m.subtitle) {
        el.title = `${m.title} — ${m.subtitle}`;
      }

      const mk = new mapboxgl.Marker({ element: el, anchor })
        .setLngLat([m.lng, m.lat])
        .addTo(map);
      markerInstancesRef.current.push(mk);
    });
  }, [markers]);

  if (!token || mapError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[var(--bg)] p-6 text-center ${className}`}
      >
        <div className="max-w-sm space-y-3 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-5 shadow-lg">
          <div className="text-sm font-bold">Mapbox Token Required</div>
          <p className="text-xs text-[var(--text-secondary)]">
            {mapError ||
              'Set VITE_MAPBOX_TOKEN in your environment or paste a public Mapbox pk. token below.'}
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="pk.eyJ1..."
              className="flex-1 rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3 py-1.5 text-xs outline-none"
            />
            <button
              type="button"
              onClick={() => {
                const cleaned = tokenInput.trim();
                if (cleaned.startsWith('pk.')) {
                  localStorage.setItem(LOCAL_MAPBOX_TOKEN_KEY, cleaned);
                  setMapError(null);
                  setToken(cleaned);
                }
              }}
              className="rounded-xl bg-indigo-500 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              Load Map
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <div ref={containerRef} className={`relative isolate z-0 ${className}`} />;
};
