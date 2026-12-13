import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyOrbitAndZoomOffset,
  computeResponsiveCameraFrame,
  computeShowcaseAutoOrbit,
  experienceToLinkedProjectId,
  getTimelineMapCameraPreset,
  interpolateTimelineMapCamera,
  mapElevationAt,
  resolveStationBrandLogoId,
  resolveStationFromScrollProgress,
  resolveToolLogoId,
  riverCenterXAtZ,
  TIMELINE_MAP_OVERVIEW_CAMERA,
  TIMELINE_MAP_STATIONS,
  workflowStepIndex,
} from './experienceWorkflowMath';

test('TIMELINE_MAP_STATIONS contains all 5 chronological experience stops followed by 4 project blueprints', () => {
  assert.equal(TIMELINE_MAP_STATIONS.length, 9);
  assert.equal(TIMELINE_MAP_STATIONS[0].id, 'wipeduck');
  assert.equal(TIMELINE_MAP_STATIONS[1].id, 'upwork');
  assert.equal(TIMELINE_MAP_STATIONS[2].id, 'camdell');
  assert.equal(TIMELINE_MAP_STATIONS[3].id, 'zomit');
  assert.equal(TIMELINE_MAP_STATIONS[4].id, 'gdg-jkuat');
  assert.equal(TIMELINE_MAP_STATIONS[5].id, 'blueprint-data-pipeline');
  assert.equal(TIMELINE_MAP_STATIONS[8].id, 'blueprint-cloud-platform');
});

test('getTimelineMapCameraPreset returns overview camera when overviewMode is true', () => {
  const preset = getTimelineMapCameraPreset(2, true);
  assert.deepEqual(preset, TIMELINE_MAP_OVERVIEW_CAMERA);
});

test('getTimelineMapCameraPreset clamps out-of-range indices cleanly', () => {
  const low = getTimelineMapCameraPreset(-4, false);
  const high = getTimelineMapCameraPreset(99, false);
  assert.deepEqual(low.cameraPos, TIMELINE_MAP_STATIONS[0].cameraPos);
  assert.deepEqual(high.cameraPos, TIMELINE_MAP_STATIONS[8].cameraPos);
});

test('interpolateTimelineMapCamera spans seamlessly from Wipeduck to Cloud Platform along scroll', () => {
  const start = interpolateTimelineMapCamera(0);
  const mid = interpolateTimelineMapCamera(0.5);
  const end = interpolateTimelineMapCamera(1);

  assert.equal(start.activeIndex, 0);
  assert.equal(start.dwellFactor, 1);
  assert.deepEqual(start.cameraPos, TIMELINE_MAP_STATIONS[0].cameraPos);
  assert.equal(mid.activeIndex, 4);
  assert.equal(end.activeIndex, 8);
  assert.equal(end.dwellFactor, 1);
  assert.deepEqual(end.cameraPos, TIMELINE_MAP_STATIONS[8].cameraPos);
  assert.ok(start.cameraPos.x < mid.cameraPos.x && mid.cameraPos.x < end.cameraPos.x);
});

test('applyOrbitAndZoomOffset orbits around lookTarget, zooms accurately, and clamps vertical pitch', () => {
  const base = { x: 0, y: 2, z: 4 };
  const target = { x: 0, y: 1, z: 0 };

  const identity = applyOrbitAndZoomOffset(base, target, 0, 0, 1);
  assert.ok(Math.abs(identity.x - base.x) < 1e-6);
  assert.ok(Math.abs(identity.y - base.y) < 1e-6);
  assert.ok(Math.abs(identity.z - base.z) < 1e-6);

  const quarterTurn = applyOrbitAndZoomOffset(base, target, Math.PI / 2, 0, 1);
  assert.ok(quarterTurn.x > 3.5);
  assert.ok(Math.abs(quarterTurn.z) < 0.2);

  const zoomedIn = applyOrbitAndZoomOffset(base, target, 0, 0, 0.5);
  const baseDist = Math.hypot(base.x - target.x, base.y - target.y, base.z - target.z);
  const zoomDist = Math.hypot(
    zoomedIn.x - target.x,
    zoomedIn.y - target.y,
    zoomedIn.z - target.z
  );
  assert.ok(zoomDist < baseDist * 0.6);

  const clampedExtremePitch = applyOrbitAndZoomOffset(base, target, 0, 10, 1);
  assert.ok(clampedExtremePitch.y > target.y);
});

