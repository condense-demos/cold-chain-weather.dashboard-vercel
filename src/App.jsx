import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import KpiCards from './components/KpiCards.jsx';
import FleetMap from './components/FleetMap.jsx';
import Sidebar from './components/Sidebar.jsx';
import VehicleDetail from './components/VehicleDetail.jsx';
import AlertFeed from './components/AlertFeed.jsx';
import BusinessImpact from './components/BusinessImpact.jsx';
import { Section } from './components/ui.jsx';
import { CloudLightning } from '@phosphor-icons/react';
import { UnitsContext, makeUnits } from './lib/units.js';

const API = (import.meta.env.VITE_API_BASE ?? '') + '/api/state';

export default function App() {
  const [state, setState] = useState(null);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch(API, { cache: 'no-store' });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const s = await r.json();
        if (alive) { setState(s); setError(null); }
      } catch (e) { if (alive) setError(String(e)); }
      if (alive) setNow(Date.now());
    };
    load();
    const id = setInterval(load, 2000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const vehicles = useMemo(() => Object.values(state?.vehicles ?? {}), [state]);
  const hazards = state?.fleet?.activeHazards ?? [];
  const units = useMemo(() => makeUnits(state?.pipeline?.units), [state?.pipeline?.units]);
  // Selecting a vehicle scrolls its detail into view; otherwise users on a tall page don't notice anything happened.
  const select = (id) => {
    setSelected(id);
    requestAnimationFrame(() => document.getElementById('vehicle-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const sel = state?.vehicles?.[selected] ?? [...vehicles].sort((a, b) => b.risk.score - a.risk.score)[0];

  return (
    <UnitsContext.Provider value={units}>
    <div className="min-h-screen">
      <Header state={state} now={now} />
      <div className="mx-auto max-w-[1400px] px-4 py-6 md:px-6">
        {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">Can’t reach the dashboard API ({error}). Retrying…</div>}
        {vehicles.length === 0 ? (
          <div className="card mx-auto mt-10 max-w-xl p-12 text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand text-ink"><CloudLightning size={32} weight="fill" /></div>
            <p className="text-xl font-bold text-ink">Waiting for the Condense pipeline…</p>
            <p className="mt-1 text-sm text-gray-500">Once the output connector delivers its first batch, vehicles and weather appear here.</p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
            <Sidebar vehicles={vehicles} selectedId={sel?.vehicleId} onSelect={select} hazards={hazards} pipeline={state?.pipeline} now={now} />
            <main className="space-y-8">
              <Section title="Fleet today"><KpiCards fleet={state?.fleet} /></Section>
              <Section title="Business impact · modelled"><BusinessImpact fleet={state?.fleet} /></Section>
              <Section title="Live map · weather overlay"><div className="card p-2"><FleetMap vehicles={vehicles} hazards={hazards} selectedId={sel?.vehicleId} onSelect={select} /></div></Section>
              <VehicleDetail v={sel} />
              <AlertFeed alerts={state?.alerts ?? []} />
            </main>
          </div>
        )}
        <footer className="mt-10 text-center text-xs text-gray-400">Weather data: Open-Meteo · Map © OpenStreetMap contributors</footer>
      </div>
    </div>
    </UnitsContext.Provider>
  );
}
