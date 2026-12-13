import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTerrainWaypointPreset,
  TERRAIN_WAYPOINTS,
  terrainHeightAt,
} from './terrainMath';

test('terrainHeightAt returns finite, smooth elevations with elevated escarpment ridges', () => {
  const center = terrainHeightAt(0, 0);
  const backRidge = terrainHeightAt(0, -4.4);
  const eastRidge = terrainHeightAt(4.4, 0);

  assert.ok(Number.isFinite(center));
  assert.ok(backRidge > center, 'Rift escarpment ridge should rise above central plain');
  assert.ok(eastRidge > center, 'Eastern ridge should rise above central plain');
});

test('getTerrainWaypointPreset clamps stage index safely and covers all 4 pipeline stages', () => {
  assert.equal(TERRAIN_WAYPOINTS.length, 4);
  assert.equal(getTerrainWaypointPreset(-3).stageIndex, 0);
  assert.equal(getTerrainWaypointPreset(2).stageIndex, 2);
  assert.equal(getTerrainWaypointPreset(99).stageIndex, 3);
});
