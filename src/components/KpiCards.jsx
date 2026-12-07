import { Truck, CurrencyDollar, CloudLightning, Thermometer, Gauge } from '@phosphor-icons/react';
import { usd } from '../lib/format.js';

// "Season card" style: label on the left, white value tile on the right.
function Kpi({ label, sub, value, unit, tone = 'text-ink', icon }) {
  return (
    <div className="tile flex items-stretch justify-between gap-3 p-3 pl-4">
      <div className="flex flex-col justify-center">
        <p className="text-lg font-bold leading-tight text-ink">{label}</p>
        <p className="mt-1 text-xs leading-snug text-gray-500">{sub}</p>
      </div>
      <div className="flex min-w-[96px] flex-col items-center justify-center rounded-xl bg-white px-3 py-2 shadow-[0_2px_10px_rgba(17,24,39,.07)]">
        <span className="text-gray-400">{icon}</span>
        <span className={`mt-1 text-2xl font-black leading-none ${tone}`}>{value}</span>
        {unit && <span className="mt-1 text-[11px] text-gray-400">{unit}</span>}
      </div>
    </div>
  );
}

export default function KpiCards({ fleet }) {
  const f = fleet ?? {};
  const risky = f.vehiclesAtRisk ?? 0;
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <Kpi icon={<Truck size={20} />} label="Vehicles at risk" sub="Risk level High or Critical" value={`${risky}/${f.vehiclesTotal ?? 0}`} tone={risky ? 'text-orange-600' : 'text-green-600'} />
      <Kpi icon={<CurrencyDollar size={20} />} label="Cargo value at risk" sub={`of ${usd(f.cargoValueUsd ?? 0)} in transit`} value={usd(f.valueAtRiskUsd ?? 0)} tone={f.valueAtRiskUsd ? 'text-red-600' : 'text-ink'} />
      <Kpi icon={<CloudLightning size={20} />} label="Active weather alerts" sub="Along the monitored corridor" value={f.activeHazards?.length ?? 0} />
      <Kpi icon={<Thermometer size={20} />} label="Temperature excursions" sub="Cargo outside safe range" value={f.tempExcursions ?? 0} tone={f.tempExcursions ? 'text-red-600' : 'text-ink'} />
      <Kpi icon={<Gauge size={20} />} label="Fleet risk score" sub="Average across vehicles" value={f.avgRiskScore ?? 0} unit="of 100" />
    </div>
  );
}
