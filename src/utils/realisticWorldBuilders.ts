import * as THREE from 'three';

function hash2(ix: number, iy: number, period: number): number {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function tileableValueNoise(u: number, v: number, freq: number): number {
  const x = u * freq;
  const y = v * freq;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy, freq);
  const b = hash2(ix + 1, iy, freq);
  const c = hash2(ix, iy + 1, freq);
  const d = hash2(ix + 1, iy + 1, freq);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function tileableFbm(
  u: number,
  v: number,
  baseFreq = 8,
  octaves = 4
): number {
  let sum = 0;
  let amp = 0.5;
  let freq = baseFreq;
  let norm = 0;
  for (let o = 0; o < octaves; o += 1) {
    sum += tileableValueNoise(u, v, freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function buildNormalDataTextureFromHeight(
  heightField: Float32Array,
  size: number,
  strength: number
): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x += 1) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const hL = heightField[y * size + xm];
      const hR = heightField[y * size + xp];
      const hD = heightField[ym * size + x];
      const hU = heightField[yp * size + x];

      const dx = (hL - hR) * strength;
      const dy = (hD - hU) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((dx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export interface TerrainPbrMaps {
  albedoMap: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
}

export function createRealisticTerrainMaps(
  maxAnisotropy: number,
  repeatX = 28,
  repeatY = 20
): TerrainPbrMaps {
  const size = 512;
  const heights = new Float32Array(size * size);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d');
  const imgData = ctx ? ctx.createImageData(size, size) : null;
  const roughData = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const macro = tileableFbm(u, v, 8, 4);
      const mid = tileableFbm(u, v, 24, 3);
      const fine = tileableValueNoise(u, v, 96);
      const strata =
        Math.sin((u * 4 + v * 7 + macro * 1.9) * Math.PI * 2) * 0.5 + 0.5;
      const h = macro * 0.48 + mid * 0.34 + fine * 0.18;
      heights[y * size + x] = h;

      const baseLum = 176 + (h - 0.5) * 84 + (strata - 0.5) * 22;
      const grit = (fine - 0.5) * 44;
      const r = Math.max(90, Math.min(248, Math.round(baseLum + grit + 8)));
      const g = Math.max(86, Math.min(242, Math.round(baseLum + grit + 2)));
      const b = Math.max(80, Math.min(234, Math.round(baseLum + grit - 7)));

      const i4 = (y * size + x) * 4;
      if (imgData) {
        imgData.data[i4] = r;
        imgData.data[i4 + 1] = g;
        imgData.data[i4 + 2] = b;
        imgData.data[i4 + 3] = 255;
      }

      const roughByte = Math.max(152, Math.min(248, Math.round(222 - h * 62)));
      roughData[i4] = roughByte;
      roughData[i4 + 1] = roughByte;
      roughData[i4 + 2] = roughByte;
      roughData[i4 + 3] = 255;
    }
  }

  if (ctx && imgData) {
    ctx.putImageData(imgData, 0, 0);
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.repeat.set(repeatX, repeatY);
  albedoMap.anisotropy = maxAnisotropy;

  const normalMap = buildNormalDataTextureFromHeight(heights, size, 4.2);
  normalMap.repeat.set(repeatX, repeatY);
  normalMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.DataTexture(
    roughData,
    size,
    size,
    THREE.RGBAFormat
  );
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);
  roughnessMap.needsUpdate = true;

  return { albedoMap, normalMap, roughnessMap };
}

export function createRockPbrMaps(maxAnisotropy: number): {
  albedoMap: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
} {
  const size = 256;
  const heights = new Float32Array(size * size);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const imgData = ctx ? ctx.createImageData(size, size) : null;

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const base = tileableFbm(u, v, 10, 4);
      const crackRaw = Math.abs(tileableFbm(u + 0.17, v + 0.31, 14, 3) - 0.5) * 2;
      const fissure = Math.pow(crackRaw, 0.55);
      const micro = tileableValueNoise(u, v, 48);
      const h = base * 0.55 + fissure * 0.35 + micro * 0.1;
      heights[y * size + x] = h;

      const lum = Math.max(
        82,
        Math.min(238, Math.round(138 + h * 92 - (1 - fissure) * 44))
      );
      const i4 = (y * size + x) * 4;
      if (imgData) {
        imgData.data[i4] = lum;
        imgData.data[i4 + 1] = Math.round(lum * 0.97);
        imgData.data[i4 + 2] = Math.round(lum * 0.94);
        imgData.data[i4 + 3] = 255;
      }
    }
  }
  if (ctx && imgData) {
    ctx.putImageData(imgData, 0, 0);
  }
  const albedoMap = new THREE.CanvasTexture(canvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.repeat.set(2, 2);
  albedoMap.anisotropy = maxAnisotropy;

  const normalMap = buildNormalDataTextureFromHeight(heights, size, 4.4);
  normalMap.repeat.set(2, 2);
  normalMap.anisotropy = maxAnisotropy;

  return { albedoMap, normalMap };
}

export interface OfficeCurtainWallMaps {
  albedoMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
}

export function createOfficeCurtainWallMaps(
  maxAnisotropy: number,
  warmTone: boolean
): OfficeCurtainWallMaps {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = size;
  emissiveCanvas.height = size;
  const eCtx = emissiveCanvas.getContext('2d');

  const heights = new Float32Array(size * size);
  const roughData = new Uint8Array(size * size * 4);

  const floors = 4;
  const bays = 4;
  const floorH = size / floors;
  const bayW = size / bays;

  if (aCtx && eCtx) {
    aCtx.fillStyle = '#181e28';
    aCtx.fillRect(0, 0, size, size);
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, size, size);

    for (let f = 0; f < floors; f += 1) {
      const fy = f * floorH;
      // Structural concrete/aluminum floor spandrel beam
      aCtx.fillStyle = '#252c36';
      aCtx.fillRect(0, fy, size, 22);
      aCtx.fillStyle = '#38414e';
      aCtx.fillRect(0, fy + 2, size, 3);

      for (let b = 0; b < bays; b += 1) {
        const bx = b * bayW;
        const paneX = bx + 6;
        const paneY = fy + 24;
        const paneW = bayW - 12;
        const paneH = floorH - 28;

        // Deterministic interior room illumination
        const roomLit = ((f * 3 + b * 5) % 4) !== 0;

        // Glass gradient reflecting sky + showing interior office ceiling lights
        const gGrad = aCtx.createLinearGradient(0, paneY, 0, paneY + paneH);
        if (warmTone) {
          gGrad.addColorStop(0, roomLit ? '#e4c294' : '#586d7e');
          gGrad.addColorStop(0.28, roomLit ? '#9b7d5e' : '#3a4c5e');
          gGrad.addColorStop(1, '#1d2733');
        } else {
          gGrad.addColorStop(0, roomLit ? '#b4e0f8' : '#4a6275');
          gGrad.addColorStop(0.28, roomLit ? '#5b829d' : '#2e4152');
          gGrad.addColorStop(1, '#16222e');
        }
        aCtx.fillStyle = gGrad;
        aCtx.fillRect(paneX, paneY, paneW, paneH);

        // Subtle interior ceiling lighting & horizontal louver blinds
        if (roomLit) {
          aCtx.fillStyle = warmTone
            ? 'rgba(255, 224, 174, 0.45)'
            : 'rgba(182, 232, 255, 0.42)';
          aCtx.fillRect(paneX + 10, paneY + 6, paneW - 20, 8);

          const eGrad = eCtx.createLinearGradient(0, paneY, 0, paneY + paneH);
          eGrad.addColorStop(0, warmTone ? '#ffd194' : '#8ed6ff');
          eGrad.addColorStop(0.45, warmTone ? '#7a522c' : '#2c5875');
          eGrad.addColorStop(1, '#080c12');
          eCtx.fillStyle = eGrad;
          eCtx.fillRect(paneX + 2, paneY + 2, paneW - 4, paneH - 4);
        }

        // Subtle desk / interior partition silhouette at bottom of window
        aCtx.fillStyle = 'rgba(12, 16, 24, 0.55)';
        aCtx.fillRect(paneX, paneY + paneH - 18, paneW, 18);

        // Glass diagonal specular sky sheen
        aCtx.fillStyle = 'rgba(255, 255, 255, 0.09)';
        aCtx.beginPath();
        aCtx.moveTo(paneX, paneY);
        aCtx.lineTo(paneX + paneW * 0.55, paneY);
        aCtx.lineTo(paneX, paneY + paneH * 0.65);
        aCtx.closePath();
        aCtx.fill();
      }
    }
  }

  // Height & roughness map separating glossy recessed window panes vs matte mullions/spandrels
  for (let y = 0; y < size; y += 1) {
    const fy = y % floorH;
    const isSpandrel = fy < 23 || fy > floorH - 4;
    for (let x = 0; x < size; x += 1) {
      const bx = x % bayW;
      const isMullion = bx < 6 || bx > bayW - 6;
      const isFrame = isSpandrel || isMullion;
      heights[y * size + x] = isFrame ? 0.92 : 0.22;
      const roughByte = isFrame ? 118 : 22;
      const i4 = (y * size + x) * 4;
      roughData[i4] = roughByte;
      roughData[i4 + 1] = roughByte;
      roughData[i4 + 2] = roughByte;
      roughData[i4 + 3] = 255;
    }
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.anisotropy = maxAnisotropy;

  const normalMap = buildNormalDataTextureFromHeight(heights, size, 3.2);
  normalMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.DataTexture(
    roughData,
    size,
    size,
    THREE.RGBAFormat
  );
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.needsUpdate = true;

  return { albedoMap, emissiveMap, normalMap, roughnessMap };
}

export function createPlazaPaverMaps(maxAnisotropy: number): {
  albedoMap: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
} {
  const size = 512;
  const heights = new Float32Array(size * size);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const imgData = ctx ? ctx.createImageData(size, size) : null;

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    const row = Math.floor(y / 64);
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const xShift = (x + (row % 2) * 32) % 64;
      const isGrout = y % 64 < 3 || xShift < 3;
      const grain = tileableFbm(u, v, 24, 3);
      heights[y * size + x] = isGrout ? 0.15 : 0.72 + grain * 0.25;
      const tileTone = ((row * 7 + Math.floor((x + (row % 2) * 32) / 64) * 13) % 5) * 4;
      const lum = isGrout ? 98 : 172 + tileTone + (grain - 0.5) * 24;
      const i4 = (y * size + x) * 4;
      if (imgData) {
        imgData.data[i4] = Math.round(lum);
        imgData.data[i4 + 1] = Math.round(lum * 0.97);
        imgData.data[i4 + 2] = Math.round(lum * 0.93);
        imgData.data[i4 + 3] = 255;
      }
    }
  }
  if (ctx && imgData) {
    ctx.putImageData(imgData, 0, 0);
  }
  const albedoMap = new THREE.CanvasTexture(canvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.repeat.set(3, 3);
  albedoMap.anisotropy = maxAnisotropy;

  const normalMap = buildNormalDataTextureFromHeight(heights, size, 2.4);
  normalMap.repeat.set(3, 3);
  normalMap.anisotropy = maxAnisotropy;

  return { albedoMap, normalMap };
}

export interface RoadPbrMaps {
  albedoMap: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
}

export function createRealisticAsphaltMaps(maxAnisotropy: number): RoadPbrMaps {
  const size = 256;
  const heights = new Float32Array(size * size);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const imgData = ctx ? ctx.createImageData(size, size) : null;

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const grain = tileableFbm(u, v, 32, 3);
      heights[y * size + x] = grain;

      const isShoulder = u < 0.11 || u > 0.89;
      const isCenterStripe = Math.abs(u - 0.5) < 0.02 && (v * 4) % 1 < 0.44;

      let r = 40 + (grain - 0.5) * 18;
      let g = 40 + (grain - 0.5) * 18;
      let b = 43 + (grain - 0.5) * 20;

      if (isShoulder) {
        r = 104 + (grain - 0.5) * 18;
        g = 96 + (grain - 0.5) * 16;
        b = 88 + (grain - 0.5) * 16;
      } else if (isCenterStripe) {
        r = 194;
        g = 148;
        b = 84;
      }

      const i4 = (y * size + x) * 4;
      if (imgData) {
        imgData.data[i4] = Math.max(0, Math.min(255, Math.round(r)));
        imgData.data[i4 + 1] = Math.max(0, Math.min(255, Math.round(g)));
        imgData.data[i4 + 2] = Math.max(0, Math.min(255, Math.round(b)));
        imgData.data[i4 + 3] = 255;
      }
    }
  }
  if (ctx && imgData) {
    ctx.putImageData(imgData, 0, 0);
  }

  const albedoMap = new THREE.CanvasTexture(canvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.repeat.set(1, 28);
  albedoMap.anisotropy = maxAnisotropy;

  const normalMap = buildNormalDataTextureFromHeight(heights, size, 2.4);
  normalMap.repeat.set(1, 28);
  normalMap.anisotropy = maxAnisotropy;

  return { albedoMap, normalMap };
}

