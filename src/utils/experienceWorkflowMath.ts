export type MapStationKind = 'experience' | 'blueprint';

export interface TimelineMapStation {
  id: string;
  index: number;
  code: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  kind: MapStationKind;
  timeframe: string;
  experienceId?: string;
  projectId?: string;
  x: number;
  z: number;
  elevation: number;
  towerCount: number;
  cameraPos: { x: number; y: number; z: number };
  lookTarget: { x: number; y: number; z: number };
}

export const TIMELINE_MAP_STATIONS: TimelineMapStation[] = [
  {
    id: 'wipeduck',
    index: 0,
    code: '01',
    title: 'Wipeduck',
    shortLabel: 'Wipeduck Internship',
    subtitle: 'Mobile App Developer · Sambhav Flutter & Payments',
    kind: 'experience',
    timeframe: 'Mar 2024 – Jul 2024',
    experienceId: 'wipeduck',
    x: -10.8,
    z: 0.72,
    elevation: 0.14,
    towerCount: 2,
    cameraPos: { x: -10.95, y: 1.94, z: 4.02 },
    lookTarget: { x: -10.76, y: 0.68, z: 0.68 },
  },
  {
    id: 'upwork',
    index: 1,
    code: '02',
    title: 'Upwork',
    shortLabel: 'Upwork Freelance',
    subtitle: 'Full-Stack Software Engineer · Flutter, AWS & React',
    kind: 'experience',
    timeframe: 'Sep 2024 – Dec 2025',
    experienceId: 'upwork',
    x: -8.65,
    z: -0.78,
    elevation: 0.22,
    towerCount: 3,
    cameraPos: { x: -8.82, y: 2.02, z: 2.58 },
    lookTarget: { x: -8.62, y: 0.74, z: -0.74 },
  },
  {
    id: 'camdell',
    index: 2,
    code: '03',
    title: 'Camdell',
    shortLabel: 'Camdell Commerce',
    subtitle: 'Multi-Vendor Ecosystem · Laravel, PostGIS & Flutter',
    kind: 'experience',
    timeframe: 'Dec 2024 – Nov 2025',
    experienceId: 'camdell',
    projectId: 'camdell-architecture',
    x: -6.5,
    z: 0.8,
    elevation: 0.3,
    towerCount: 4,
    cameraPos: { x: -6.66, y: 2.08, z: 4.08 },
    lookTarget: { x: -6.48, y: 0.78, z: 0.76 },
  },
  {
    id: 'zomit',
    index: 3,
    code: '04',
    title: 'Zomit',
    shortLabel: 'Zomit Commerce',
    subtitle: 'Associate Web Developer · Laravel & Mobile Apps',
    kind: 'experience',
    timeframe: 'Jun 2026 – Present',
    experienceId: 'zomit',
    projectId: 'zomit-platform',
    x: -4.35,
    z: -0.72,
    elevation: 0.38,
    towerCount: 3,
    cameraPos: { x: -4.46, y: 2.16, z: 2.66 },
    lookTarget: { x: -4.32, y: 0.84, z: -0.68 },
  },
  {
    id: 'gdg-jkuat',
    index: 4,
    code: '05',
    title: 'GDG JKUAT',
    shortLabel: 'GDG On Campus JKUAT',
    subtitle: 'Cloud Lead · Cloud Computing & Infrastructure as Code',
    kind: 'experience',
    timeframe: 'Sep 2026 – Present',
    experienceId: 'gdg-jkuat',
    x: -2.25,
    z: 0.72,
    elevation: 0.45,
    towerCount: 3,
    cameraPos: { x: -2.28, y: 2.16, z: 3.96 },
    lookTarget: { x: -2.22, y: 0.84, z: 0.68 },
  },
  {
    id: 'blueprint-data-pipeline',
    index: 5,
    code: '06',
    title: 'Data Pipeline',
    shortLabel: 'ELT & Airflow',
    subtitle: 'Containerized Python Ingestion, Airflow & dbt',
    kind: 'blueprint',
    timeframe: 'Roadmap 01',
    projectId: 'blueprint-data-pipeline',
    x: 0.45,
    z: -0.75,
    elevation: 0.58,
    towerCount: 3,
    cameraPos: { x: 0.38, y: 2.24, z: 2.68 },
    lookTarget: { x: 0.44, y: 0.94, z: -0.68 },
  },
  {
    id: 'blueprint-analytics-bi',
    index: 6,
    code: '07',
    title: 'Analytics & BI',
    shortLabel: 'Semantic BI',
    subtitle: 'PostgreSQL Semantic Metrics & Power BI',
    kind: 'blueprint',
    timeframe: 'Roadmap 02',
    projectId: 'blueprint-analytics-bi',
    x: 2.85,
    z: 0.65,
    elevation: 0.72,
    towerCount: 3,
    cameraPos: { x: 2.86, y: 2.34, z: 3.98 },
    lookTarget: { x: 2.84, y: 1.02, z: 0.62 },
  },
  {
    id: 'blueprint-ml-prediction',
    index: 7,
    code: '08',
    title: 'ML Prediction',
    shortLabel: 'ML & FastAPI',
    subtitle: 'Scikit-learn Pipelines & FastAPI Serving',
    kind: 'blueprint',
    timeframe: 'Roadmap 03',
    projectId: 'blueprint-ml-prediction',
    x: 5.25,
    z: -0.65,
    elevation: 0.86,
    towerCount: 4,
    cameraPos: { x: 5.24, y: 2.42, z: 2.78 },
    lookTarget: { x: 5.22, y: 1.08, z: -0.6 },
  },
  {
    id: 'blueprint-cloud-platform',
    index: 8,
    code: '09',
    title: 'Cloud Platform',
    shortLabel: 'Terraform & K8s',
    subtitle: 'AWS Infrastructure, Kubernetes & CI/CD',
    kind: 'blueprint',
    timeframe: 'Roadmap 04',
    projectId: 'blueprint-cloud-platform',
    x: 7.55,
    z: 0.55,
    elevation: 0.98,
    towerCount: 4,
    cameraPos: { x: 7.75, y: 2.52, z: 4.05 },
    lookTarget: { x: 7.5, y: 1.16, z: 0.52 },
  },
];

