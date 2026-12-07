import { CheckCircle, Scales } from '@phosphor-icons/react';
import { Card, Gauge, Bar, LineChart, RiskBadge, Section } from './ui.jsx';
import { HazardIcon } from './icons.jsx';
import { LEVEL, usd, clock } from '../lib/format.js';
import { useUnits } from '../lib/units.js';

export default function VehicleDetail({ v }) {
  const u = useUnits();
  if (!v) return null;
  const L = LEVEL[v.risk.level];
  const t = v.cargoTemp;
  const band = t && t.rangeMinC != null ? [u.tempValue(t.rangeMinC), u.tempValue(t.rangeMaxC)] : null;
  const rp = v.routeProgress;
  const tiles = v.history.filter((h) => h.temp != null).slice(-14).map((h) => ({ ...h, disp: u.tempValue(h.temp) }));
  return (
    <Section id="vehicle-detail" title={`${v.vehicleId} · ${v.cargo?.description ?? 'cargo'}`} right={<RiskBadge level={v.risk.level} score={v.risk.score} />}>
      <div key={v.vehicleId} className="detail-in space-y-4">
        <div className={`rounded-2xl p-4 ring-1 ${L.bg} ${L.ring}`}>
          <p className={`text-base font-bold ${L.text}`}>{v.recommendation.headline}</p>
          {v.recommendation.actions.length > 0 && (
            <ul className="mt-2 space-y-1 text-[15px] text-gray-800">
              {v.recommendation.actions.map((a, i) => <li key={i} className="flex items-start gap-2"><CheckCircle size={18} weight="fill" className="mt-0.5 shrink-0 text-green-600" />{a}</li>)}
            </ul>
          )}
        </div>

        {v.business && (
          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-ink"><Scales size={20} />Decision support</h3>
              <p className="text-sm text-gray-500">
                Cargo <b className="text-ink">{usd(v.business.valueUsd)}</b> · modelled exposure <b className="text-ink">{usd(v.business.totalExposureUsd)}</b>
                {v.business.excursionExposureUsd > 0 && <span> (incl. <b className="text-red-600">{usd(v.business.excursionExposureUsd)}</b> temperature excursion)</span>}
              </p>
            </div>
            {v.business.options.length < 2 ? (
              <p className="tile px-4 py-3 text-sm text-gray-600">No weather action needed. Proceeding as planned carries no modelled weather exposure.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead><tr className="text-xs uppercase tracking-wider text-gray-400"><th className="pb-2 font-medium">Option</th><th className="pb-2 text-right font-medium">Delay</th><th className="pb-2 text-right font-medium">Delay cost</th><th className="pb-2 text-right font-medium">Cargo protected</th><th className="pb-2 text-right font-medium">Net benefit</th></tr></thead>
                  <tbody>
                    {v.business.options.map((o) => {
                      const rec = o.id === v.business.recommended;
                      return (
                        <tr key={o.id} className={rec ? 'bg-brand-soft' : ''}>
                          <td className="rounded-l-xl py-2.5 pl-3 font-medium text-ink">{o.label}{o.haltName && <span className="text-gray-400"> · {o.haltName}</span>}{rec && <span className="ml-2 rounded-md bg-brand px-1.5 py-0.5 text-[11px] font-bold text-ink">Recommended</span>}</td>
                          <td className="py-2.5 text-right text-gray-600">{o.delayMin} min</td>
                          <td className="py-2.5 text-right text-gray-600">{usd(o.delayCostUsd)}</td>
                          <td className="py-2.5 text-right text-gray-600">{usd(o.protectedUsd)}</td>
                          <td className={`rounded-r-xl py-2.5 pr-3 text-right font-bold ${o.netBenefitUsd > 0 ? 'text-green-600' : o.netBenefitUsd < 0 ? 'text-red-600' : 'text-gray-500'}`}>{o.netBenefitUsd > 0 ? '+' : ''}{usd(o.netBenefitUsd)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        <Card>
          <div className="grid gap-6 md:grid-cols-[200px_1fr]">
            <div className="flex flex-col items-center gap-4">
              <Gauge score={v.risk.score} level={v.risk.level} />
              <div className="w-full space-y-3">
                <Bar label="Weather exposure" value={v.risk.components.weather} color="#7c3aed" />
                <Bar label="Cargo temperature" value={v.risk.components.temperature} color="#2563eb" />
                <Bar label="Speed vs conditions" value={v.risk.components.speed} color="#ffc933" />
              </div>
            </div>
            <div className="space-y-5">
              <div>
                <div className="mb-1 flex items-baseline justify-between">
                  <p className="text-sm font-bold text-ink">Cargo temperature</p>
                  {t && <p className={`text-lg font-black ${t.excursion ? 'text-red-600' : 'text-ink'}`}>{u.temp(t.avgC)} <span className="text-xs font-normal text-gray-400">safe {u.range(t.rangeMinC, t.rangeMaxC)}</span></p>}
                </div>
                <LineChart points={v.history.map((h) => ({ v: h.temp == null ? null : u.tempValue(h.temp) }))} band={band} />
                {t?.excursion && <p className="mt-1 text-xs font-medium text-red-600">Excursion for {t.excursionMinutes.toFixed(1)} min · cargo quality check required</p>}
              </div>

              {rp && (
                <div>
                  <div className="mb-1.5 flex justify-between text-xs text-gray-500"><span>{v.route.name}</span><span>{u.distance(rp.alongKm)} / {u.distance(rp.totalKm)} · next: <b className="text-ink">{rp.nextWaypoint ?? 'destination'}</b></span></div>
                  <div className="relative h-2.5 rounded-full bg-gray-100">
                    <div className="h-2.5 rounded-full bg-brand" style={{ width: `${rp.pct}%` }} />
                    {v.hazards.filter((h) => h.relation === 'AHEAD').map((h) => (
                      <span key={h.eventId} className="absolute -top-2" style={{ left: `${Math.min(96, rp.pct + (h.distanceKm / rp.totalKm) * 100)}%` }} title={h.label}><HazardIcon type={h.type} size={18} weight="fill" /></span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 text-center">
                {[['Speed', u.speed(v.speed.avgKmh)], ['Value at risk', usd(v.kpis.valueAtRiskUsd)], ['Next hazard', v.kpis.etaToHazardMin == null ? '—' : v.kpis.etaToHazardMin === 0 ? 'in zone' : `${Math.round(v.kpis.etaToHazardMin)} min`]].map(([k, val]) => (
                  <div key={k} className="tile px-2 py-2.5"><p className="text-[11px] uppercase tracking-wider text-gray-400">{k}</p><p className="text-base font-bold text-ink">{val}</p></div>
                ))}
              </div>

              {v.hazards.length > 0 && (
                <ul className="space-y-1.5">
                  {v.hazards.map((h) => (
                    <li key={h.eventId} className="flex flex-wrap items-center justify-between gap-1 rounded-xl border border-gray-100 px-3 py-2 text-sm">
                      <span className="inline-flex items-center gap-1.5"><HazardIcon type={h.type} size={18} /><b>{h.label}</b> <span className="text-gray-400">· {h.locationName}</span>{h.simulated && <span className="ml-2 rounded bg-gray-100 px-1.5 text-[10px] font-medium text-gray-500">SIMULATED</span>}</span>
                      <span className="text-xs text-gray-500">sev {h.severity}/4 · {h.relation === 'INSIDE' ? 'inside zone' : `${u.distance(h.distanceKm)} ahead · ${Math.round(h.etaMin)} min`}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Card>

        {tiles.length > 1 && (
          <div>
            <h3 className="mb-2 text-base font-bold text-ink">Cargo temperature by window</h3>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {tiles.map((h, i) => {
                const out = band && (h.disp > band[1] || h.disp < band[0]);
                return (
                  <div key={i} className={`min-w-[64px] rounded-xl px-2 py-2 text-center ${out ? 'bg-red-50' : 'bg-white'} shadow-[0_2px_8px_rgba(17,24,39,.06)]`}>
                    <p className={`text-base font-bold ${out ? 'text-red-600' : 'text-ink'}`}>{h.disp.toFixed(1)}°</p>
                    <p className="text-[11px] text-gray-400">{clock(h.t)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}
