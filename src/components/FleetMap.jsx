import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Polyline, Circle, Marker, Tooltip, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { LEVEL, HAZARD } from '../lib/format.js';
import { HazardIcon } from './icons.jsx';

function Fit({ bounds }) {
  const map = useMap();
  const key = bounds ? JSON.stringify(bounds) : null;
  useEffect(() => { if (bounds) map.fitBounds(bounds, { padding: [40, 40] }); }, [key]); // fit once per route-set, not on every poll
  return null;
}

const truckIcon = (v, selected) => {
  const c = (LEVEL[v.risk.level] ?? LEVEL.LOW).color;
  return L.divIcon({
    className: '', iconSize: [36, 36], iconAnchor: [18, 18],
    html: `<div class="truck-pin ${selected ? 'selected' : ''}"><span class="ring" style="background:${c}"></span><span class="dot" style="background:${c}">${v.vehicleId.slice(-3)}</span></div>`,
  });
};

// Default: OpenStreetMap tiles. For production traffic set VITE_MAP_TILE_URL to a keyed provider (MapTiler, Stadia, ...).
const TILE_URL = import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTR = import.meta.env.VITE_MAP_ATTRIBUTION || '&copy; OpenStreetMap contributors';

export default function FleetMap({ vehicles, hazards, selectedId, onSelect }) {
  const routes = useMemo(() => {
    const m = new Map();
    for (const v of vehicles) if (v.route?.waypoints) m.set(v.route.id, v.route);
    return [...m.values()];
  }, [vehicles]);
  const pts = routes.flatMap((r) => r.waypoints.map((w) => [w.lat, w.lon]));

  return (
    <MapContainer center={[36.2, -120.2]} zoom={6} className="h-[440px] w-full">
      <TileLayer url={TILE_URL} attribution={TILE_ATTR} maxZoom={19} />
      <Fit bounds={pts.length ? pts : null} />
      {routes.map((r) => (
        <Polyline key={r.id} positions={r.waypoints.map((w) => [w.lat, w.lon])} pathOptions={{ color: '#111827', weight: 3, opacity: 0.55, dashArray: '2 9', lineCap: 'round' }} />
      ))}
      {routes[0]?.waypoints.map((w) => (
        <CircleMarker key={w.name} center={[w.lat, w.lon]} radius={4} pathOptions={{ color: '#111827', fillColor: '#ffc933', fillOpacity: 1, weight: 2 }}>
          <Tooltip direction="top" offset={[0, -4]}>{w.name}</Tooltip>
        </CircleMarker>
      ))}
      {hazards.map((h) => {
        const c = HAZARD[h.type]?.color ?? '#7c3aed';
        return (
          <Circle key={h.eventId} center={[h.lat, h.lon]} radius={h.radiusKm * 1000} pathOptions={{ color: c, weight: 2, fillColor: c, fillOpacity: 0.25, className: 'hazard-pulse' }}>
            <Tooltip sticky><b className="inline-flex items-center gap-1"><HazardIcon type={h.type} size={14} />{h.label}</b> · severity {h.severity}/4<br />{h.locationName}{h.simulated ? ' · simulated' : ''}</Tooltip>
          </Circle>
        );
      })}
      {vehicles.map((v) => (
        <Marker key={v.vehicleId} position={[v.position.lat, v.position.lon]} icon={truckIcon(v, v.vehicleId === selectedId)} eventHandlers={{ click: () => onSelect(v.vehicleId) }} zIndexOffset={v.vehicleId === selectedId ? 1000 : 0}>
          <Tooltip direction="top" offset={[0, -16]}>{v.vehicleId} · {v.cargo?.description} · risk {v.risk.score}</Tooltip>
        </Marker>
      ))}
    </MapContainer>
  );
}