export const TIMELINE_MAP_OVERVIEW_CAMERA = {
  cameraPos: { x: -1.6, y: 8.6, z: 20.4 },
  lookTarget: { x: -1.6, y: 0.95, z: -0.5 },
};

export const CANYON_RIVER_CENTER_X = -1.02;

export function riverCenterXAtZ(z: number): number {
  return CANYON_RIVER_CENTER_X + Math.sin(z * 0.32) * 0.42;
}

export function mapElevationAt(x: number, z: number): number {
  const linearAscent = ((x + 8) / 16) * 0.54;
  const ridge = Math.sin(x * 0.34) * 0.11 + Math.cos(z * 0.58) * 0.08;
  // Carve a dramatic canyon gorge between Software Engineering (03) and Data Engineering (04)
  const riverDist = x - riverCenterXAtZ(z);
  const canyonCarve = -0.82 * Math.exp(-(riverDist * riverDist) / 0.42);
  // Organic undulating foothills north of the highway corridor (no straight crease)
  const ridgeStart = -2.4 + Math.sin(x * 0.28) * 1.15 + Math.cos(x * 0.63) * 0.45;
  let northRidge = 0;
  if (z < ridgeStart) {
    const t = Math.min(1, (ridgeStart - z) / 9.5);
    const smooth = t * t * (3 - 2 * t);
    const undulation = 0.8 + 0.22 * Math.sin(x * 0.42 + z * 0.2) + 0.14 * Math.cos(x * 0.78 - z * 0.35);
    northRidge = smooth * 3.1 * undulation;
  }
  return Number((linearAscent + ridge + canyonCarve + northRidge).toFixed(4));
}

export function getTimelineMapCameraPreset(
  index: number,
  overviewMode = false
): {
  cameraPos: { x: number; y: number; z: number };
  lookTarget: { x: number; y: number; z: number };
} {
  if (overviewMode) {
    return TIMELINE_MAP_OVERVIEW_CAMERA;
  }
  const safeIndex = Math.max(
    0,
    Math.min(TIMELINE_MAP_STATIONS.length - 1, Math.floor(index))
  );
  const station = TIMELINE_MAP_STATIONS[safeIndex];
  return {
    cameraPos: station.cameraPos,
    lookTarget: station.lookTarget,
  };
}

function dwellSmoothstep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const remapped = Math.max(0, Math.min(1, (clamped - 0.14) / 0.72));
  return remapped * remapped * (3 - 2 * remapped);
}

