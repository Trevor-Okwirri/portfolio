import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp01,
  computeHeroConvergence,
  computeParallaxOffset,
  resolveActiveChapter,
} from './scrollMath';

test('clamp01 bounds values safely to [0, 1]', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(1.9), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('computeParallaxOffset maps progress symmetrically around zero', () => {
  assert.equal(computeParallaxOffset(0, 80), -40);
  assert.equal(computeParallaxOffset(0.5, 80), 0);
  assert.equal(computeParallaxOffset(1, 80), 40);
});

test('computeHeroConvergence increases smoothly with scroll and caps at 1', () => {
  assert.equal(computeHeroConvergence(0, 900), 0);
  assert.equal(computeHeroConvergence(337.5, 900), 0.5);
  assert.equal(computeHeroConvergence(1200, 900), 1);
});

test('resolveActiveChapter selects the latest chapter whose top passed the anchor', () => {
  const tops = [100, 520, 940, 1380];
  assert.equal(resolveActiveChapter(tops, 80), 0);
  assert.equal(resolveActiveChapter(tops, 380), 0);
  assert.equal(resolveActiveChapter(tops, 540), 1);
  assert.equal(resolveActiveChapter(tops, 1100), 2);
  assert.equal(resolveActiveChapter(tops, 1500), 3);
});
