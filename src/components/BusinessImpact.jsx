import { ShieldWarning, ShieldCheck, Timer, TrendUp, Info } from '@phosphor-icons/react';
import { usd } from '../lib/format.js';

function Stat({ icon, label, value, sub, tone = 'text-ink', accent }) {
  return (
    <div className="card relative overflow-hidden p-4">
      <span className="absolute inset-y-0 left-0 w-1" style={{ background: accent }} />
      <div className="flex items-center gap-2 text-sm font-medium text-gray-500">{icon}{label}</div>
      <p className={`mt-2 text-3xl font-black leading-none ${tone}`}>{value}</p>
      <p className="mt-1.5 text-xs leading-snug text-gray-500">{sub}</p>
    </div>
  );
}

export default function BusinessImpact({ fleet }) {
  const b = fleet?.business;
  if (!b) return null;
  const a = b.assumptions ?? {};
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat accent="#ea580c" icon={<ShieldWarning size={18} />} label="Cargo exposure now" value={usd(b.exposureUsd)} sub={`of ${usd(fleet.cargoValueUsd)} in transit if no one acts`} tone={b.exposureUsd ? 'text-orange-600' : 'text-ink'} />
        <Stat accent="#16a34a" icon={<ShieldCheck size={18} />} label="Protected by actions" value={usd(b.protectedUsd)} sub={`${b.holds} hold${b.holds === 1 ? '' : 's'} · ${b.slowdowns} slowdown${b.slowdowns === 1 ? '' : 's'} recommended`} tone="text-green-600" />
        <Stat accent="#ffc933" icon={<Timer size={18} />} label="Cost of those actions" value={usd(b.actionCostUsd)} sub={`delay time at ${usd(a.delayCostPerHourUsd ?? 0)}/hour`} />
        <Stat accent="#2563eb" icon={<TrendUp size={18} />} label="Net benefit" value={usd(b.netBenefitUsd)} sub={`vs. proceeding as planned · ${b.driverAlerts} driver alerts sent`} tone={b.netBenefitUsd > 0 ? 'text-blue-600' : 'text-ink'} />
      </div>
      <p className="flex items-start gap-2 text-xs leading-snug text-gray-500">
        <Info size={16} className="mt-px shrink-0" />
        <span>Modelled estimates, not measured outcomes. Loss rates by risk level ({Object.entries(a.lossRateByLevel ?? {}).filter(([, v]) => v).map(([k, v]) => `${k.toLowerCase()} ${Math.round(v * 100)}%`).join(', ')}), {Math.round((a.excursionLossRate ?? 0) * 100)}% write-off on a temperature excursion, and delay cost are assumptions in the versioned rules file. Calibrate them with your claims and detention data.</span>
      </p>
    </div>
  );
}