export function interpolateTimelineMapCamera(progress: number): {
  cameraPos: { x: number; y: number; z: number };
  lookTarget: { x: number; y: number; z: number };
  activeIndex: number;
  dwellFactor: number;
} {
  const count = TIMELINE_MAP_STATIONS.length;
  const clamped = Math.max(0, Math.min(1, progress));
  const scaled = clamped * (count - 1);
  const i0 = Math.min(count - 2, Math.floor(scaled));
  const i1 = i0 + 1;
  const frac = scaled - i0;
  const blend = dwellSmoothstep(frac);

  const s0 = TIMELINE_MAP_STATIONS[i0];
  const s1 = TIMELINE_MAP_STATIONS[i1];

  // Subtle panoramic arc lift while gliding between stops (especially over the canyon bridge)
  const bridgeArc = Math.sin(blend * Math.PI) * 0.56;

  // How close scroll progress is to sitting right on a station vs flying between offices
  const distToNearest = Math.abs(scaled - Math.round(scaled));
  const dwellFactor = Math.max(0, Math.min(1, 1 - distToNearest / 0.28));

  return {
    cameraPos: {
      x: s0.cameraPos.x + (s1.cameraPos.x - s0.cameraPos.x) * blend,
      y: s0.cameraPos.y + (s1.cameraPos.y - s0.cameraPos.y) * blend + bridgeArc,
      z: s0.cameraPos.z + (s1.cameraPos.z - s0.cameraPos.z) * blend + bridgeArc * 0.75,
    },
    lookTarget: {
      x: s0.lookTarget.x + (s1.lookTarget.x - s0.lookTarget.x) * blend,
      y: s0.lookTarget.y + (s1.lookTarget.y - s0.lookTarget.y) * blend,
      z: s0.lookTarget.z + (s1.lookTarget.z - s0.lookTarget.z) * blend,
    },
    activeIndex: Math.round(scaled),
    dwellFactor,
  };
}

export function applyOrbitAndZoomOffset(
  baseCameraPos: { x: number; y: number; z: number },
  lookTarget: { x: number; y: number; z: number },
  yawOffsetRad: number,
  pitchOffsetRad: number,
  zoomScale: number
): { x: number; y: number; z: number } {
  const safeZoom = Math.max(0.52, Math.min(2.85, zoomScale));
  const dx = baseCameraPos.x - lookTarget.x;
  const dy = baseCameraPos.y - lookTarget.y;
  const dz = baseCameraPos.z - lookTarget.z;
  const baseRadius = Math.max(0.4, Math.hypot(dx, dy, dz));
  const radius = baseRadius * safeZoom;
  const horiz = Math.hypot(dx, dz);

  const theta = Math.atan2(dx, dz) + yawOffsetRad;
  const basePhi = Math.atan2(horiz, dy);
  // Keep vertical polar angle comfortably above horizon floor and below zenith gimbal lock
  const phi = Math.max(0.32, Math.min(1.36, basePhi + pitchOffsetRad));

  const x = lookTarget.x + radius * Math.sin(phi) * Math.sin(theta);
  const y = lookTarget.y + radius * Math.cos(phi);
  const z = lookTarget.z + radius * Math.sin(phi) * Math.cos(theta);

  return { x, y, z };
}

export interface ResponsiveCameraFrame {
  fov: number;
  distanceMultiplier: number;
  lookYOffset: number;
}

export function computeResponsiveCameraFrame(
  viewportWidth: number,
  viewportHeight: number,
  overviewMode = false
): ResponsiveCameraFrame {
  const safeW = Math.max(viewportWidth, 240);
  const safeH = Math.max(viewportHeight, 200);
  const aspect = safeW / safeH;

  // Portrait mobile (e.g. 390x780, aspect ~ 0.50)
  if (aspect < 0.72) {
    if (overviewMode) {
      return {
        fov: 48,
        distanceMultiplier: Number(Math.min(2.2, Math.max(1.55, 1.05 / aspect)).toFixed(3)),
        lookYOffset: -0.1,
      };
    }
    return {
      fov: 44,
      distanceMultiplier: Number(Math.min(1.9, Math.max(1.42, 0.92 / aspect)).toFixed(3)),
      lookYOffset: -0.06,
    };
  }

  // Portrait & square tablets (e.g. 768x960, aspect ~ 0.80)
  if (aspect < 1.18) {
    if (overviewMode) {
      return {
        fov: 44,
        distanceMultiplier: Number(Math.min(1.68, Math.max(1.25, 1.15 / aspect)).toFixed(3)),
        lookYOffset: -0.06,
      };
    }
    return {
      fov: 40,
      distanceMultiplier: Number(Math.min(1.48, Math.max(1.18, 1.04 / aspect)).toFixed(3)),
      lookYOffset: -0.04,
    };
  }

  // Compact laptops / shorter viewports (e.g. 1024x640, 1280x720)
  if (safeH < 700 || safeW < 1200) {
    return {
      fov: overviewMode ? 42 : 40,
      distanceMultiplier: overviewMode ? 1.24 : 1.28,
      lookYOffset: overviewMode ? -0.18 : -0.32,
    };
  }

  // Standard & large desktop monitors (1440x900+)
  return {
    fov: 36,
    distanceMultiplier: 1,
    lookYOffset: 0,
  };
}

