export const LEVEL = {
  LOW:      { label: 'Low',      color: '#16a34a', text: 'text-green-700',  bg: 'bg-green-50',  chip: 'bg-green-600',  ring: 'ring-green-200' },
  MODERATE: { label: 'Moderate', color: '#d97706', text: 'text-amber-700',  bg: 'bg-amber-50',  chip: 'bg-amber-500',  ring: 'ring-amber-200' },
  HIGH:     { label: 'High',     color: '#ea580c', text: 'text-orange-700', bg: 'bg-orange-50', chip: 'bg-orange-500', ring: 'ring-orange-200' },
  CRITICAL: { label: 'Critical', color: '#dc2626', text: 'text-red-700',    bg: 'bg-red-50',    chip: 'bg-red-600',    ring: 'ring-red-200' },
};

export const HAZARD = {
  THUNDERSTORM: { color: '#7c3aed' },
  HIGH_WIND: { color: '#0284c7' },
  HEAVY_RAIN: { color: '#2563eb' },
  HEAT: { color: '#ea580c' },
  FOG: { color: '#64748b' },
  FREEZING: { color: '#0891b2' },
  SNOW: { color: '#0ea5e9' },
};

export const usd = (n) => (n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `$${Math.round(n / 1e3)}K` : `$${Math.round(n)}`);

export function ago(iso, now = Date.now()) {
  if (!iso) return '—';
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 5) return 'just now';
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

export const time = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
export const clock = (t) => new Date(t).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' });
export const maskPhone = (p) => (p ? `${p.slice(0, 2)}•••••••${p.slice(-3)}` : '');
