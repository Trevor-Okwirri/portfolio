export type WildlifePhase =
  | 'gazelle-dash'
  | 'lion-prowl'
  | 'lion-look'
  | 'lion-exit'
  | 'horizon-rest';

export interface WildlifeSceneState {
  phase: WildlifePhase;
  /** Normalized progress [0, 1] within the current phase */
  phaseProgress: number;
  /** Gazelle horizontal position as viewport fraction (-0.12 to 1.15) */
  gazelleX: number;
  /** Gazelle jump vertical lift in pixels (0 = ground, >0 = airborne) */
  gazelleJumpHeight: number;
  /** Gazelle stride phase in radians */
  gazelleStride: number;
  /** Whether gazelle is visible in frame */
  gazelleVisible: boolean;
  /** Lion horizontal position as viewport fraction (-0.15 to 1.15) */
  lionX: number;
  /** Lion walk cycle phase in radians */
  lionStride: number;
  /** 0 = pure right-facing profile, 1 = facing straight toward viewer */
  lionHeadTurn: number;
  /** Subtle curious head tilt in radians when looking at viewer */
  lionHeadTilt: number;
  /** Whether lion is visible in frame */
  lionVisible: boolean;
}

export const WILDLIFE_CYCLE_MS = 14200;

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutQuad(t: number): number {
  const x = clamp01(t);
  return 1 - (1 - x) * (1 - x);
}

/**
 * Pure deterministic choreographer for the Hero savanna wildlife sequence (runs once):
 * 1. Gazelle leaps left -> right across the horizon (0 - 4.0s)
 * 2. Lion enters from left toward center clearing (4.0s - 6.5s)
 * 3. Lion halts, turns head toward viewer ("where did he go?"), tilts head (6.5s - 10.2s)
 * 4. Lion turns back and pads off right (10.2s - 13.0s)
 * 5. Settles calmly in 'horizon-rest' without looping (13.0s+)
 */
export function computeWildlifeSceneState(elapsedMs: number): WildlifeSceneState {
  const t = Math.max(0, elapsedMs);

  // Phase 1: Gazelle bounding leaps left -> right (0 .. 4000 ms)
  if (t < 4000) {
    const p = t / 4000;
    const leapProgress = (p * 3.2) % 1;
    // Graceful parabolic arc during active bound (0.08 .. 0.88 of each stride)
    const airFactor =
      leapProgress > 0.08 && leapProgress < 0.88
        ? Math.sin(((leapProgress - 0.08) / 0.8) * Math.PI)
        : 0;

    return {
      phase: 'gazelle-dash',
      phaseProgress: p,
      gazelleX: -0.08 + p * 1.2,
      gazelleJumpHeight: Math.max(0, airFactor) * 44,
      gazelleStride: leapProgress * Math.PI * 2,
      gazelleVisible: true,
      lionX: -0.2,
      lionStride: 0,
      lionHeadTurn: 0,
      lionHeadTilt: 0,
      lionVisible: false,
    };
  }

  // Phase 2: Lion prowls steadily from left to center clearing x = 0.50 (4000 .. 6500 ms)
  if (t < 6500) {
    const p = (t - 4000) / 2500;
    const eased = easeOutQuad(p);
    return {
      phase: 'lion-prowl',
      phaseProgress: p,
      gazelleX: 1.15,
      gazelleJumpHeight: 0,
      gazelleStride: 0,
      gazelleVisible: false,
      lionX: -0.1 + eased * 0.6, // stops at 0.50 (open clearing between copy and portrait)
      lionStride: p * Math.PI * 5,
      lionHeadTurn: p > 0.82 ? easeInOutCubic((p - 0.82) / 0.18) * 0.25 : 0,
      lionHeadTilt: 0,
      lionVisible: true,
    };
  }

  // Phase 3: Lion halts, turns toward viewer as if asking "where did he go?" (6500 .. 10200 ms)
  if (t < 10200) {
    const p = (t - 6500) / 3700;
    let turn = 1;
    if (p < 0.2) {
      turn = 0.25 + easeInOutCubic(p / 0.2) * 0.75;
    } else if (p > 0.82) {
      turn = 1 - easeInOutCubic((p - 0.82) / 0.18);
    }

    // Subtle inquisitive head tilt left then right during middle hold
    const tiltPhase = clamp01((p - 0.24) / 0.52);
    const headTilt =
      p >= 0.24 && p <= 0.78 ? Math.sin(tiltPhase * Math.PI * 2) * 0.13 : 0;

    return {
      phase: 'lion-look',
      phaseProgress: p,
      gazelleX: 1.15,
      gazelleJumpHeight: 0,
      gazelleStride: 0,
      gazelleVisible: false,
      lionX: 0.5,
      lionStride: 0,
      lionHeadTurn: turn,
      lionHeadTilt: headTilt,
      lionVisible: true,
    };
  }

  // Phase 4: Lion pads calmly off toward right horizon (10200 .. 13000 ms)
  if (t < 13000) {
    const p = (t - 10200) / 2800;
    const eased = easeInOutCubic(p);
    return {
      phase: 'lion-exit',
      phaseProgress: p,
      gazelleX: 1.15,
      gazelleJumpHeight: 0,
      gazelleStride: 0,
      gazelleVisible: false,
      lionX: 0.5 + eased * 0.65,
      lionStride: p * Math.PI * 5.5,
      lionHeadTurn: 0,
      lionHeadTilt: 0,
      lionVisible: true,
    };
  }

  // Phase 5: Single run completed — serene horizon rest
  return {
    phase: 'horizon-rest',
    phaseProgress: clamp01((t - 13000) / 1200),
    gazelleX: 1.15,
    gazelleJumpHeight: 0,
    gazelleStride: 0,
    gazelleVisible: false,
    lionX: 1.15,
    lionStride: 0,
    lionHeadTurn: 0,
    lionHeadTilt: 0,
    lionVisible: false,
  };
}