export function computeShowcaseAutoOrbit(
  elapsedSeconds: number,
  dwellFactor: number
): { yawRad: number; pitchRad: number; zoomScale: number } {
  const strength = Math.max(0, Math.min(1, dwellFactor));
  // Smooth cinematic figure-arc pan around the office front and sides (±34 deg)
  const yawRad = Math.sin(elapsedSeconds * 0.36) * 0.6 * strength;
  const pitchRad = Math.cos(elapsedSeconds * 0.27) * 0.065 * strength;
  const zoomScale = 1 - Math.sin(elapsedSeconds * 0.44) * 0.065 * strength;
  return { yawRad, pitchRad, zoomScale };
}

export function resolveStationFromScrollProgress(progress: number): TimelineMapStation {
  const clamped = Math.max(0, Math.min(1, progress));
  const idx = Math.round(clamped * (TIMELINE_MAP_STATIONS.length - 1));
  return TIMELINE_MAP_STATIONS[idx] ?? TIMELINE_MAP_STATIONS[0];
}

export function workflowStepIndex(
  currentIndex: number,
  delta: number,
  total: number
): number {
  if (total <= 0) return 0;
  return (((currentIndex + delta) % total) + total) % total;
}

export function experienceToLinkedProjectId(experienceId: string): string | null {
  switch (experienceId) {
    case 'camdell':
      return 'camdell-architecture';
    case 'zomit':
      return 'zomit-platform';
    default:
      return null;
  }
}

const TECH_LOGO_MAP: Array<[RegExp, string]> = [
  [/postgis/i, 'postgis'],
  [/postgres/i, 'postgres'],
  [/relational\s*db|relational\s*database/i, 'postgres'],
  [/advanced\s*sql|\bsql\b/i, 'sql'],
  [/laravel|sanctum|reverb/i, 'laravel'],
  [/\bphp\b/i, 'php'],
  [/vue|nuxt/i, 'vue'],
  [/flutter/i, 'flutter'],
  [/redis/i, 'redis'],
  [/typesense/i, 'typesense'],
  [/minio/i, 'minio'],
  [/docker/i, 'docker'],
  [/kubernetes|\bk8s\b/i, 'kubernetes'],
  [/terraform/i, 'terraform'],
  [/aws|azure/i, 'aws'],
  [/github\s*actions|ci\/cd|\bgit\b/i, 'git'],
  [/javascript|typescript/i, 'javascript'],
  [/python/i, 'python'],
  [/pandas|numpy/i, 'pandas'],
  [/airflow/i, 'airflow'],
  [/\bdbt\b/i, 'dbt'],
  [/spark/i, 'spark'],
  [/kafka/i, 'kafka'],
  [/databricks/i, 'databricks'],
  [/mlflow/i, 'mlflow'],
  [/scikit|sklearn/i, 'sklearn'],
  [/tensorflow/i, 'tensorflow'],
  [/pytorch/i, 'pytorch'],
  [/power\s*bi/i, 'powerbi'],
  [/superset/i, 'superset'],
  [/excel/i, 'excel'],
  [/fastapi/i, 'fastapi'],
  [/linux/i, 'linux'],
  [/react|next|frontend/i, 'react'],
  [/node|backend\s*api/i, 'nodejs'],
  [/application\s*engineering/i, 'etl'],
];

export function resolveToolLogoId(technologyName: string): string {
  const normalized = technologyName.trim();
  for (const [pattern, logoId] of TECH_LOGO_MAP) {
    if (pattern.test(normalized)) {
      return logoId;
    }
  }
  return 'datamodel';
}

export function resolveStationBrandLogoId(stationId: string): string | null {
  switch (stationId) {
    case 'wipeduck':
      return 'company-wipeduck';
    case 'upwork':
      return 'company-upwork';
    case 'camdell':
      return 'company-camdell';
    case 'zomit':
      return 'company-zomit';
    case 'gdg-jkuat':
      return 'company-gdg';
    default:
      return null;
  }
}
