export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface TerrainWaypointSpec {
  stageIndex: number;
  x: number;
  z: number;
  cameraPos: Vec3Tuple;
  lookTarget: Vec3Tuple;
}

/**
 * Deterministic Kenyan Rift Valley / savanna relief elevation heightfield.
 * Smooth ridges rise along the flanks while a central valley guides the data corridor.
 */
export function terrainHeightAt(x: number, z: number): number {
  const ridgeEast = Math.exp(-Math.pow((x - 4.4) / 2.2, 2)) * 1.18;
  const ridgeWest = Math.exp(-Math.pow((x + 4.8) / 2.4, 2)) * 0.92;
  const escarpmentBack = Math.exp(-Math.pow((z + 4.4) / 2.6, 2)) * 1.35;
  const rollingPlains =
    Math.sin(x * 0.55 + 0.4) * Math.cos(z * 0.48 - 0.2) * 0.24 +
    Math.sin((x + z) * 0.35) * 0.14;
  const valleyTrough = Math.exp(-Math.pow(z * 0.65, 2)) * -0.18;

  return ridgeEast + ridgeWest + escarpmentBack + rollingPlains + valleyTrough;
}

export const TERRAIN_WAYPOINTS: TerrainWaypointSpec[] = [
  {
    stageIndex: 0,
    x: -3.45,
    z: 0.75,
    cameraPos: { x: -4.45, y: 3.35, z: 6.4 },
    lookTarget: { x: -2.2, y: 0.65, z: 0.35 },
  },
  {
    stageIndex: 1,
    x: -1.15,
    z: -0.35,
    cameraPos: { x: -1.35, y: 3.7, z: 6.2 },
    lookTarget: { x: -0.75, y: 0.72, z: -0.15 },
  },
  {
    stageIndex: 2,
    x: 1.2,
    z: 0.25,
    cameraPos: { x: 1.55, y: 3.75, z: 6.1 },
    lookTarget: { x: 0.9, y: 0.75, z: 0.1 },
  },
  {
    stageIndex: 3,
    x: 3.45,
    z: -0.55,
    cameraPos: { x: 4.25, y: 3.6, z: 6.0 },
    lookTarget: { x: 2.15, y: 0.85, z: -0.3 },
  },
];

export function getTerrainWaypointPreset(stageIndex: number): TerrainWaypointSpec {
  const clamped = Math.max(0, Math.min(TERRAIN_WAYPOINTS.length - 1, Math.floor(stageIndex)));
  return TERRAIN_WAYPOINTS[clamped];
}
