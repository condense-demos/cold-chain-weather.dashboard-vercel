// Folds pipeline records (vehicle | fleet | driver-alert) into the dashboard state.
export const emptyState = () => ({
  vehicles: {}, alerts: [], fleet: null, fleetHistory: [],
  pipeline: { recordsTotal: 0, lastIngestAt: null }, updatedAt: null,
});

const HISTORY = 60, ALERTS = 30;

export function reduce(prev, records, now = Date.now()) {
  const s = prev ? structuredClone(prev) : emptyState();
  for (const r of records) {
    if (r.recordType === 'vehicle') {
      const old = s.vehicles[r.vehicleId];
      const history = [...(old?.history ?? []), {
        t: Date.parse(r.window?.end ?? r.ts), temp: r.cargoTemp?.avgC ?? null,
        risk: r.risk.score, speed: r.speed.avgKmh,
      }].slice(-HISTORY);
      s.vehicles[r.vehicleId] = { ...r, history };
    } else if (r.recordType === 'fleet') {
      s.fleet = r;
      s.fleetHistory = [...s.fleetHistory, { t: Date.parse(r.ts), avgRisk: r.avgRiskScore, atRisk: r.vehiclesAtRisk }].slice(-HISTORY);
      s.pipeline = { ...s.pipeline, ...r.pipeline };
    } else if (r.recordType === 'driver-alert') {
      if (!s.alerts.some((a) => a.alertId === r.alertId)) s.alerts = [r, ...s.alerts].slice(0, ALERTS);
    }
  }
  s.pipeline.recordsTotal = (s.pipeline.recordsTotal ?? 0) + records.length;
  s.pipeline.lastIngestAt = new Date(now).toISOString();
  s.updatedAt = new Date(now).toISOString();
  return s;
}
