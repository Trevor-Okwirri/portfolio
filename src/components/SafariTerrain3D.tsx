import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { pipelineStages } from '../data/portfolio';
import {
  getTerrainWaypointPreset,
  TERRAIN_WAYPOINTS,
  terrainHeightAt,
} from '../utils/terrainMath';
import {
  createAcaciaFoliageTexture,
  createCrossedTuftGeometry,
  createDistantMountainRangeGeometry,
  createOfficeCurtainWallMaps,
  createOrganicBoulderGeometry,
  createPlazaPaverMaps,
  createRealisticAsphaltMaps,
  createRealisticTerrainMaps,
  createRockPbrMaps,
  createSavannaGrassTuftTexture,
  createUmbrellaAcaciaCanopyGeometry,
} from '../utils/realisticWorldBuilders';

interface SafariTerrain3DProps {
  activeStage: number;
  onSelectStage: (stageIndex: number) => void;
}

const _camTargetPos = new THREE.Vector3();
const _lookTargetPos = new THREE.Vector3();
const _currentLook = new THREE.Vector3(-2.4, 0.6, 0.4);
const _pointerNdc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _cLow = new THREE.Color(0x3a2b1d);
const _cMid = new THREE.Color(0x5b4431);
const _cHigh = new THREE.Color(0x394b5e);
const _cBlend = new THREE.Color();

let cachedIsSoftwareGl: boolean | null = null;

function detectSoftwareGl(): boolean {
  if (cachedIsSoftwareGl !== null) return cachedIsSoftwareGl;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedIsSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    cachedIsSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedIsSoftwareGl;
  } catch {
    cachedIsSoftwareGl = true;
    return true;
  }
}

