import { Truck, Thermometer, Gauge, GearSix, Ruler, Timer, Broadcast, CloudRain, Database, Stack, DeviceMobile, Clock, CheckCircle } from '@phosphor-icons/react';
import { RiskBadge } from './ui.jsx';
import { HazardIcon } from './icons.jsx';
import { HAZARD, ago } from '../lib/format.js';
import { useUnits } from '../lib/units.js';

const Row = ({ icon, children, right }) => (
  <li className="flex items-center justify-between gap-2 py-2 text-[15px] text-gray-600">
    <span className="flex min-w-0 items-center gap-3"><span className="grid w-5 place-items-center text-gray-400">{icon}</span><span className="truncate">{children}</span></span>
    {right}
  </li>
);
const V = ({ children }) => <b className="text-sm text-ink">{children}</b>;

export default function Sidebar({ vehicles, selectedId, onSelect, hazards, pipeline, now }) {
  const u = useUnits();
  const sorted = [...vehicles].sort((a, b) => b.risk.score - a.risk.score);
  const p = pipeline ?? {};
  return (
    <aside className="space-y-6">
      <div className="card bg-gradient-to-b from-white to-brand-soft p-4">
        <h3 className="mb-3 text-lg font-bold text-ink">Vehicles</h3>
        <ul className="space-y-2">
          {sorted.map((v) => {
            const top = v.hazards[0];
            const t = v.cargoTemp;
            const on = v.vehicleId === selectedId;
            return (
              <li key={v.vehicleId}>
                <button onClick={() => onSelect(v.vehicleId)} aria-current={on} className={`w-full cursor-pointer rounded-xl bg-white p-3 text-left shadow-[0_2px_8px_rgba(17,24,39,.06)] transition ${on ? 'ring-2 ring-brand' : 'hover:shadow-md'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-ink">{v.vehicleId}</span>
                    <RiskBadge level={v.risk.level} score={v.risk.score} />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-gray-500">{v.cargo?.description ?? 'No cargo metadata'} · {v.driver?.name ?? 'Unknown driver'}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1"><Truck size={14} />{u.speed(v.speed.avgKmh)}</span>
                    {t && <span className={`inline-flex items-center gap-1 ${t.excursion ? 'font-bold text-red-600' : ''}`}><Thermometer size={14} />{u.temp(t.avgC)}</span>}
                    {top && <span className="inline-flex items-center gap-1" style={{ color: HAZARD[top.type]?.color }}><HazardIcon type={top.type} size={14} />{top.relation === 'INSIDE' ? 'in zone' : `~${Math.round(top.etaMin)} min`}</span>}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-gray-500"><CheckCircle size={14} />Select a vehicle to see its detail</p>
      </div>

      <div className="px-1">
        <h3 className="mb-1 text-lg font-bold text-ink">Weather on corridor</h3>
        {hazards.length === 0 ? <p className="py-2 text-sm text-gray-400">No active hazards</p> : (
          <ul>{hazards.map((h) => (
            <Row key={h.eventId} icon={<HazardIcon type={h.type} size={20} />} right={<span className="shrink-0 whitespace-nowrap text-xs font-bold text-gray-400">sev {h.severity}/4</span>}>
              {h.label} · {h.locationName}{h.simulated && <span className="ml-1.5 rounded bg-gray-100 px-1 text-[10px] font-medium text-gray-500">SIM</span>}
            </Row>
          ))}</ul>
        )}
      </div>

      <div className="px-1">
        <h3 className="mb-1 text-lg font-bold text-ink">Condense pipeline</h3>
        <ul>
          <Row icon={<GearSix size={20} />} right={<V>{p.version ? `v${p.version}` : '—'}</V>}>Transform</Row>
          <Row icon={<Ruler size={20} />} right={<V>{p.ruleSet ? `v${p.ruleSet}` : '—'}</V>}>Rule set</Row>
          <Row icon={<Timer size={20} />} right={<V>{p.windowSec ? `${p.windowSec}s` : '—'}</V>}>Window</Row>
          <Row icon={<Broadcast size={20} />} right={<V>{p.processed?.telemetry?.toLocaleString() ?? '—'}</V>}>Telemetry in</Row>
          <Row icon={<CloudRain size={20} />} right={<V>{p.processed?.weather?.toLocaleString() ?? '—'}</V>}>Weather events in</Row>
          <Row icon={<Database size={20} />} right={<V>{p.processed?.meta?.toLocaleString() ?? '—'}</V>}>Metadata updates</Row>
          <Row icon={<Stack size={20} />} right={<V>{p.processed?.windows?.toLocaleString() ?? '—'}</V>}>Windows aggregated</Row>
          <Row icon={<DeviceMobile size={20} />} right={<V>{p.processed?.driverAlerts ?? '—'}</V>}>Driver alerts</Row>
          <Row icon={<Clock size={20} />} right={<V>{ago(p.lastIngestAt, now)}</V>}>Last delivery</Row>
        </ul>
        <p className="mt-2 text-xs leading-snug text-gray-400">Rules are versioned config. Change, redeploy the transform, and the new version shows here.</p>
      </div>
    </aside>
  );
}
