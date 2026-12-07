import test from 'node:test';
import assert from 'node:assert/strict';
import { reduce } from '../server/reduce.js';

const veh = (id, score, temp) => ({ recordType: 'vehicle', vehicleId: id, ts: '2026-12-07T12:00:00Z', window: { end: '2026-12-07T12:00:10Z' }, risk: { score, level: 'LOW' }, speed: { avgKmh: 50 }, cargoTemp: { avgC: temp } });

test('vehicles accumulate history and latest wins', () => {
  let s = reduce(null, [veh('A', 10, 5)]);
  s = reduce(s, [veh('A', 40, 6), veh('B', 5, 4)]);
  assert.equal(s.vehicles.A.history.length, 2);
  assert.equal(s.vehicles.A.risk.score, 40);
  assert.equal(Object.keys(s.vehicles).length, 2);
  assert.equal(s.pipeline.recordsTotal, 3);
});

test('history is capped at 60 points', () => {
  let s = null;
  for (let i = 0; i < 70; i++) s = reduce(s, [veh('A', i, 5)]);
  assert.equal(s.vehicles.A.history.length, 60);
});

test('driver alerts are de-duplicated and newest first', () => {
  const a = (id) => ({ recordType: 'driver-alert', alertId: id });
  let s = reduce(null, [a('1'), a('2')]);
  s = reduce(s, [a('2'), a('3')]);
  assert.equal(s.alerts.length, 3);
  assert.equal(s.alerts[0].alertId, '3');
});

test('fleet record sets summary and pipeline info', () => {
  const s = reduce(null, [{ recordType: 'fleet', ts: '2026-12-07T12:00:00Z', avgRiskScore: 20, vehiclesAtRisk: 1, pipeline: { version: '1.0.0', ruleSet: '1.0.0' } }], Date.parse('2026-12-07T12:00:30Z'));
  assert.equal(s.fleet.avgRiskScore, 20);
  assert.equal(s.pipeline.ruleSet, '1.0.0');
  assert.equal(s.fleetHistory.length, 1);
});

test('stale vehicles and old alerts are dropped after the retention window', () => {
  const t0 = Date.parse('2026-12-07T12:00:00Z');
  const alert = (id, ts) => ({ recordType: 'driver-alert', alertId: id, ts });
  let s = reduce(null, [veh('OLD', 10, 5), alert('a1', '2026-12-07T12:00:00Z')], t0);
  s = reduce(s, [veh('NEW', 10, 5), alert('a2', '2026-12-07T13:29:00Z')], t0 + 90 * 60000);
  assert.deepEqual(Object.keys(s.vehicles), ['NEW']);
  assert.deepEqual(s.alerts.map((a) => a.alertId), ['a2']);
});