export function createWaterRippleNormalMap(
  maxAnisotropy: number
): THREE.DataTexture {
  const size = 256;
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const w1 = Math.sin((u * 3 + v * 3) * Math.PI * 2) * 0.25;
      const w2 = Math.cos((u * 5 - v * 4) * Math.PI * 2) * 0.22;
      const detail = tileableFbm(u, v, 14, 3) * 0.55;
      heights[y * size + x] = w1 + w2 + detail;
    }
  }
  const normalMap = buildNormalDataTextureFromHeight(heights, size, 2.1);
  normalMap.repeat.set(3, 44);
  normalMap.anisotropy = maxAnisotropy;
  return normalMap;
}

export function createConcreteFacadeMaps(maxAnisotropy: number): {
  albedoMap: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
} {
  const size = 256;
  const heights = new Float32Array(size * size);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const imgData = ctx ? ctx.createImageData(size, size) : null;

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const grain = tileableFbm(u, v, 16, 3);
      const isSeam = y % 64 < 2 || x % 128 < 2;
      heights[y * size + x] = isSeam ? grain * 0.25 : 0.6 + grain * 0.4;
      const lum = isSeam ? 106 : 178 + (grain - 0.5) * 28;
      const i4 = (y * size + x) * 4;
      if (imgData) {
        imgData.data[i4] = Math.round(lum);
        imgData.data[i4 + 1] = Math.round(lum * 0.98);
        imgData.data[i4 + 2] = Math.round(lum * 0.95);
        imgData.data[i4 + 3] = 255;
      }
    }
  }
  if (ctx && imgData) {
    ctx.putImageData(imgData, 0, 0);
  }
  const albedoMap = new THREE.CanvasTexture(canvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.repeat.set(2, 2);
  albedoMap.anisotropy = maxAnisotropy;

  const normalMap = buildNormalDataTextureFromHeight(heights, size, 1.9);
  normalMap.repeat.set(2, 2);
  normalMap.anisotropy = maxAnisotropy;

  return { albedoMap, normalMap };
}

