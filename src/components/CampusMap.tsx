import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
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

function buildMarkerHtml(m: MapMarkerItem): string {
  const safeTitle = m.title.replace(/[<>&"]/g, '');
  if (m.kind === 'friend') {
    return `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);cursor:pointer;">
        <div style="position:relative;width:36px;height:36px;border-radius:999px;background:${m.color};color:#fff;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;border:2.5px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.35);">
          ${m.badgeText || 'FR'}
          <span style="position:absolute;bottom:-1px;right:-1px;width:10px;height:10px;border-radius:999px;background:#10B981;border:2px solid #fff;"></span>
        </div>
        <div style="margin-top:2px;padding:1px 6px;border-radius:6px;background:rgba(15,23,42,0.85);color:#fff;font-size:10px;font-weight:600;white-space:nowrap;">${safeTitle}</div>
      </div>
    `;
  }
  if (m.kind === 'story') {
    return `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);cursor:pointer;">
        <div style="width:36px;height:36px;border-radius:999px;padding:2.5px;background:linear-gradient(135deg,#F59E0B,#EC4899,#6366F1);box-shadow:0 4px 12px rgba(0,0,0,0.35);">
          <div style="width:100%;height:100%;border-radius:999px;background:#161B26;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;">
            ${m.badgeText || 'ST'}
          </div>
        </div>
      </div>
    `;
  }
  if (m.kind === 'place') {
    return `
      <div style="display:flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;background:rgba(15,23,42,0.88);color:#fff;border:1.5px solid ${m.color};font-size:11px;font-weight:600;white-space:nowrap;transform:translate(-50%,-50%);box-shadow:0 3px 10px rgba(0,0,0,0.28);cursor:pointer;">
        <span style="width:7px;height:7px;border-radius:999px;background:${m.color};display:inline-block;"></span>
        ${safeTitle}
      </div>
    `;
  }
  if (m.kind === 'pin') {
    return `
      <div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;">
        <div style="width:28px;height:28px;border-radius:999px 999px 999px 0;transform:rotate(-45deg);background:${m.color};border:3px solid #fff;box-shadow:0 6px 14px rgba(0,0,0,0.4);"></div>
      </div>
    `;
  }
  // Event marker
  return `
    <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);cursor:pointer;">
      <div style="display:flex;align-items:center;gap:5px;padding:4px 9px;border-radius:999px;background:${m.color};color:#fff;font-size:11px;font-weight:700;border:2px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,0.35);white-space:nowrap;max-width:170px;overflow:hidden;text-overflow:ellipsis;">
        <span>${m.badgeText || 'EV'}</span>
        <span style="overflow:hidden;text-overflow:ellipsis;">${safeTitle}</span>
      </div>
      <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid ${m.color};margin-top:-1px;"></div>
    </div>
  `;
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
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const onMapClickRef = useRef(onMapClick);
  onMapClickRef.current = onMapClick;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: interactive,
      dragging: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
    });

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markerLayerRef.current = layerGroup;

    map.on('click', (e: L.LeafletMouseEvent) => {
      onMapClickRef.current?.(e.latlng.lat, e.latlng.lng);
    });

    // Ensure proper size after mount inside modals/flex containers
    const timer = window.setTimeout(() => map.invalidateSize(), 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markerLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update tile layer when dark/light theme changes (keyless OpenStreetMap tiles)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!tileLayerRef.current) {
      tileLayerRef.current = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);
    }
  }, [dark]);

  // Update center when prop changes significantly
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView(center, map.getZoom(), { animate: true });
  }, [center[0], center[1]]);

  // Sync markers
  useEffect(() => {
    const group = markerLayerRef.current;
    if (!group) return;
    group.clearLayers();

    markers.forEach((m) => {
      const icon = L.divIcon({
        className: 'campus-marker-icon',
        html: buildMarkerHtml(m),
        iconSize: [0, 0],
      });
      const marker = L.marker([m.lat, m.lng], { icon });
      if (m.onClick) {
        marker.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          m.onClick?.();
        });
      } else if (m.subtitle) {
        marker.bindTooltip(`${m.title} — ${m.subtitle}`, { direction: 'top' });
      }
      marker.addTo(group);
    });
  }, [markers]);

  return <div ref={containerRef} className={`relative isolate z-0 campus-map-tiles ${className}`} />;
};