export function SafariTerrain3D({
  activeStage,
  onSelectStage,
}: SafariTerrain3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeStageRef = useRef(activeStage);
  const onSelectStageRef = useRef(onSelectStage);
  const requestRenderRef = useRef<() => void>(() => {});
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [overviewMode, setOverviewMode] = useState(false);
  const overviewModeRef = useRef(overviewMode);

  useEffect(() => {
    activeStageRef.current = activeStage;
    requestRenderRef.current();
  }, [activeStage]);

  useEffect(() => {
    overviewModeRef.current = overviewMode;
    requestRenderRef.current();
  }, [overviewMode]);

  useEffect(() => {
    onSelectStageRef.current = onSelectStage;
  }, [onSelectStage]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        preserveDrawingBuffer: isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialWidth = Math.max(container.clientWidth, 240);
    const initialHeight = Math.max(container.clientHeight, 180);
    renderer.setSize(initialWidth, initialHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161d28);
    scene.fog = new THREE.FogExp2(0x1e2633, 0.032);

    let envTarget: THREE.WebGLRenderTarget | null = null;
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envTarget.texture;
      pmremGenerator.dispose();
    } catch {
      envTarget = null;
    }

    const initialAspect = initialWidth / initialHeight;
    const camera = new THREE.PerspectiveCamera(
      initialAspect < 1.35 ? 42 : 36,
      initialAspect,
      0.1,
      140
    );
    const initPreset = getTerrainWaypointPreset(activeStageRef.current);
    camera.position.set(
      initPreset.cameraPos.x,
      initPreset.cameraPos.y,
      initPreset.cameraPos.z
    );
    _currentLook.set(
      initPreset.lookTarget.x,
      initPreset.lookTarget.y,
      initPreset.lookTarget.z
    );
    camera.lookAt(_currentLook);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // 1. Physical Atmospheric Scattering Dusk Sky
    const sky = new Sky();
    sky.scale.setScalar(120);
    const skyUniforms = sky.material.uniforms;
    skyUniforms.turbidity.value = 4.5;
    skyUniforms.rayleigh.value = 2.8;
    skyUniforms.mieCoefficient.value = 0.0045;
    skyUniforms.mieDirectionalG.value = 0.85;
    const sunVec = new THREE.Vector3();
    sunVec.setFromSphericalCoords(
      1,
      THREE.MathUtils.degToRad(90 - 5.2),
      THREE.MathUtils.degToRad(-135)
    );
    skyUniforms.sunPosition.value.copy(sunVec);
    scene.add(sky);

    // 2. Three-Point Dusk Sunlight + Cool Atmospheric Fill
    const hemiLight = new THREE.HemisphereLight(0x88acd4, 0x3b2c1e, 0.88);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffcf96, 2.35);
    keyLight.position.set(-10, 9.5, -8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 30;
      keyLight.shadow.camera.left = -10;
      keyLight.shadow.camera.right = 10;
      keyLight.shadow.camera.top = 10;
      keyLight.shadow.camera.bottom = -10;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6eaee0, 0.95);
    rimLight.position.set(10, 6.5, 8);
    scene.add(rimLight);

    // 3. HD Mineral PBR Terrain + Distant Escarpment Ridge
    const terrainMaps = createRealisticTerrainMaps(maxAniso, 16, 12);
    const terrainGeo = new THREE.PlaneGeometry(54, 38, 104, 68);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    for (let i = 0; i < posAttr.count; i += 1) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const micro =
        Math.sin(vx * 2.1 + vz * 1.5) * Math.cos(vx * 0.8 - vz * 2.2) * 0.024;
      const h = terrainHeightAt(vx, vz) + micro;
      posAttr.setY(i, h);
      const norm = Math.max(0, Math.min(1, (h + 0.15) / 1.55));
      if (norm < 0.5) {
        _cBlend.lerpColors(_cLow, _cMid, norm * 2);
      } else {
        _cBlend.lerpColors(_cMid, _cHigh, (norm - 0.5) * 2);
      }
      colors[i * 3] = _cBlend.r;
      colors[i * 3 + 1] = _cBlend.g;
      colors[i * 3 + 2] = _cBlend.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: terrainMaps.albedoMap,
      normalMap: terrainMaps.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: terrainMaps.roughnessMap,
      roughness: 0.94,
      metalness: 0.04,
      vertexColors: true,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = !isSoftwareGl;
    scene.add(terrainMesh);

    const mountainGeo = createDistantMountainRangeGeometry(terrainHeightAt, -22);
    const mountainMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      normalMap: terrainMaps.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.92,
      metalness: 0.04,
    });
    scene.add(new THREE.Mesh(mountainGeo, mountainMat));

    // 4. Landscaped Asphalt Access Boulevard Connecting Pipeline Campuses
    const roadPoints = [
      new THREE.Vector3(-6.2, terrainHeightAt(-6.2, 1.1) + 0.03, 1.1),
      ...TERRAIN_WAYPOINTS.map(
        (wp) => new THREE.Vector3(wp.x, terrainHeightAt(wp.x, wp.z) + 0.03, wp.z)
      ),
      new THREE.Vector3(6.2, terrainHeightAt(6.2, -0.7) + 0.03, -0.7),
    ];
    const roadCurve = new THREE.CatmullRomCurve3(roadPoints);
    const roadGeo = new THREE.TubeGeometry(roadCurve, 120, 0.28, 8, false);
    roadGeo.scale(1, 0.12, 1);
    const roadMaps = createRealisticAsphaltMaps(maxAniso);
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: roadMaps.albedoMap,
      normalMap: roadMaps.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.86,
      metalness: 0.06,
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = !isSoftwareGl;
    scene.add(roadMesh);

    // 5. Fractured Basalt Rocks, Umbrella Acacias & Savanna Grass Tufts
    const rockMaps = createRockPbrMaps(maxAniso);
    const rockGeo = createOrganicBoulderGeometry();
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: rockMaps.albedoMap,
      normalMap: rockMaps.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.92,
      metalness: 0.04,
    });
    const rockCount = 26;
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    for (let i = 0; i < rockCount; i += 1) {
      const rx = -6.8 + (i / (rockCount - 1)) * 13.6;
      const rz = i % 2 === 0 ? -2.4 - (i % 3) * 0.7 : 2.1 + (i % 3) * 0.55;
      const ry = terrainHeightAt(rx, rz);
      dummy.position.set(rx, ry - 0.05, rz);
      dummy.rotation.set(i * 0.25, i * 1.2, i * 0.15);
      const sx = 0.55 + (i % 4) * 0.22;
      dummy.scale.set(sx * 1.25, sx * 0.85, sx);
      dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix);
      tint.setHex(rx < 0 ? 0x5c4738 : 0x3b4756);
      rocks.setColorAt(i, tint);
    }
    rocks.instanceMatrix.needsUpdate = true;
    if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;
    rocks.computeBoundingSphere();
    scene.add(rocks);

    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.04, 0.34, -0.02),
      new THREE.Vector3(-0.02, 0.68, 0.02),
    ]);
    const trunkGeo = new THREE.TubeGeometry(trunkCurve, 8, 0.044, 6, false);
    const canopyGeo = createUmbrellaAcaciaCanopyGeometry();
    const foliageTex = createAcaciaFoliageTexture(maxAniso);
    const barkMat = new THREE.MeshStandardMaterial({
      color: 0x3b2a1e,
      normalMap: rockMaps.normalMap,
      roughness: 0.92,
    });
    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: foliageTex,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.86,
    });
    const treeCoords: Array<[number, number]> = [
      [-5.3, -1.8],
      [-2.5, -2.0],
      [0.2, -2.1],
      [2.8, -1.9],
      [5.4, -1.8],
    ];
    const trunks = new THREE.InstancedMesh(trunkGeo, barkMat, treeCoords.length);
    const canopies = new THREE.InstancedMesh(
      canopyGeo,
      foliageMat,
      treeCoords.length
    );
    treeCoords.forEach(([tx, tz], i) => {
      const ty = terrainHeightAt(tx, tz);
      const sc = 0.78 + (i % 3) * 0.14;
      dummy.position.set(tx, ty - 0.02, tz);
      dummy.rotation.set(0, i * 1.3, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
      canopies.setMatrixAt(i, dummy.matrix);
      tint.setHex(tx < 0 ? 0xc2c89c : 0x9ab0a6);
      canopies.setColorAt(i, tint);
    });
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    scene.add(trunks, canopies);

    const grassTex = createSavannaGrassTuftTexture(maxAniso);
    const grassGeo = createCrossedTuftGeometry(0.36, 0.28);
    const grassMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: grassTex,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
      roughness: 0.88,
    });
    const grassCount = 34;
    const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
    for (let i = 0; i < grassCount; i += 1) {
      const gx = -6.0 + (i / (grassCount - 1)) * 12.0;
      const gz = (i % 2 === 0 ? 1 : -1) * (1.25 + (i % 3) * 0.45);
      const gy = terrainHeightAt(gx, gz);
      dummy.position.set(gx, gy - 0.02, gz);
      dummy.rotation.set(0, i * 1.4, 0);
      dummy.scale.setScalar(0.65 + (i % 3) * 0.15);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(i, dummy.matrix);
      tint.setHex(gx < 0 ? 0xc2af7a : 0x778d82);
      grassMesh.setColorAt(i, tint);
    }
    grassMesh.instanceMatrix.needsUpdate = true;
    if (grassMesh.instanceColor) grassMesh.instanceColor.needsUpdate = true;
    scene.add(grassMesh);

    // 6. Architectural Office Campuses for Pipeline Stages (01..04)
    const plazaMaps = createPlazaPaverMaps(maxAniso);
    const warmCurtainMaps = createOfficeCurtainWallMaps(maxAniso, true);
    const coolCurtainMaps = createOfficeCurtainWallMaps(maxAniso, false);

    const plinthGeo = new THREE.CylinderGeometry(0.74, 0.84, 0.18, 8);
    const slabGeo = new THREE.BoxGeometry(0.28, 0.44, 0.28);
    const eaveGeo = new THREE.BoxGeometry(0.38, 0.036, 0.38);
    const siloGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.56, 16);
    const ringGeo = new THREE.TorusGeometry(0.68, 0.016, 10, 36);
    ringGeo.rotateX(Math.PI / 2);
    const domeGeo = new THREE.SphereGeometry(
      0.24,
      20,
      14,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2
    );
    const shadowDiscGeo = new THREE.CircleGeometry(0.98, 24);
    shadowDiscGeo.rotateX(-Math.PI / 2);

    const plazaMat = new THREE.MeshStandardMaterial({
      color: 0xd6cec2,
      map: plazaMaps.albedoMap,
      normalMap: plazaMaps.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.78,
    });
    const warmCurtainMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: warmCurtainMaps.albedoMap,
      emissive: 0xffb366,
      emissiveMap: warmCurtainMaps.emissiveMap,
      emissiveIntensity: 0.75,
      normalMap: warmCurtainMaps.normalMap,
      roughnessMap: warmCurtainMaps.roughnessMap,
      roughness: 0.34,
      metalness: 0.22,
      clearcoat: 0.9,
    });
    const coolCurtainMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: coolCurtainMaps.albedoMap,
      emissive: 0x6ac6ff,
      emissiveMap: coolCurtainMaps.emissiveMap,
      emissiveIntensity: 0.75,
      normalMap: coolCurtainMaps.normalMap,
      roughnessMap: coolCurtainMaps.roughnessMap,
      roughness: 0.32,
      metalness: 0.24,
      clearcoat: 0.9,
    });
    const brushedSteelMat = new THREE.MeshStandardMaterial({
      color: 0x8ea4ba,
      roughness: 0.24,
      metalness: 0.88,
    });
    const bronzeTrimMat = new THREE.MeshStandardMaterial({
      color: 0xaa7348,
      roughness: 0.28,
      metalness: 0.85,
    });
    const shadowDiscMat = new THREE.MeshBasicMaterial({
      color: 0x050403,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    const beaconGroups: THREE.Group[] = [];
    const beaconRings: THREE.Mesh[] = [];
    const ringMats: THREE.MeshStandardMaterial[] = [];
    const interactables: THREE.Object3D[] = [];
    const waypointPoints: THREE.Vector3[] = [];

    TERRAIN_WAYPOINTS.forEach((wp, idx) => {
      const groundY = terrainHeightAt(wp.x, wp.z);
      const isSource = idx === 0;
      const facadeMat = isSource ? warmCurtainMat : coolCurtainMat;
      const trimMat = isSource ? bronzeTrimMat : brushedSteelMat;
      const accentHex = isSource ? 0xe08a3c : 0x56b4e9;

      const group = new THREE.Group();
      group.position.set(wp.x, groundY, wp.z);
      group.userData = { stageIndex: idx };

      const shadowDisc = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
      shadowDisc.position.y = 0.02;
      group.add(shadowDisc);

      const plinth = new THREE.Mesh(plinthGeo, plazaMat);
      plinth.position.y = 0.09;
      plinth.castShadow = !isSoftwareGl;
      plinth.receiveShadow = !isSoftwareGl;
      plinth.userData = { stageIndex: idx };
      group.add(plinth);
      interactables.push(plinth);

      if (idx === 0) {
        // 01 App Sources: Twin Multi-Story Glass Software Offices
        for (const ox of [-0.22, 0.22]) {
          const tower = new THREE.Mesh(slabGeo, facadeMat);
          tower.scale.set(0.95, 1.45, 1.15);
          tower.position.set(ox, 0.5, 0);
          tower.castShadow = !isSoftwareGl;
          tower.userData = { stageIndex: idx };
          group.add(tower);
          interactables.push(tower);

          const eave = new THREE.Mesh(eaveGeo, trimMat);
          eave.scale.set(0.84, 1.0, 0.96);
          eave.position.set(ox, 0.83, 0);
          group.add(eave);
        }
      } else if (idx === 1) {
        // 02 ETL Ingestion: Glass Control Building + Twin Data Reactors
        const hall = new THREE.Mesh(slabGeo, facadeMat);
        hall.scale.set(1.35, 0.9, 1.05);
        hall.position.set(0, 0.38, -0.05);
        hall.userData = { stageIndex: idx };
        group.add(hall);
        interactables.push(hall);

        for (const ox of [-0.26, 0.26]) {
          const silo = new THREE.Mesh(siloGeo, brushedSteelMat);
          silo.position.set(ox, 0.46, 0.08);
          silo.castShadow = !isSoftwareGl;
          silo.userData = { stageIndex: idx };
          group.add(silo);
          interactables.push(silo);
        }
      } else if (idx === 2) {
        // 03 Analytical Warehouse: Stepped Curtain-Wall Dimensional Terraces
        [0.85, 1.25, 1.6].forEach((hs, bIdx) => {
          const wing = new THREE.Mesh(
            slabGeo,
            bIdx === 1 ? brushedSteelMat : facadeMat
          );
          wing.scale.set(0.55, hs, 1.05);
          wing.position.set(-0.22 + bIdx * 0.22, 0.2 + (0.44 * hs) / 2, 0);
          wing.castShadow = !isSoftwareGl;
          wing.userData = { stageIndex: idx };
          group.add(wing);
          interactables.push(wing);
        });
      } else {
        // 04 ML & BI Observatory: Circular Curtain-Wall Pavilion + Brushed Dome
        const drum = new THREE.Mesh(siloGeo, facadeMat);
        drum.scale.set(2.2, 0.72, 2.2);
        drum.position.set(0, 0.38, 0);
        drum.userData = { stageIndex: idx };
        group.add(drum);
        interactables.push(drum);

        const dome = new THREE.Mesh(domeGeo, brushedSteelMat);
        dome.scale.setScalar(1.22);
        dome.position.set(0, 0.58, 0);
        dome.castShadow = !isSoftwareGl;
        dome.userData = { stageIndex: idx };
        group.add(dome);
        interactables.push(dome);
      }

      const ringMat = new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: idx === activeStageRef.current ? 0.65 : 0.1,
        roughness: 0.26,
        metalness: 0.85,
      });
      ringMats.push(ringMat);
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.2;
      ring.userData = { stageIndex: idx };
      group.add(ring);
      beaconRings.push(ring);
      interactables.push(ring);

      beaconGroups.push(group);
      scene.add(group);
      waypointPoints.push(new THREE.Vector3(wp.x, groundY + 0.72, wp.z));
    });

    // Overhead Telemetry / Data Fiber Conduit Connecting Stage Campuses
    const conduitGeos: THREE.TubeGeometry[] = [];
    const conduitMats: THREE.MeshStandardMaterial[] = [];
    for (let i = 0; i < waypointPoints.length - 1; i += 1) {
      const p0 = waypointPoints[i];
      const p1 = waypointPoints[i + 1];
      const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
      mid.y += 0.34;
      const curve = new THREE.CatmullRomCurve3([p0, mid, p1]);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.026, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: 0xe08a3c,
        emissive: 0xe08a3c,
        emissiveIntensity: i < activeStageRef.current ? 0.65 : 0.16,
        roughness: 0.28,
        metalness: 0.78,
      });
      conduitGeos.push(tubeGeo);
      conduitMats.push(tubeMat);
      scene.add(new THREE.Mesh(tubeGeo, tubeMat));
    }

    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    let rafId = 0;
    let timeoutId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timeoutId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    }

    function updateSceneAndCheckSettled(dt: number): boolean {
      const stageIdx = activeStageRef.current;
      const preset = getTerrainWaypointPreset(stageIdx);
      const cw = Math.max(container?.clientWidth ?? 240, 240);
      const ch = Math.max(container?.clientHeight ?? 180, 180);
      const aspect = cw / ch;
      const targetFov = aspect < 1.35 ? 42 : 36;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
      const distBoost = aspect < 1.35 ? 1.2 : aspect < 1.65 ? 1.08 : 1;

      if (overviewModeRef.current) {
        _camTargetPos.set(
          pointerOffsetX * 0.7,
          4.9 * Math.sqrt(distBoost) + pointerOffsetY * 0.25,
          8.6 * distBoost
        );
        _lookTargetPos.set(0, 0.65, -0.2);
      } else {
        const dx = preset.cameraPos.x - preset.lookTarget.x;
        const dy = preset.cameraPos.y - preset.lookTarget.y;
        const dz = preset.cameraPos.z - preset.lookTarget.z;
        _camTargetPos.set(
          preset.lookTarget.x + dx * distBoost + pointerOffsetX * 0.5,
          preset.lookTarget.y + dy * distBoost + pointerOffsetY * 0.2,
          preset.lookTarget.z + dz * distBoost
        );
        _lookTargetPos.set(
          preset.lookTarget.x,
          preset.lookTarget.y,
          preset.lookTarget.z
        );
      }

      if (prefersReducedMotion || isSoftwareGl) {
        camera.position.copy(_camTargetPos);
        _currentLook.copy(_lookTargetPos);
      } else {
        const lambda = 5.5;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          _camTargetPos.x,
          lambda,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          _camTargetPos.y,
          lambda,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          _camTargetPos.z,
          lambda,
          dt
        );
        _currentLook.x = THREE.MathUtils.damp(
          _currentLook.x,
          _lookTargetPos.x,
          lambda,
          dt
        );
        _currentLook.y = THREE.MathUtils.damp(
          _currentLook.y,
          _lookTargetPos.y,
          lambda,
          dt
        );
        _currentLook.z = THREE.MathUtils.damp(
          _currentLook.z,
          _lookTargetPos.z,
          lambda,
          dt
        );
      }

      camera.lookAt(_currentLook);

      for (let i = 0; i < beaconGroups.length; i += 1) {
        const isFocused = i === stageIdx;
        const isReached = i <= stageIdx;
        ringMats[i].emissiveIntensity = isFocused ? 0.75 : isReached ? 0.3 : 0.08;
        beaconRings[i].scale.setScalar(isFocused ? 1.06 : 0.98);
      }

      for (let i = 0; i < conduitMats.length; i += 1) {
        conduitMats[i].emissiveIntensity = i < stageIdx ? 0.65 : 0.16;
      }

      const camDist = camera.position.distanceTo(_camTargetPos);
      const lookDist = _currentLook.distanceTo(_lookTargetPos);
      return camDist < 0.015 && lookDist < 0.015;
    }

    let hasRenderedInitialFrame = false;

    function isContainerInViewport(): boolean {
      if (!container) return false;
      const rect = container.getBoundingClientRect();
      return (
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > -120 &&
        rect.top < window.innerHeight + 120
      );
    }

    function requestRender() {
      if (disposed) return;
      if (hasRenderedInitialFrame && !isContainerInViewport()) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      rafId = window.requestAnimationFrame((now) => {
        if (disposed) {
          renderBusy = false;
          return;
        }
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        renderDirty = false;

        let settled = true;
        try {
          settled = updateSceneAndCheckSettled(dt);
          renderer.render(scene, camera);
          hasRenderedInitialFrame = true;
        } catch {
          disposed = true;
          renderBusy = false;
          setWebglUnavailable(true);
          return;
        }

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || !settled) && isContainerInViewport()) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 180);
      const aspect = w / h;
      camera.fov = aspect < 1.35 ? 42 : 36;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (isSoftwareGl || prefersReducedMotion) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerOffsetX =
        ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 1.1;
      pointerOffsetY =
        ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * -0.7;
      requestRender();
    };

    const handlePointerLeave = () => {
      pointerOffsetX = 0;
      pointerOffsetY = 0;
      requestRender();
    };

    const handleClick = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const hitStage = hits[0].object.userData?.stageIndex;
        if (typeof hitStage === 'number') {
          onSelectStageRef.current(hitStage);
        }
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglUnavailable(true);
    };

    const handleContextRestored = () => {
      setWebglUnavailable(false);
      requestRender();
    };

    const onViewportScroll = () => {
      if (!disposed && isContainerInViewport()) {
        requestRender();
      }
    };

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !disposed) {
          requestRender();
        }
      },
      { threshold: 0.01 }
    );
    visibilityObserver.observe(container);

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('scroll', onViewportScroll, { passive: true });
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('click', handleClick);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      handleContextRestored
    );

    requestRender();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('scroll', onViewportScroll);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener(
        'pointerleave',
        handlePointerLeave
      );
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        handleContextRestored
      );

      sky.geometry.dispose();
      sky.material.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      terrainMaps.albedoMap.dispose();
      terrainMaps.normalMap.dispose();
      terrainMaps.roughnessMap.dispose();
      mountainGeo.dispose();
      mountainMat.dispose();
      roadGeo.dispose();
      roadMat.dispose();
      roadMaps.albedoMap.dispose();
      roadMaps.normalMap.dispose();
      rockGeo.dispose();
      rockMat.dispose();
      rockMaps.albedoMap.dispose();
      rockMaps.normalMap.dispose();
      trunkGeo.dispose();
      canopyGeo.dispose();
      foliageTex.dispose();
      barkMat.dispose();
      foliageMat.dispose();
      grassGeo.dispose();
      grassTex.dispose();
      grassMat.dispose();
      plinthGeo.dispose();
      slabGeo.dispose();
      eaveGeo.dispose();
      siloGeo.dispose();
      ringGeo.dispose();
      domeGeo.dispose();
      shadowDiscGeo.dispose();
      plazaMat.dispose();
      plazaMaps.albedoMap.dispose();
      plazaMaps.normalMap.dispose();
      warmCurtainMaps.albedoMap.dispose();
      warmCurtainMaps.emissiveMap.dispose();
      warmCurtainMaps.normalMap.dispose();
      warmCurtainMaps.roughnessMap.dispose();
      coolCurtainMaps.albedoMap.dispose();
      coolCurtainMaps.emissiveMap.dispose();
      coolCurtainMaps.normalMap.dispose();
      coolCurtainMaps.roughnessMap.dispose();
      warmCurtainMat.dispose();
      coolCurtainMat.dispose();
      brushedSteelMat.dispose();
      bronzeTrimMat.dispose();
      shadowDiscMat.dispose();
      ringMats.forEach((m) => m.dispose());
      conduitGeos.forEach((g) => g.dispose());
      conduitMats.forEach((m) => m.dispose());
      envTarget?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentStage = pipelineStages[activeStage] ?? pipelineStages[0];

  return (
    <div
      data-testid="safari-terrain-3d"
      data-active-stage={activeStage}
      className="relative overflow-hidden rounded-sm border border-white/12 bg-[#161D29]"
    >
      {webglUnavailable ? (
        <div className="flex h-[230px] w-full flex-col items-center justify-center bg-[#14100D] px-6 text-center sm:h-[270px] lg:h-[310px]">
          <p className="font-mono text-xs text-[#E08A3C]">
            Stage {currentStage.index} of 04 · {currentStage.shortLabel}
          </p>
          <p className="mt-2 font-editorial text-xl text-[#F5F0E6]">
            {currentStage.title}
          </p>
          <p className="mt-2 max-w-md text-xs text-[#BFB6A9]">
            {currentStage.technologies.join(' · ')}
          </p>
        </div>
      ) : (
        <div
          ref={mountRef}
          aria-label={`Interactive 3D data pipeline topology focused on stage ${currentStage.index}: ${currentStage.title}`}
          className="h-[230px] w-full cursor-pointer overflow-hidden sm:h-[270px] lg:h-[310px]"
        />
      )}

      <div className="pointer-events-none absolute left-3 top-3 max-w-[calc(100%-1.5rem)] truncate rounded-full border border-white/10 bg-[#0B0F15]/68 px-2.5 py-0.5 font-mono text-[10px] text-[#E5DFD2]">
        3D Pipeline · {currentStage.index} {currentStage.shortLabel}
      </div>

      <div className="relative z-10 flex flex-col items-start justify-between gap-2 border-t border-white/10 bg-[#0D1118] px-3.5 py-2.5 text-[11px] sm:flex-row sm:items-center">
        <span className="font-mono leading-snug text-[#9EA6B2]">
          Tap any 3D station or tab to inspect its architecture
        </span>
        <button
          type="button"
          onClick={() => setOverviewMode((prev) => !prev)}
          className="min-h-[34px] rounded-sm border border-white/16 bg-[#0B0F15] px-2.5 py-1 font-mono text-[11px] text-[#F4F1EA] whitespace-nowrap transition-colors hover:border-[#E08A3C] hover:text-[#E08A3C]"
        >
          {overviewMode ? 'Focus Active Stage' : 'Full Pipeline Overview'}
        </button>
      </div>
    </div>
  );
}
