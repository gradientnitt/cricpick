import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateDewPoint, assessDewRisk } from './weather';

test('calculateDewPoint computes Magnus formula accurately', () => {
  // At 25°C and 80% humidity, dew point is ~21.3°C
  const dp = calculateDewPoint(25, 80);
  assert.ok(dp > 21.0 && dp < 21.6, `Expected ~21.3, got ${dp}`);
});

test('assessDewRisk identifies High dew when spread < 3 and humidity > 70%', () => {
  // At 24°C and 90% RH, dewPoint is ~22.3°C (spread 1.7 < 3, RH 90 > 70)
  const risk = assessDewRisk(24, 90);
  assert.equal(risk.level, 'High');
  assert.equal(risk.isDewLikely, true);
  assert.ok(risk.spread < 3);
  assert.ok(risk.explanation.toLowerCase().includes('spinners'));
});

test('assessDewRisk identifies Low dew in dry conditions', () => {
  const risk = assessDewRisk(28, 35);
  assert.equal(risk.level, 'Low');
  assert.equal(risk.isDewLikely, false);
});
