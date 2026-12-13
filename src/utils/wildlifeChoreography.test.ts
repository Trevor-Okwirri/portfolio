import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeWildlifeSceneState,
  WILDLIFE_CYCLE_MS,
} from './wildlifeChoreography';

test('gazelle bounds left-to-right during opening act', () => {
  const start = computeWildlifeSceneState(200);
  const mid = computeWildlifeSceneState(1800);
  const late = computeWildlifeSceneState(3600);

  assert.equal(start.phase, 'gazelle-dash');
  assert.equal(start.gazelleVisible, true);
  assert.equal(start.lionVisible, false);
  assert.ok(mid.gazelleX > start.gazelleX);
  assert.ok(late.gazelleX > mid.gazelleX);
});

test('lion prowls in, stops to face viewer, exits, and finishes without looping', () => {
  const prowlStart = computeWildlifeSceneState(4200);
  const prowlEnd = computeWildlifeSceneState(6400);
  const lookMid = computeWildlifeSceneState(8300);
  const exitMid = computeWildlifeSceneState(11600);
  const settled = computeWildlifeSceneState(WILDLIFE_CYCLE_MS + 200);
  const longAfter = computeWildlifeSceneState(WILDLIFE_CYCLE_MS * 3);

  assert.equal(prowlStart.phase, 'lion-prowl');
  assert.ok(prowlEnd.lionX > prowlStart.lionX);

  assert.equal(lookMid.phase, 'lion-look');
  assert.equal(lookMid.lionVisible, true);
  assert.equal(lookMid.gazelleVisible, false);
  assert.ok(lookMid.lionHeadTurn > 0.9, 'Lion should face viewer during look phase');

  assert.equal(exitMid.phase, 'lion-exit');
  assert.ok(exitMid.lionX > lookMid.lionX);

  assert.equal(settled.phase, 'horizon-rest');
  assert.equal(settled.gazelleVisible, false);
  assert.equal(settled.lionVisible, false);

  assert.equal(longAfter.phase, 'horizon-rest');
  assert.equal(longAfter.gazelleVisible, false);
  assert.equal(longAfter.lionVisible, false);
});