test('computeResponsiveCameraFrame pulls back camera and widens FOV for portrait phones, tablets, and compact laptops', () => {
  const mobile = computeResponsiveCameraFrame(390, 780, false);
  const tablet = computeResponsiveCameraFrame(768, 960, false);
  const smallLaptop = computeResponsiveCameraFrame(1024, 576, false);
  const desktop = computeResponsiveCameraFrame(1440, 836, false);

  assert.equal(desktop.fov, 36);
  assert.equal(desktop.distanceMultiplier, 1);
  assert.ok(smallLaptop.distanceMultiplier > desktop.distanceMultiplier);
  assert.ok(tablet.distanceMultiplier > smallLaptop.distanceMultiplier);
  assert.ok(mobile.distanceMultiplier > tablet.distanceMultiplier);
  assert.ok(mobile.fov > tablet.fov && tablet.fov > desktop.fov);

  const mobileOverview = computeResponsiveCameraFrame(390, 780, true);
  assert.ok(mobileOverview.distanceMultiplier >= mobile.distanceMultiplier);
});

test('computeShowcaseAutoOrbit sweeps smoothly when dwelling and zeroes out mid-flight', () => {
  const idle = computeShowcaseAutoOrbit(2.4, 0);
  assert.equal(idle.yawRad, 0);
  assert.equal(idle.pitchRad, 0);
  assert.equal(idle.zoomScale, 1);

  const dwelling = computeShowcaseAutoOrbit(2.4, 1);
  assert.ok(Math.abs(dwelling.yawRad) > 0.1);
});

test('resolveStationFromScrollProgress maps boundaries and midpoint accurately', () => {
  assert.equal(resolveStationFromScrollProgress(0).id, 'wipeduck');
  assert.equal(resolveStationFromScrollProgress(0.5).id, 'gdg-jkuat');
  assert.equal(resolveStationFromScrollProgress(0.625).id, 'blueprint-data-pipeline');
  assert.equal(resolveStationFromScrollProgress(1).id, 'blueprint-cloud-platform');
});

test('mapElevationAt carves canyon river channel and rises into eastern highlands', () => {
  const west = mapElevationAt(-10.8, 0.72);
  const river = mapElevationAt(riverCenterXAtZ(0), 0);
  const east = mapElevationAt(7.55, 0.55);
  assert.ok(Number.isFinite(west) && Number.isFinite(east));
  assert.ok(river < -0.2);
  assert.ok(east > west);
});

test('workflowStepIndex wraps cleanly across all 9 stations', () => {
  assert.equal(workflowStepIndex(0, -1, 9), 8);
  assert.equal(workflowStepIndex(8, 1, 9), 0);
  assert.equal(workflowStepIndex(2, 1, 9), 3);
});

test('experienceToLinkedProjectId links Camdell and Zomit to detailed case studies', () => {
  assert.equal(experienceToLinkedProjectId('camdell'), 'camdell-architecture');
  assert.equal(experienceToLinkedProjectId('zomit'), 'zomit-platform');
  assert.equal(experienceToLinkedProjectId('wipeduck'), null);
  assert.equal(experienceToLinkedProjectId('upwork'), null);
  assert.equal(experienceToLinkedProjectId('gdg-jkuat'), null);
});

test('resolveToolLogoId maps every domain technology to a dedicated icon id', () => {
  assert.equal(resolveToolLogoId('PostgreSQL'), 'postgres');
  assert.equal(resolveToolLogoId('PostGIS'), 'postgis');
  assert.equal(resolveToolLogoId('Laravel Sanctum'), 'laravel');
  assert.equal(resolveToolLogoId('MinIO'), 'minio');
  assert.equal(resolveToolLogoId('Terraform'), 'terraform');
  assert.equal(resolveToolLogoId('Kubernetes'), 'kubernetes');
  assert.equal(resolveToolLogoId('Apache Airflow'), 'airflow');
  assert.equal(resolveToolLogoId('Scikit-learn'), 'sklearn');
  assert.equal(resolveToolLogoId('PyTorch'), 'pytorch');
});

test('resolveStationBrandLogoId resolves custom company logos for all 5 experience stops', () => {
  assert.equal(resolveStationBrandLogoId('wipeduck'), 'company-wipeduck');
  assert.equal(resolveStationBrandLogoId('upwork'), 'company-upwork');
  assert.equal(resolveStationBrandLogoId('camdell'), 'company-camdell');
  assert.equal(resolveStationBrandLogoId('zomit'), 'company-zomit');
  assert.equal(resolveStationBrandLogoId('gdg-jkuat'), 'company-gdg');
  assert.equal(resolveStationBrandLogoId('blueprint-data-pipeline'), null);
});
