import { createContext, useContext } from 'react';

// The pipeline sends SI values plus `pipeline.units` ("imperial" | "metric"); format for display here.
export function makeUnits(system = 'imperial') {
  const imperial = system !== 'metric';
  const f = (c) => c * 1.8 + 32;
  return {
    system,
    speed: (kmh) => (imperial ? `${Math.round(kmh * 0.621371)} mph` : `${Math.round(kmh)} km/h`),
    distance: (km, d = 0) => (imperial ? `${(km * 0.621371).toFixed(d)} mi` : `${km.toFixed(d)} km`),
    tempValue: (c) => (imperial ? f(c) : c),
    temp: (c, d = 1) => (imperial ? `${f(c).toFixed(d)}°F` : `${c.toFixed(d)}°C`),
    tempShort: (c) => (imperial ? `${f(c).toFixed(1)}°` : `${c.toFixed(1)}°`),
    range: (lo, hi) => (imperial ? `${Math.round(f(lo))}–${Math.round(f(hi))}°F` : `${lo}–${hi}°C`),
  };
}

export const UnitsContext = createContext(makeUnits('imperial'));
export const useUnits = () => useContext(UnitsContext);