export function createAcaciaFoliageTexture(
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    ctx.strokeStyle = '#362d20';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(128, 224);
    ctx.quadraticCurveTo(124, 150, 74, 84);
    ctx.moveTo(128, 200);
    ctx.quadraticCurveTo(132, 138, 184, 86);
    ctx.moveTo(128, 175);
    ctx.lineTo(128, 60);
    ctx.stroke();

    const leafColors = [
      '#394626',
      '#47562f',
      '#55663a',
      '#323e22',
      '#617242',
    ];
    for (let i = 0; i < 420; i += 1) {
      const t = i / 420;
      const seedA = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = seedA - Math.floor(seedA);
      const seedB = Math.sin(i * 78.233) * 43758.5453;
      const r2 = seedB - Math.floor(seedB);

      const angle = r1 * Math.PI * 2;
      const rad = Math.pow(r2, 0.62) * 108;
      const cx = 128 + Math.cos(angle) * rad;
      const cy = 118 + Math.sin(angle) * rad * 0.68;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle + t * 2);
      ctx.fillStyle = leafColors[i % leafColors.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, 10.5, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSavannaGrassTuftTexture(
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const bladeColors = ['#7c7042', '#645c34', '#8e7d4b', '#504b2d'];
    for (let i = 0; i < 34; i += 1) {
      const bx = 26 + (i / 33) * 76;
      const lean = (i / 33 - 0.5) * 58;
      const topY = 18 + Math.abs(Math.sin(i * 2.1)) * 46;
      ctx.strokeStyle = bladeColors[i % bladeColors.length];
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(bx, 126);
      ctx.quadraticCurveTo(bx + lean * 0.4, (126 + topY) * 0.5, bx + lean, topY);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCrossedTuftGeometry(
  width: number,
  height: number
): THREE.BufferGeometry {
  const p1 = new THREE.PlaneGeometry(width, height);
  p1.translate(0, height * 0.48, 0);
  const p2 = p1.clone();
  p2.rotateY(Math.PI / 3);
  const p3 = p1.clone();
  p3.rotateY(-Math.PI / 3);

  const geos = [p1, p2, p3];
  const merged = mergeSimpleGeometries(geos);
  geos.forEach((g) => g.dispose());
  return merged;
}

export function createUmbrellaAcaciaCanopyGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const layers = [
    { y: 0.78, w: 1.55, d: 1.45, tilt: 0.04, rotY: 0 },
    { y: 0.87, w: 1.28, d: 1.2, tilt: -0.06, rotY: 0.7 },
    { y: 0.74, w: 1.15, d: 1.1, tilt: 0.08, rotY: 1.4 },
    { y: 0.92, w: 0.95, d: 0.9, tilt: -0.05, rotY: 2.2 },
  ];

  layers.forEach((layer) => {
    const plane = new THREE.PlaneGeometry(layer.w, layer.d, 4, 4);
    plane.rotateX(-Math.PI / 2);
    const pos = plane.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const r2 = vx * vx + vz * vz;
      pos.setY(i, layer.y - r2 * 0.16);
    }
    plane.rotateY(layer.rotY);
    plane.rotateZ(layer.tilt);
    plane.computeVertexNormals();
    parts.push(plane);

    const skirt = new THREE.PlaneGeometry(layer.w * 0.86, 0.36);
    skirt.translate(0, layer.y - 0.04, 0);
    skirt.rotateY(layer.rotY + Math.PI / 4);
    skirt.rotateX(0.28);
    parts.push(skirt);
  });

  const merged = mergeSimpleGeometries(parts);
  parts.forEach((g) => g.dispose());
  return merged;
}

function mergeSimpleGeometries(
  geos: THREE.BufferGeometry[]
): THREE.BufferGeometry {
  let totalVerts = 0;
  let totalIndices = 0;
  geos.forEach((g) => {
    totalVerts += g.attributes.position.count;
    totalIndices += g.index ? g.index.count : g.attributes.position.count;
  });

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint32Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;

  geos.forEach((g) => {
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i += 1) {
      positions[(vOffset + i) * 3] = pos.getX(i);
      positions[(vOffset + i) * 3 + 1] = pos.getY(i);
      positions[(vOffset + i) * 3 + 2] = pos.getZ(i);
      if (norm) {
        normals[(vOffset + i) * 3] = norm.getX(i);
        normals[(vOffset + i) * 3 + 1] = norm.getY(i);
        normals[(vOffset + i) * 3 + 2] = norm.getZ(i);
      }
      if (uv) {
        uvs[(vOffset + i) * 2] = uv.getX(i);
        uvs[(vOffset + i) * 2 + 1] = uv.getY(i);
      }
    }

    if (g.index) {
      for (let i = 0; i < g.index.count; i += 1) {
        indices[iOffset + i] = g.index.getX(i) + vOffset;
      }
      iOffset += g.index.count;
    } else {
      for (let i = 0; i < pos.count; i += 1) {
        indices[iOffset + i] = vOffset + i;
      }
      iOffset += pos.count;
    }
    vOffset += pos.count;
  });

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  out.setIndex(new THREE.BufferAttribute(indices, 1));
  return out;
}

export type StationPlaqueId =
  | 'wipeduck'
  | 'upwork'
  | 'camdell'
  | 'zomit'
  | 'gdg-jkuat'
  | 'blueprint-data-pipeline'
  | 'blueprint-analytics-bi'
  | 'blueprint-ml-prediction'
  | 'blueprint-cloud-platform';

const STATION_PLAQUE_META: Record<
  StationPlaqueId,
  { label: string; sub: string; isBlueprint: boolean }
> = {
  wipeduck: { label: 'WIPEDUCK', sub: 'MOBILE DEV · SAMBHAV', isBlueprint: false },
  upwork: { label: 'UPWORK', sub: 'FULL-STACK FREELANCE', isBlueprint: false },
  camdell: { label: 'CAMDELL', sub: 'MULTI-VENDOR HQ', isBlueprint: false },
  zomit: { label: 'ZOMIT', sub: 'ASSOCIATE WEB DEV', isBlueprint: false },
  'gdg-jkuat': { label: 'GDG JKUAT', sub: 'CLOUD LEAD · CORE TEAM', isBlueprint: false },
  'blueprint-data-pipeline': {
    label: 'DATA PIPELINE',
    sub: 'ELT · AIRFLOW · DBT',
    isBlueprint: true,
  },
  'blueprint-analytics-bi': {
    label: 'ANALYTICS & BI',
    sub: 'SEMANTIC SQL · POWER BI',
    isBlueprint: true,
  },
  'blueprint-ml-prediction': {
    label: 'ML PREDICTION',
    sub: 'ML PIPELINES · FASTAPI',
    isBlueprint: true,
  },
  'blueprint-cloud-platform': {
    label: 'CLOUD PLATFORM',
    sub: 'AWS · TERRAFORM · K8S',
    isBlueprint: true,
  },
};

export function createStationPlaqueTexture(
  stationId: StationPlaqueId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const meta = STATION_PLAQUE_META[stationId];
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bgGrad = ctx.createLinearGradient(0, 0, 768, 256);
    bgGrad.addColorStop(0, '#0f131a');
    bgGrad.addColorStop(1, meta.isBlueprint ? '#142030' : '#181e28');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 768, 256);

    ctx.strokeStyle = meta.isBlueprint
      ? 'rgba(86, 180, 233, 0.82)'
      : 'rgba(224, 138, 60, 0.78)';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, 748, 236);

    ctx.save();
    ctx.translate(48, 64);
    ctx.scale(5.4, 5.4);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (stationId === 'wipeduck') {
      ctx.fillStyle = '#DCE3EC';
      ctx.fillRect(3, 3, 18, 18);
      ctx.fillStyle = '#4A5F78';
      ctx.fillRect(6, 12.2, 6, 6.8);
      ctx.fillStyle = '#7D94B0';
      ctx.fillRect(12, 6.2, 5.8, 12.8);
      ctx.fillStyle = '#374A61';
      ctx.fillRect(6, 12.2, 2.8, 6.8);
    } else if (stationId === 'upwork') {
      ctx.strokeStyle = '#14A800';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(3, 3, 18, 18);
      ctx.strokeStyle = '#F4F1EA';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(5.8, 9.2);
      ctx.lineTo(5.8, 13.2);
      ctx.arc(8.1, 13.2, 2.3, Math.PI, 0, true);
      ctx.lineTo(10.4, 9.2);
      ctx.stroke();
      ctx.strokeStyle = '#14A800';
      ctx.beginPath();
      ctx.moveTo(12.6, 17.4);
      ctx.lineTo(12.6, 12.2);
      ctx.arc(15.5, 12.2, 2.9, Math.PI, Math.PI * 2.75, false);
      ctx.stroke();
    } else if (stationId === 'camdell') {
      ctx.strokeStyle = '#E08A3C';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(3, 3, 8, 8);
      ctx.strokeStyle = '#F4F1EA';
      ctx.strokeRect(13, 3, 8, 8);
      ctx.strokeRect(3, 13, 8, 8);
      ctx.fillStyle = 'rgba(224,138,60,0.28)';
      ctx.fillRect(13, 13, 8, 8);
      ctx.strokeStyle = '#E08A3C';
      ctx.strokeRect(13, 13, 8, 8);
      ctx.fillStyle = '#E08A3C';
      ctx.beginPath();
      ctx.arc(12, 12, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (stationId === 'zomit') {
      ctx.fillStyle = '#0D9488';
      ctx.fillRect(3, 3, 18, 18);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(7.6, 8.2);
      ctx.lineTo(16.4, 8.2);
      ctx.lineTo(7.8, 15.8);
      ctx.lineTo(16.4, 15.8);
      ctx.stroke();
      ctx.fillStyle = '#CCFBF1';
      ctx.beginPath();
      ctx.arc(16.4, 8.2, 1.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (stationId === 'gdg-jkuat') {
      ctx.fillStyle = '#141820';
      ctx.fillRect(2.5, 2.5, 19, 19);
      ctx.strokeStyle = '#2D3542';
      ctx.lineWidth = 1.1;
      ctx.strokeRect(2.5, 2.5, 19, 19);
      ctx.lineWidth = 2.3;
      ctx.strokeStyle = '#EA4335';
      ctx.beginPath();
      ctx.moveTo(10.4, 7.8);
      ctx.lineTo(6.2, 12);
      ctx.stroke();
      ctx.strokeStyle = '#4285F4';
      ctx.beginPath();
      ctx.moveTo(6.2, 12);
      ctx.lineTo(10.4, 16.2);
      ctx.stroke();
      ctx.strokeStyle = '#34A853';
      ctx.beginPath();
      ctx.moveTo(13.6, 7.8);
      ctx.lineTo(17.8, 12);
      ctx.stroke();
      ctx.strokeStyle = '#FBBC05';
      ctx.beginPath();
      ctx.moveTo(17.8, 12);
      ctx.lineTo(13.6, 16.2);
      ctx.stroke();
    } else if (stationId === 'blueprint-data-pipeline') {
      ctx.strokeStyle = '#56B4E9';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(6.5, 6.5);
      ctx.lineTo(6.5, 17.5);
      ctx.moveTo(17.5, 8.5);
      ctx.bezierCurveTo(17.5, 14, 6.5, 11.5, 6.5, 16.5);
      ctx.stroke();
      ctx.fillStyle = '#F4F1EA';
      for (const [cx, cy] of [
        [6.5, 5.5],
        [17.5, 7.5],
        [6.5, 18.5],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stationId === 'blueprint-analytics-bi') {
      ctx.strokeStyle = '#56B4E9';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(3.5, 19);
      ctx.lineTo(20.5, 19);
      ctx.stroke();
      const bars = [
        { x: 5.5, h: 6, col: '#8CCEF2' },
        { x: 10.2, h: 10, col: '#56B4E9' },
        { x: 14.9, h: 14, col: '#F4F1EA' },
      ];
      bars.forEach((b) => {
        ctx.fillStyle = b.col;
        ctx.fillRect(b.x, 18 - b.h, 3.2, b.h);
      });
    } else if (stationId === 'blueprint-ml-prediction') {
      ctx.strokeStyle = '#56B4E9';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(6.5, 6.5, 11, 11);
      ctx.fillStyle = 'rgba(86, 180, 233, 0.25)';
      ctx.fillRect(9.2, 9.2, 5.6, 5.6);
      ctx.strokeStyle = '#F4F1EA';
      ctx.lineWidth = 1.5;
      for (const p of [9, 15]) {
        ctx.beginPath();
        ctx.moveTo(p, 3.5);
        ctx.lineTo(p, 6.5);
        ctx.moveTo(p, 17.5);
        ctx.lineTo(p, 20.5);
        ctx.moveTo(3.5, p);
        ctx.lineTo(6.5, p);
        ctx.moveTo(17.5, p);
        ctx.lineTo(20.5, p);
        ctx.stroke();
      }
    } else {
      // Cloud Platform emblem
      ctx.strokeStyle = '#56B4E9';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(6.8, 17.8);
      ctx.lineTo(17.4, 17.8);
      ctx.arc(17.4, 14.2, 3.6, Math.PI / 2, -Math.PI / 2, true);
      ctx.arc(12.2, 10.6, 4.6, -0.3, Math.PI + 0.35, true);
      ctx.arc(6.8, 14.6, 3.2, -Math.PI / 2, Math.PI / 2, true);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = '#F4F1EA';
      ctx.beginPath();
      ctx.arc(12.2, 13.8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = '#F4F1EA';
    const fontSize = meta.label.length > 10 ? 48 : 60;
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.label, 206, 106);

    ctx.fillStyle = meta.isBlueprint ? '#7EC8F2' : '#C99662';
    ctx.font = '500 22px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(meta.sub, 208, 164);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCompanyPlaqueTexture(
  companyId: 'wipeduck' | 'upwork' | 'camdell' | 'zomit' | 'gdg-jkuat',
  maxAnisotropy: number
): THREE.CanvasTexture {
  return createStationPlaqueTexture(companyId, maxAnisotropy);
}

export function createOrganicBoulderGeometry(): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(0.42, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);

    const ridge = Math.abs(Math.sin(vx * 4.4 + vz * 3.1));
    const strata = Math.sin(vy * 12.0 + vx * 2.5) * 0.08;
    const scale = 0.88 + ridge * 0.34 + strata;

    vx *= scale * 1.18;
    vz *= scale * 0.96;
    vy = Math.max(-0.22, vy * (0.68 + ridge * 0.22));
    if (vy > 0.23) {
      vy = 0.23 + (vy - 0.23) * 0.35;
    }

    pos.setXYZ(i, vx, vy, vz);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createDistantMountainRangeGeometry(
  mapElevationAtFn: (x: number, z: number) => number,
  offsetZ = -27
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(132, 34, 150, 38);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cBase = new THREE.Color(0x282320);
  const cMid = new THREE.Color(0x363b44);
  const cCrest = new THREE.Color(0x4b5868);
  const cOut = new THREE.Color();

  for (let i = 0; i < pos.count; i += 1) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i) + offsetZ;
    pos.setZ(i, vz);

    const startZ = offsetZ + 15.5;
    const distFactor = Math.max(0, Math.min(1, (startZ - vz) / 20));
    const smoothDist = distFactor * distFactor * (3 - 2 * distFactor);
    const ridge1 = Math.abs(
      Math.sin(vx * 0.14 + 0.4) * Math.cos(vx * 0.065 - 0.8)
    );
    const ridge2 = Math.abs(Math.sin(vx * 0.37 + vz * 0.22)) * 0.42;
    const mountainH = (1.8 + ridge1 * 5.2 + ridge2 * 2.0) * smoothDist;
    const sampleX = Math.max(-22, Math.min(22, vx));
    const baseY = mapElevationAtFn(sampleX, startZ) * 0.82;
    const fy = baseY + mountainH - 0.4;
    pos.setY(i, fy);

    const ht = Math.max(0, Math.min(1, mountainH / 6.5));
    if (ht < 0.45) cOut.lerpColors(cBase, cMid, ht / 0.45);
    else cOut.lerpColors(cMid, cCrest, (ht - 0.45) / 0.55);

    colors[i * 3] = cOut.r;
    colors[i * 3 + 1] = cOut.g;
    colors[i * 3 + 2] = cOut.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}
