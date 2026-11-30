import test from 'node:test';
import assert from 'node:assert/strict';
import { SimulationEngine } from '../../engine/SimulationEngine';
import { offlineDanger } from '../../engine/OfflineProgress';

test('çevrimdışıyken nakit eksiye düşmüşse faaliyetler durur, oyun duraklar', () => {
  const engine = new SimulationEngine(777);
  engine.setFastStartTempo(false);
  (engine.getState() as { cash: number }).cash = -100;
  assert.ok(offlineDanger(engine.getState()));
  const day = engine.getState().day;
  const sum = engine.processOfflineProgress('2026-01-02T00:00:00.000Z', '2026-01-02T03:00:00.000Z');
  assert.ok(sum.pause);
  assert.equal(sum.pause?.kind, 'CASH');
  assert.equal(engine.getState().day, day);
  assert.equal(sum.gameDaysAdvanced, 0);
  assert.equal(engine.getState().isPaused, true);
  assert.equal(engine.getState().lastOfflineSummaryDismissed, false);
});

test('risk yoksa iflas durdurması çıkmaz', () => {
  const engine = new SimulationEngine(778);
  engine.setFastStartTempo(false);
  assert.equal(offlineDanger(engine.getState()), null);
  const sum = engine.processOfflineProgress('2026-01-02T00:00:00.000Z', '2026-01-02T01:00:00.000Z');
  assert.equal(sum.pause, undefined);
  assert.equal(sum.gameDaysAdvanced, 4);
});
