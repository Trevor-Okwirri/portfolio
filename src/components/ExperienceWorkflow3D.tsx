import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Sky } from 'three/addons/objects/Sky.js';
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CloudCog,
  Cpu,
  GitBranch,
  Layers,
  Maximize2,
  Orbit,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getArticlesForProject } from '../data/journal';
import { experiences, projects } from '../data/portfolio';
import { ProjectCaseStudy } from '../types/portfolio';
import {
  applyOrbitAndZoomOffset,
  computeResponsiveCameraFrame,
  computeShowcaseAutoOrbit,
  getTimelineMapCameraPreset,
  interpolateTimelineMapCamera,
  mapElevationAt,
  resolveStationBrandLogoId,
  riverCenterXAtZ,
  TIMELINE_MAP_STATIONS,
  TimelineMapStation,
  workflowStepIndex,
} from '../utils/experienceWorkflowMath';
import {
  createAcaciaFoliageTexture,
  createConcreteFacadeMaps,
  createCrossedTuftGeometry,
  createDistantMountainRangeGeometry,
  createOfficeCurtainWallMaps,
  createOrganicBoulderGeometry,
  createPlazaPaverMaps,
  createRealisticAsphaltMaps,
  createRealisticTerrainMaps,
  createRockPbrMaps,
  createSavannaGrassTuftTexture,
  createStationPlaqueTexture,
  createUmbrellaAcaciaCanopyGeometry,
  createWaterRippleNormalMap,
  StationPlaqueId,
} from '../utils/realisticWorldBuilders';
import { ToolLogo } from './ToolLogo';

interface ExperienceWorkflow3DProps {
  scrollProgress: number;
  activeStationId: string;
  onSelectStation: (stationId: string) => void;
  onJumpToStationIndex: (stationIndex: number) => void;
  onSelectProject: (project: ProjectCaseStudy) => void;
  onNavigateJournalSlug: (slug: string) => void;
}

const _camTargetPos = new THREE.Vector3();
const _lookTargetPos = new THREE.Vector3();
const _currentLook = new THREE.Vector3(-7.1, 0.65, 0.75);
const _pointerNdc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _projVec = new THREE.Vector3();
const _cEarthLow = new THREE.Color(0x3a2b1d);
const _cEarthHigh = new THREE.Color(0x6e5035);
const _cSlateLow = new THREE.Color(0x1f2a36);
const _cSlateHigh = new THREE.Color(0x3a4e62);
const _cRiverShore = new THREE.Color(0x181c20);
const _cBlendA = new THREE.Color();
const _cBlendB = new THREE.Color();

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

function createOctagonalPlinthShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const sides = 8;
  for (let i = 0; i < sides; i += 1) {
    const angle = (i / sides) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function renderMapStationIcon(stationId: string, className = 'h-4 w-4') {
  const companyLogoId = resolveStationBrandLogoId(stationId);
  if (companyLogoId) {
    return <ToolLogo logoId={companyLogoId} className={className} />;
  }
  switch (stationId) {
    case 'blueprint-data-pipeline':
      return <GitBranch className={className} aria-hidden="true" />;
    case 'blueprint-analytics-bi':
      return <BarChart3 className={className} aria-hidden="true" />;
    case 'blueprint-ml-prediction':
      return <Cpu className={className} aria-hidden="true" />;
    case 'blueprint-cloud-platform':
      return <CloudCog className={className} aria-hidden="true" />;
    default:
      return <Layers className={className} aria-hidden="true" />;
  }
}

export function ExperienceWorkflow3D({
  scrollProgress,
  activeStationId,
  onSelectStation,
  onJumpToStationIndex,
  onSelectProject,
  onNavigateJournalSlug,
}: ExperienceWorkflow3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [overviewMode, setOverviewMode] = useState(false);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [hasCustomOrbit, setHasCustomOrbit] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const activeIndex = Math.max(
    0,
    TIMELINE_MAP_STATIONS.findIndex((s) => s.id === activeStationId)
  );

  const scrollProgressRef = useRef(scrollProgress);
  const lastScrollProgressRef = useRef(scrollProgress);
  const activeIndexRef = useRef(activeIndex);
  const hoveredIdRef = useRef<string | null>(hoveredId);
  const overviewModeRef = useRef(overviewMode);
  const autoOrbitRef = useRef(autoOrbit);
  const userYawRef = useRef(0);
  const userPitchRef = useRef(0);
  const userZoomRef = useRef(1);
  const isDraggingRef = useRef(false);
  const onSelectStationRef = useRef(onSelectStation);
  const onJumpToIndexRef = useRef(onJumpToStationIndex);
  const requestRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    const delta = Math.abs(scrollProgress - lastScrollProgressRef.current);
    scrollProgressRef.current = scrollProgress;
    lastScrollProgressRef.current = scrollProgress;
    // As the user scrolls between offices, smoothly return manual drag/zoom toward clean framing
    if (delta > 0.015) {
      userYawRef.current *= Math.max(0, 1 - delta * 4.5);
      userPitchRef.current *= Math.max(0, 1 - delta * 4.5);
      userZoomRef.current += (1 - userZoomRef.current) * Math.min(1, delta * 3.5);
      if (
        Math.abs(userYawRef.current) < 0.02 &&
        Math.abs(userPitchRef.current) < 0.02 &&
        Math.abs(userZoomRef.current - 1) < 0.02
      ) {
        userYawRef.current = 0;
        userPitchRef.current = 0;
        userZoomRef.current = 1;
        setHasCustomOrbit(false);
      }
    }
    requestRenderRef.current();
  }, [scrollProgress]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    requestRenderRef.current();
  }, [activeIndex]);

  useEffect(() => {
    hoveredIdRef.current = hoveredId;
    requestRenderRef.current();
  }, [hoveredId]);

  useEffect(() => {
    overviewModeRef.current = overviewMode;
    requestRenderRef.current();
  }, [overviewMode]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
    requestRenderRef.current();
  }, [autoOrbit]);

  useEffect(() => {
    onSelectStationRef.current = onSelectStation;
  }, [onSelectStation]);

  useEffect(() => {
    onJumpToIndexRef.current = onJumpToStationIndex;
  }, [onJumpToStationIndex]);

  const adjustZoom = (zoomStep: number) => {
    userZoomRef.current = Math.max(
      0.54,
      Math.min(2.05, Number((userZoomRef.current + zoomStep).toFixed(3)))
    );
    setHasCustomOrbit(
      Math.abs(userYawRef.current) > 0.02 ||
        Math.abs(userPitchRef.current) > 0.02 ||
        Math.abs(userZoomRef.current - 1) > 0.02
    );
    requestRenderRef.current();
  };

  const resetCameraOrbit = () => {
    userYawRef.current = 0;
    userPitchRef.current = 0;
    userZoomRef.current = 1;
    setHasCustomOrbit(false);
    requestRenderRef.current();
  };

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
    renderer.toneMappingExposure = 0.86;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialWidth = Math.max(container.clientWidth, 240);
    const initialHeight = Math.max(container.clientHeight, 200);
    renderer.setSize(initialWidth, initialHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161d28);
    scene.fog = new THREE.FogExp2(0x1e2633, 0.022);

    let envTarget: THREE.WebGLRenderTarget | null = null;
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envTarget.texture;
      pmremGenerator.dispose();
    } catch {
      envTarget = null;
    }

    const initResponsiveFrame = computeResponsiveCameraFrame(
      initialWidth,
      initialHeight,
      overviewModeRef.current
    );
    const camera = new THREE.PerspectiveCamera(
      initResponsiveFrame.fov,
      initialWidth / initialHeight,
      0.1,
      180
    );
    const initCamera = interpolateTimelineMapCamera(scrollProgressRef.current);
    const initLook = {
      x: initCamera.lookTarget.x,
      y: initCamera.lookTarget.y + initResponsiveFrame.lookYOffset,
      z: initCamera.lookTarget.z,
    };
    const initPos = applyOrbitAndZoomOffset(
      initCamera.cameraPos,
      initLook,
      0,
      0,
      initResponsiveFrame.distanceMultiplier
    );
    camera.position.set(initPos.x, initPos.y, initPos.z);
    _currentLook.set(initLook.x, initLook.y, initLook.z);
    camera.lookAt(_currentLook);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // 1. Physical Atmospheric Scattering Sky (Three.js Sky.js tuned to golden dusk twilight)
    const sky = new Sky();
    sky.scale.setScalar(160);
    const skyUniforms = sky.material.uniforms;
    skyUniforms.turbidity.value = 4.2;
    skyUniforms.rayleigh.value = 2.9;
    skyUniforms.mieCoefficient.value = 0.0045;
    skyUniforms.mieDirectionalG.value = 0.86;

    const sunVec = new THREE.Vector3();
    const phi = THREE.MathUtils.degToRad(90 - 4.4); // rich golden dusk sunset over horizon
    const theta = THREE.MathUtils.degToRad(-138);
    sunVec.setFromSphericalCoords(1, phi, theta);
    skyUniforms.sunPosition.value.copy(sunVec);
    scene.add(sky);

    // 2. Calibrated Golden-Twilight 3-Point Sunlight & Cool Sky Fill
    const hemiLight = new THREE.HemisphereLight(0x88acd4, 0x3b2c1e, 0.88);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffcf96, 2.5);
    sunLight.position.set(-14, 10.5, -11);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.near = 1;
      sunLight.shadow.camera.far = 48;
      sunLight.shadow.camera.left = -16;
      sunLight.shadow.camera.right = 16;
      sunLight.shadow.camera.top = 11;
      sunLight.shadow.camera.bottom = -11;
      sunLight.shadow.bias = -0.0004;
      sunLight.shadow.normalBias = 0.018;
    }
    scene.add(sunLight);

    const fillRim = new THREE.DirectionalLight(0x6eaee0, 0.95);
    fillRim.position.set(12, 7.5, 9);
    scene.add(fillRim);

    // Subtle bridge & plaza warm reflection accent
    const bridgeGlow = new THREE.PointLight(0xffb46b, 1.4, 5.5, 2);
    bridgeGlow.position.set(-1.02, 1.05, 0.0);
    scene.add(bridgeGlow);

    // 3. High-Res PBR Topographical Terrain with Mineral Normal & Roughness Maps
    const terrainMaps = createRealisticTerrainMaps(maxAniso);
    const terrainGeo = new THREE.PlaneGeometry(
      94,
      62,
      isSoftwareGl ? 88 : 168,
      isSoftwareGl ? 56 : 104
    );
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position;
    const vertColors = new Float32Array(posAttr.count * 3);

    for (let i = 0; i < posAttr.count; i += 1) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const baseH = mapElevationAt(vx, vz);
      const microRelief =
        Math.sin(vx * 2.1 + vz * 1.5) * Math.cos(vx * 0.9 - vz * 2.3) * 0.036;
      const h = baseH + microRelief;
      posAttr.setY(i, h);

      const riverDist = Math.abs(vx - riverCenterXAtZ(vz));
      const elevT = Math.max(0, Math.min(1, (h + 0.35) / 1.55));
      const biomeT = Math.max(
        0,
        Math.min(1, (vx - (riverCenterXAtZ(vz) - 1.2)) / 2.4)
      );
      _cBlendA.lerpColors(_cEarthLow, _cEarthHigh, elevT);
      _cBlendB.lerpColors(_cSlateLow, _cSlateHigh, elevT);
      _cBlendA.lerp(_cBlendB, biomeT);

      if (riverDist < 1.3) {
        const wetT = Math.max(0, Math.min(1, (1.3 - riverDist) / 0.95));
        _cBlendA.lerp(_cRiverShore, wetT * 0.78);
      }

      vertColors[i * 3] = _cBlendA.r;
      vertColors[i * 3 + 1] = _cBlendA.g;
      vertColors[i * 3 + 2] = _cBlendA.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(vertColors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: terrainMaps.albedoMap,
      normalMap: terrainMaps.normalMap,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughnessMap: terrainMaps.roughnessMap,
      roughness: 0.95,
      metalness: 0.04,
      vertexColors: true,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = !isSoftwareGl;
    scene.add(terrainMesh);

    // 4. Continuous Layered Mountain Escarpment Horizon
    const mountainGeo = createDistantMountainRangeGeometry(mapElevationAt);
    const mountainMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      normalMap: terrainMaps.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.92,
      metalness: 0.04,
    });
    const mountainMesh = new THREE.Mesh(mountainGeo, mountainMat);
    scene.add(mountainMesh);

    // 5. Realistic Animated Canyon River Surface
    const riverSegsZ = isSoftwareGl ? 36 : 96;
    const riverSegsX = isSoftwareGl ? 8 : 14;
    const riverGeo = new THREE.PlaneGeometry(2.6, 48, riverSegsX, riverSegsZ);
    riverGeo.rotateX(-Math.PI / 2);
    const rPos = riverGeo.attributes.position;
    for (let i = 0; i < rPos.count; i += 1) {
      const localX = rPos.getX(i);
      const wz = rPos.getZ(i);
      const centerX = riverCenterXAtZ(wz);
      rPos.setX(i, centerX + localX);
      rPos.setY(i, -0.06);
    }
    riverGeo.computeVertexNormals();

    const waterNormalMap = createWaterRippleNormalMap(maxAniso);
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x072636,
      roughness: 0.1,
      metalness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.09,
      normalMap: waterNormalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      envMapIntensity: 1.45,
      transparent: true,
      opacity: 0.92,
    });
    const riverMesh = new THREE.Mesh(riverGeo, waterMat);
    riverMesh.receiveShadow = !isSoftwareGl;
    scene.add(riverMesh);

    // 6. Extended Mountain Asphalt Highway & Architectural Steel-Arch Viaduct Bridge
    const roadPoints = TIMELINE_MAP_STATIONS.map((s) => {
      const gY = mapElevationAt(s.x, s.z);
      return new THREE.Vector3(s.x, gY + 0.032, s.z);
    });
    const bridgeZ = 0.0;
    const bridgeX = riverCenterXAtZ(bridgeZ);
    const bridgeDeckY = 0.62;
    const westApproach = new THREE.Vector3(
      -13.6,
      mapElevationAt(-13.6, 1.15) + 0.032,
      1.15
    );
    const eastDeparture = new THREE.Vector3(
      11.2,
      mapElevationAt(11.2, 0.25) + 0.032,
      0.25
    );
    const roadPointsWithBridge = [
      westApproach,
      roadPoints[0],
      roadPoints[1],
      roadPoints[2],
      roadPoints[3],
      roadPoints[4],
      new THREE.Vector3(bridgeX, bridgeDeckY, bridgeZ),
      roadPoints[5],
      roadPoints[6],
      roadPoints[7],
      roadPoints[8],
      eastDeparture,
    ];
    const roadCurve = new THREE.CatmullRomCurve3(roadPointsWithBridge);
    const roadGeo = new THREE.TubeGeometry(
      roadCurve,
      isSoftwareGl ? 110 : 210,
      0.35,
      isSoftwareGl ? 7 : 10,
      false
    );
    roadGeo.scale(1, 0.12, 1);

    const roadMaps = createRealisticAsphaltMaps(maxAniso);
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: roadMaps.albedoMap,
      normalMap: roadMaps.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.86,
      metalness: 0.06,
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = !isSoftwareGl;
    scene.add(roadMesh);

    // Architectural Concrete & Steel Viaduct Bridge
    const concreteMaps = createConcreteFacadeMaps(maxAniso);
    const bridgeGroup = new THREE.Group();
    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0xbcb5aa,
      map: concreteMaps.albedoMap,
      normalMap: concreteMaps.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.84,
      metalness: 0.06,
    });
    const steelArchMat = new THREE.MeshStandardMaterial({
      color: 0x5c6d80,
      roughness: 0.32,
      metalness: 0.86,
    });

    const bridgeAngle = 0.44;
    const bridgeBeamGeo = new THREE.BoxGeometry(2.85, 0.16, 0.92);
    const bridgeDeck = new THREE.Mesh(bridgeBeamGeo, concreteMat);
    bridgeDeck.position.set(bridgeX, bridgeDeckY - 0.05, bridgeZ);
    bridgeDeck.rotation.y = bridgeAngle;
    bridgeDeck.castShadow = !isSoftwareGl;
    bridgeDeck.receiveShadow = !isSoftwareGl;
    bridgeGroup.add(bridgeDeck);

    // Side parapet curbs
    const parapetGeo = new THREE.BoxGeometry(2.85, 0.14, 0.07);
    for (const side of [-0.43, 0.43]) {
      const parapet = new THREE.Mesh(parapetGeo, concreteMat);
      parapet.position.set(
        bridgeX - Math.sin(bridgeAngle) * side,
        bridgeDeckY + 0.06,
        bridgeZ - Math.cos(bridgeAngle) * side
      );
      parapet.rotation.y = bridgeAngle;
      bridgeGroup.add(parapet);
    }

    // Tapered bridge piers anchored deep into canyon riverbed
    const pierGeo = new THREE.BoxGeometry(0.28, 1.35, 0.78);
    for (const offsetX of [-0.82, 0.82]) {
      const pier = new THREE.Mesh(pierGeo, concreteMat);
      pier.position.set(
        bridgeX + Math.cos(bridgeAngle) * offsetX,
        bridgeDeckY - 0.74,
        bridgeZ - Math.sin(bridgeAngle) * offsetX
      );
      pier.rotation.y = bridgeAngle;
      pier.castShadow = !isSoftwareGl;
      bridgeGroup.add(pier);
    }

    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.35, 0, 0),
      new THREE.Vector3(0, 0.56, 0),
      new THREE.Vector3(1.35, 0, 0),
    ]);
    const archGeo = new THREE.TubeGeometry(archCurve, 28, 0.042, 8, false);
    const hangerGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.44, 6);
    for (const sideZ of [-0.41, 0.41]) {
      const arch = new THREE.Mesh(archGeo, steelArchMat);
      arch.position.set(
        bridgeX - Math.sin(bridgeAngle) * sideZ,
        bridgeDeckY + 0.02,
        bridgeZ - Math.cos(bridgeAngle) * sideZ
      );
      arch.rotation.y = bridgeAngle;
      arch.castShadow = !isSoftwareGl;
      bridgeGroup.add(arch);

      for (const hx of [-0.55, 0, 0.55]) {
        const hanger = new THREE.Mesh(hangerGeo, steelArchMat);
        const hHeight = hx === 0 ? 0.52 : 0.34;
        hanger.scale.y = hHeight / 0.44;
        hanger.position.set(
          bridgeX - Math.sin(bridgeAngle) * sideZ + Math.cos(bridgeAngle) * hx,
          bridgeDeckY + hHeight * 0.5,
          bridgeZ - Math.cos(bridgeAngle) * sideZ - Math.sin(bridgeAngle) * hx
        );
        bridgeGroup.add(hanger);
      }
    }
    scene.add(bridgeGroup);

    // 7. Subtle Warm Roadside Architectural Bollards
    const bollardPostGeo = new THREE.CylinderGeometry(0.022, 0.028, 0.22, 8);
    const bollardLensGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.05, 8);
    const bollardMetalMat = new THREE.MeshStandardMaterial({
      color: 0x22262d,
      roughness: 0.45,
      metalness: 0.78,
    });
    const bollardGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffe4bd,
      emissive: 0xe89948,
      emissiveIntensity: 1.15,
    });
    const bollardCount = 20;
    const bollardPosts = new THREE.InstancedMesh(
      bollardPostGeo,
      bollardMetalMat,
      bollardCount
    );
    const bollardLenses = new THREE.InstancedMesh(
      bollardLensGeo,
      bollardGlowMat,
      bollardCount
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < bollardCount; i += 1) {
      const t = 0.05 + (i / (bollardCount - 1)) * 0.9;
      const pt = roadCurve.getPointAt(t);
      const side = i % 2 === 0 ? 1 : -1;
      const lx = pt.x;
      const lz = pt.z + side * 0.46;
      const ly = pt.y;
      dummy.position.set(lx, ly + 0.1, lz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      bollardPosts.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lx, ly + 0.21, lz);
      dummy.updateMatrix();
      bollardLenses.setMatrixAt(i, dummy.matrix);
    }
    bollardPosts.instanceMatrix.needsUpdate = true;
    bollardLenses.instanceMatrix.needsUpdate = true;
    scene.add(bollardPosts, bollardLenses);

    // 8. Fractured Basalt Boulders, Botanical Umbrella Acacias & Savanna Grass Tufts
    const rockMaps = createRockPbrMaps(maxAniso);
    const rockGeo = createOrganicBoulderGeometry();
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: rockMaps.albedoMap,
      normalMap: rockMaps.normalMap,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughness: 0.92,
      metalness: 0.04,
    });
    const rockCount = 68;
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
    rocks.castShadow = !isSoftwareGl;
    rocks.receiveShadow = !isSoftwareGl;
    const rockTint = new THREE.Color();
    for (let i = 0; i < rockCount; i += 1) {
      const isShoreRock = i >= 54;
      let rx: number;
      let rz: number;
      if (isShoreRock) {
        const tz = -5.8 + (i - 54) * 0.95;
        const side = i % 2 === 0 ? -1 : 1;
        rx = riverCenterXAtZ(tz) + side * (0.95 + (i % 3) * 0.22);
        rz = tz;
      } else {
        rx = -11.4 + (i / 53) * 22.8;
        const band = i % 2 === 0 ? -1 : 1;
        rz = band * (2.25 + ((i * 7) % 6) * 0.65);
      }
      const ry = mapElevationAt(rx, rz);
      // Embed rocks deeply into soil so they look naturally anchored
      dummy.position.set(rx, ry - 0.04, rz);
      dummy.rotation.set(i * 0.22, i * 1.4, i * 0.18);
      const s = isShoreRock ? 0.55 + (i % 3) * 0.2 : 0.65 + (i % 5) * 0.26;
      dummy.scale.set(s * 1.28, s * 0.88, s);
      dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix);
      rockTint.setHex(
        rx < riverCenterXAtZ(rz)
          ? i % 2 === 0
            ? 0x624d3d
            : 0x4b3a2e
          : i % 2 === 0
            ? 0x414b58
            : 0x323b47
      );
      rocks.setColorAt(i, rockTint);
    }
    rocks.instanceMatrix.needsUpdate = true;
    if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;
    rocks.computeBoundingSphere();
    scene.add(rocks);

    // Botanical Umbrella Acacia Trees (kept on north ridge & outer flanks so camera view is unobstructed!)
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.05, 0.36, -0.02),
      new THREE.Vector3(-0.02, 0.72, 0.03),
    ]);
    const trunkGeo = new THREE.TubeGeometry(trunkCurve, 10, 0.052, 7, false);
    const branchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.44, 0),
      new THREE.Vector3(0.26, 0.66, 0.14),
      new THREE.Vector3(0.46, 0.77, 0.22),
    ]);
    const branchGeo = new THREE.TubeGeometry(branchCurve, 8, 0.026, 6, false);
    const canopyGeo = createUmbrellaAcaciaCanopyGeometry();
    const foliageTex = createAcaciaFoliageTexture(maxAniso);

    const barkMat = new THREE.MeshStandardMaterial({
      color: 0x3b2a1e,
      normalMap: rockMaps.normalMap,
      roughness: 0.92,
      metalness: 0.02,
    });
    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: foliageTex,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.86,
      metalness: 0.02,
    });

    const treeCoords: Array<[number, number]> = [
      [-9.6, -2.0],
      [-8.7, 1.9],
      [-6.3, -2.4],
      [-4.2, -2.5],
      [-2.1, -2.3],
      [0.9, -2.65],
      [3.5, -2.4],
      [6.4, -2.55],
      [9.2, -1.8],
      [9.4, 1.85],
    ];
    const trunks = new THREE.InstancedMesh(trunkGeo, barkMat, treeCoords.length);
    const branches = new THREE.InstancedMesh(
      branchGeo,
      barkMat,
      treeCoords.length * 3
    );
    const canopies = new THREE.InstancedMesh(
      canopyGeo,
      foliageMat,
      treeCoords.length
    );
    trunks.castShadow = !isSoftwareGl;
    canopies.castShadow = !isSoftwareGl;
    canopies.receiveShadow = !isSoftwareGl;

    const foliageTint = new THREE.Color();
    treeCoords.forEach(([tx, tz], i) => {
      const ty = mapElevationAt(tx, tz);
      const scale = 0.92 + (i % 3) * 0.16;
      const yaw = i * 1.25;

      dummy.position.set(tx, ty - 0.02, tz);
      dummy.rotation.set(0.03, yaw, 0.02);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      for (let b = 0; b < 3; b += 1) {
        dummy.position.set(tx, ty - 0.02, tz);
        dummy.rotation.set(0, yaw + b * 2.09, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        branches.setMatrixAt(i * 3 + b, dummy.matrix);
      }

      dummy.position.set(tx, ty - 0.02, tz);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      canopies.setMatrixAt(i, dummy.matrix);

      foliageTint.setHex(tx < 0 ? 0xc2c89c : 0x9ab0a6);
      canopies.setColorAt(i, foliageTint);
    });
    trunks.instanceMatrix.needsUpdate = true;
    branches.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    branches.computeBoundingSphere();
    canopies.computeBoundingSphere();
    scene.add(trunks, branches, canopies);

    // Botanical Savanna Grass Tufts & Highland Sedges (replaces low-poly green blobs!)
    const grassTex = createSavannaGrassTuftTexture(maxAniso);
    const grassGeo = createCrossedTuftGeometry(0.42, 0.34);
    const grassMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: grassTex,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
      roughness: 0.88,
      metalness: 0.02,
    });
    const shrubCount = 72;
    const shrubs = new THREE.InstancedMesh(grassGeo, grassMat, shrubCount);
    for (let i = 0; i < shrubCount; i += 1) {
      const sx = -11.0 + (i / (shrubCount - 1)) * 22.0;
      const sz = (i % 2 === 0 ? 1 : -1) * (1.35 + ((i * 5) % 5) * 0.52);
      const sy = mapElevationAt(sx, sz);
      dummy.position.set(sx, sy - 0.03, sz);
      dummy.rotation.set(0, i * 1.7, 0);
      const s = 0.72 + (i % 4) * 0.16;
      dummy.scale.set(s, s * 0.85, s);
      dummy.updateMatrix();
      shrubs.setMatrixAt(i, dummy.matrix);
      foliageTint.setHex(
        sx < riverCenterXAtZ(sz)
          ? i % 2 === 0
            ? 0xceb883
            : 0xa99b68
          : i % 2 === 0
            ? 0x778d82
            : 0x5d766d
      );
      shrubs.setColorAt(i, foliageTint);
    }
    shrubs.instanceMatrix.needsUpdate = true;
    if (shrubs.instanceColor) shrubs.instanceColor.needsUpdate = true;
    shrubs.computeBoundingSphere();
    scene.add(shrubs);

    // 9. High-Definition Corporate Office Campuses & Data Operations Centers
    const plazaMaps = createPlazaPaverMaps(maxAniso);
    const warmCurtainMaps = createOfficeCurtainWallMaps(maxAniso, true);
    const coolCurtainMaps = createOfficeCurtainWallMaps(maxAniso, false);

    const plinthShape = createOctagonalPlinthShape(1.12);
    const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    plinthGeo.rotateX(-Math.PI / 2);

    const plazaMat = new THREE.MeshStandardMaterial({
      color: 0xd6cec2,
      map: plazaMaps.albedoMap,
      normalMap: plazaMaps.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.78,
      metalness: 0.06,
    });

    const blockGeo = new THREE.BoxGeometry(0.24, 0.44, 0.24);
    const flatCanopyGeo = new THREE.BoxGeometry(0.36, 0.038, 0.36);
    const siloGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.64, 18);
    const collarGeo = new THREE.TorusGeometry(0.16, 0.018, 8, 24);
    collarGeo.rotateX(Math.PI / 2);
    const domeGeo = new THREE.SphereGeometry(
      0.27,
      24,
      16,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2
    );
    const haloGeo = new THREE.TorusGeometry(1.04, 0.016, 10, 48);
    haloGeo.rotateX(Math.PI / 2);
    const gyroGeo = new THREE.TorusGeometry(0.38, 0.015, 8, 36);
    const shadowDiscGeo = new THREE.CircleGeometry(1.36, 32);
    shadowDiscGeo.rotateX(-Math.PI / 2);
    const plaqueGeo = new THREE.PlaneGeometry(0.76, 0.255);
    const plaqueFrameGeo = new THREE.BoxGeometry(0.8, 0.295, 0.045);
    const stanchionGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.2, 8);

    const concreteWallWarmMat = new THREE.MeshStandardMaterial({
      color: 0x766454,
      map: concreteMaps.albedoMap,
      normalMap: concreteMaps.normalMap,
      roughness: 0.76,
      metalness: 0.08,
    });
    const concreteWallCoolMat = new THREE.MeshStandardMaterial({
      color: 0x3a4654,
      map: concreteMaps.albedoMap,
      normalMap: concreteMaps.normalMap,
      roughness: 0.72,
      metalness: 0.14,
    });
    const bronzeTrimMat = new THREE.MeshStandardMaterial({
      color: 0xaa7348,
      roughness: 0.26,
      metalness: 0.86,
    });
    const brushedSteelMat = new THREE.MeshStandardMaterial({
      color: 0x8ea4ba,
      roughness: 0.22,
      metalness: 0.9,
    });
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x212731,
      roughness: 0.4,
      metalness: 0.78,
    });
    const warmOfficeFacadeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: warmCurtainMaps.albedoMap,
      emissive: 0xffb366,
      emissiveMap: warmCurtainMaps.emissiveMap,
      emissiveIntensity: 0.78,
      normalMap: warmCurtainMaps.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: warmCurtainMaps.roughnessMap,
      roughness: 0.35,
      metalness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.5,
    });
    const coolOfficeFacadeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: coolCurtainMaps.albedoMap,
      emissive: 0x6ac6ff,
      emissiveMap: coolCurtainMaps.emissiveMap,
      emissiveIntensity: 0.78,
      normalMap: coolCurtainMaps.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: coolCurtainMaps.roughnessMap,
      roughness: 0.32,
      metalness: 0.26,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.5,
    });
    const warmOfficeBoxMats = [
      warmOfficeFacadeMat,
      warmOfficeFacadeMat,
      darkSteelMat,
      darkSteelMat,
      warmOfficeFacadeMat,
      warmOfficeFacadeMat,
    ];
    const coolOfficeBoxMats = [
      coolOfficeFacadeMat,
      coolOfficeFacadeMat,
      darkSteelMat,
      darkSteelMat,
      coolOfficeFacadeMat,
      coolOfficeFacadeMat,
    ];
    const warmInteriorMat = new THREE.MeshStandardMaterial({
      color: 0xffe4bc,
      emissive: 0xffa852,
      emissiveIntensity: 0.95,
      roughness: 0.4,
    });
    const coolInteriorMat = new THREE.MeshStandardMaterial({
      color: 0xc2ebff,
      emissive: 0x4ab8f2,
      emissiveIntensity: 0.95,
      roughness: 0.4,
    });
    const shadowDiscMat = new THREE.MeshBasicMaterial({
      color: 0x05070a,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    const plaqueTextures: THREE.CanvasTexture[] = [];
    const plaqueMaterials: THREE.MeshStandardMaterial[] = [];
    const haloMats: THREE.MeshStandardMaterial[] = [];
    const halos: THREE.Mesh[] = [];
    const kineticSpinners: THREE.Object3D[] = [];
    const interactables: THREE.Object3D[] = [];
    const pinAnchors: THREE.Vector3[] = [];
    const pipeExtraGeos: THREE.BufferGeometry[] = [];

    TIMELINE_MAP_STATIONS.forEach((station, idx) => {
      const groundY = mapElevationAt(station.x, station.z);
      const isExperience = station.kind === 'experience';
      const accentHex = isExperience ? 0xe08a3c : 0x56b4e9;
      const wallMat = isExperience ? concreteWallWarmMat : concreteWallCoolMat;
      const trimMat = isExperience ? bronzeTrimMat : brushedSteelMat;
      const curtainMat = isExperience ? warmOfficeFacadeMat : coolOfficeFacadeMat;
      const curtainBoxMats = isExperience ? warmOfficeBoxMats : coolOfficeBoxMats;
      const coreGlowMat = isExperience ? warmInteriorMat : coolInteriorMat;

      const group = new THREE.Group();
      group.position.set(station.x, groundY, station.z);

      const shadowDisc = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
      shadowDisc.position.y = 0.02;
      group.add(shadowDisc);

      const plinth = new THREE.Mesh(plinthGeo, plazaMat);
      plinth.position.y = 0.03;
      plinth.castShadow = !isSoftwareGl;
      plinth.receiveShadow = !isSoftwareGl;
      plinth.userData = { stationId: station.id, stationIndex: idx };
      group.add(plinth);
      interactables.push(plinth);

      // Front architectural entrance glass canopy & lit lobby step
      const entranceLobby = new THREE.Mesh(blockGeo, curtainBoxMats);
      entranceLobby.scale.set(1.35, 0.36, 0.72);
      entranceLobby.position.set(0, 0.34, 0.56);
      group.add(entranceLobby);

      const entranceAwning = new THREE.Mesh(flatCanopyGeo, darkSteelMat);
      entranceAwning.scale.set(1.25, 0.9, 0.75);
      entranceAwning.position.set(0, 0.46, 0.65);
      group.add(entranceAwning);

      let crownHeight = 1.45;

      if (station.id === 'wipeduck') {
        // 01 Wipeduck Studio: Sweeping Glass-and-Concrete Cantilever Tech Office
        const baseFloor = new THREE.Mesh(blockGeo, wallMat);
        baseFloor.scale.set(2.85, 0.72, 1.85);
        baseFloor.position.set(0, 0.42, 0);
        baseFloor.castShadow = !isSoftwareGl;
        baseFloor.userData = { stationId: station.id, stationIndex: idx };
        group.add(baseFloor);
        interactables.push(baseFloor);

        const glassUpper = new THREE.Mesh(blockGeo, curtainBoxMats);
        glassUpper.scale.set(2.45, 1.18, 1.55);
        glassUpper.position.set(-0.04, 0.78, 0.02);
        glassUpper.castShadow = !isSoftwareGl;
        glassUpper.userData = { stationId: station.id, stationIndex: idx };
        group.add(glassUpper);
        interactables.push(glassUpper);

        const cantileverRoof = new THREE.Mesh(flatCanopyGeo, trimMat);
        cantileverRoof.scale.set(2.15, 1.4, 1.45);
        cantileverRoof.position.set(-0.04, 1.06, 0.02);
        cantileverRoof.castShadow = !isSoftwareGl;
        group.add(cantileverRoof);
        crownHeight = 1.4;
      } else if (station.id === 'upwork') {
        // 02 Upwork Freelance Hub: Terraced Dual-Pavilion Glass Engineering Loft
        const westWing = new THREE.Mesh(blockGeo, curtainBoxMats);
        westWing.scale.set(1.55, 1.55, 1.65);
        westWing.position.set(-0.36, 0.6, -0.06);
        westWing.castShadow = !isSoftwareGl;
        westWing.userData = { stationId: station.id, stationIndex: idx };
        group.add(westWing);
        interactables.push(westWing);

        const eastWing = new THREE.Mesh(blockGeo, curtainBoxMats);
        eastWing.scale.set(1.38, 1.98, 1.48);
        eastWing.position.set(0.38, 0.7, 0.06);
        eastWing.castShadow = !isSoftwareGl;
        eastWing.userData = { stationId: station.id, stationIndex: idx };
        group.add(eastWing);
        interactables.push(eastWing);

        const loftBridge = new THREE.Mesh(blockGeo, wallMat);
        loftBridge.scale.set(2.15, 0.42, 0.92);
        loftBridge.position.set(0.02, 0.84, 0);
        loftBridge.userData = { stationId: station.id, stationIndex: idx };
        group.add(loftBridge);
        interactables.push(loftBridge);

        const terraceCanopy = new THREE.Mesh(flatCanopyGeo, trimMat);
        terraceCanopy.scale.set(1.22, 1.15, 1.18);
        terraceCanopy.position.set(0.38, 1.15, 0.06);
        group.add(terraceCanopy);

        const westCanopy = new THREE.Mesh(flatCanopyGeo, darkSteelMat);
        westCanopy.scale.set(1.32, 1.0, 1.32);
        westCanopy.position.set(-0.36, 0.96, -0.06);
        group.add(westCanopy);
        crownHeight = 1.46;
      } else if (station.id === 'camdell') {
        // 03 Camdell HQ: 4 Multi-Story Curtain-Wall Office Wings + Glass Central Atrium
        for (let p = 0; p < 4; p += 1) {
          const ang = (p / 4) * Math.PI * 2 + Math.PI / 4;
          const px = Math.cos(ang) * 0.44;
          const pz = Math.sin(ang) * 0.44;

          const wing = new THREE.Mesh(blockGeo, curtainBoxMats);
          wing.scale.set(1.32, 1.65, 1.32);
          wing.position.set(px, 0.62, pz);
          wing.castShadow = !isSoftwareGl;
          wing.userData = { stationId: station.id, stationIndex: idx };
          group.add(wing);
          interactables.push(wing);

          const eave = new THREE.Mesh(flatCanopyGeo, trimMat);
          eave.scale.set(1.06, 1.15, 1.06);
          eave.position.set(px, 0.99, pz);
          eave.castShadow = !isSoftwareGl;
          group.add(eave);

          const parapet = new THREE.Mesh(blockGeo, darkSteelMat);
          parapet.scale.set(0.86, 0.16, 0.86);
          parapet.position.set(px, 1.03, pz);
          group.add(parapet);
        }
        const atrium = new THREE.Mesh(blockGeo, warmOfficeBoxMats);
        atrium.scale.set(1.42, 1.25, 1.42);
        atrium.position.set(0, 0.54, 0);
        group.add(atrium);
        crownHeight = 1.38;
      } else if (station.id === 'zomit') {
        // 04 Zomit Campus: Twin 5-Story Glass Corporate Towers + Double-Height Skybridge
        for (const ox of [-0.42, 0.42]) {
          const tower = new THREE.Mesh(blockGeo, curtainBoxMats);
          tower.scale.set(1.52, 2.08, 1.62);
          tower.position.set(ox, 0.72, 0);
          tower.castShadow = !isSoftwareGl;
          tower.userData = { stationId: station.id, stationIndex: idx };
          group.add(tower);
          interactables.push(tower);

          // Corner architectural concrete structural piers
          for (const cx of [-0.18, 0.18]) {
            const pier = new THREE.Mesh(blockGeo, wallMat);
            pier.scale.set(0.18, 2.1, 1.66);
            pier.position.set(ox + cx, 0.72, 0);
            group.add(pier);
          }

          const crownFrame = new THREE.Mesh(flatCanopyGeo, trimMat);
          crownFrame.scale.set(1.18, 1.2, 1.24);
          crownFrame.position.set(ox, 1.19, 0);
          group.add(crownFrame);
        }
        const skyBridge = new THREE.Mesh(blockGeo, curtainBoxMats);
        skyBridge.scale.set(2.45, 0.46, 0.78);
        skyBridge.position.set(0, 0.92, 0);
        skyBridge.userData = { stationId: station.id, stationIndex: idx };
        group.add(skyBridge);
        interactables.push(skyBridge);
        crownHeight = 1.52;
      } else if (station.id === 'gdg-jkuat') {
        // 05 GDG On Campus JKUAT: Cloud Innovation Pavilion & Layered Glass Auditorium
        const podium = new THREE.Mesh(blockGeo, wallMat);
        podium.scale.set(2.75, 0.65, 1.95);
        podium.position.set(0, 0.4, -0.02);
        podium.castShadow = !isSoftwareGl;
        podium.userData = { stationId: station.id, stationIndex: idx };
        group.add(podium);
        interactables.push(podium);

        const cloudHall = new THREE.Mesh(blockGeo, curtainBoxMats);
        cloudHall.scale.set(2.35, 1.42, 1.55);
        cloudHall.position.set(0, 0.82, -0.04);
        cloudHall.castShadow = !isSoftwareGl;
        cloudHall.userData = { stationId: station.id, stationIndex: idx };
        group.add(cloudHall);
        interactables.push(cloudHall);

        const beaconTower = new THREE.Mesh(blockGeo, curtainBoxMats);
        beaconTower.scale.set(0.88, 1.95, 0.88);
        beaconTower.position.set(-0.46, 0.74, -0.18);
        beaconTower.castShadow = !isSoftwareGl;
        beaconTower.userData = { stationId: station.id, stationIndex: idx };
        group.add(beaconTower);
        interactables.push(beaconTower);

        const roofCanopy = new THREE.Mesh(flatCanopyGeo, darkSteelMat);
        roofCanopy.scale.set(2.15, 1.25, 1.48);
        roofCanopy.position.set(0, 1.15, -0.04);
        group.add(roofCanopy);

        // Subtle 4-color GDG architectural fascia indicator bars along the front cornice
        const gdgColors = [0x4285f4, 0xea4335, 0xfbbc05, 0x34a853];
        gdgColors.forEach((hex, cIdx) => {
          const barMat = new THREE.MeshStandardMaterial({
            color: hex,
            emissive: hex,
            emissiveIntensity: 0.42,
            roughness: 0.35,
            metalness: 0.25,
          });
          plaqueMaterials.push(barMat);
          const bar = new THREE.Mesh(blockGeo, barMat);
          bar.scale.set(0.46, 0.09, 0.08);
          bar.position.set(-0.36 + cIdx * 0.24, 1.13, 0.37);
          group.add(bar);
        });
        crownHeight = 1.5;
      } else if (station.id === 'blueprint-data-pipeline') {
        // 04 Data Pipeline Center: Glass Telemetry Office + Twin Stainless Data Reactors
        const controlHall = new THREE.Mesh(blockGeo, curtainBoxMats);
        controlHall.scale.set(2.35, 1.15, 1.45);
        controlHall.position.set(0, 0.5, -0.05);
        controlHall.castShadow = !isSoftwareGl;
        controlHall.userData = { stationId: station.id, stationIndex: idx };
        group.add(controlHall);
        interactables.push(controlHall);

        for (const ox of [-0.46, 0.46]) {
          const tank = new THREE.Mesh(siloGeo, brushedSteelMat);
          tank.position.set(ox, 0.58, 0.04);
          tank.castShadow = !isSoftwareGl;
          tank.userData = { stationId: station.id, stationIndex: idx };
          group.add(tank);
          interactables.push(tank);

          for (const cy of [0.42, 0.74]) {
            const collar = new THREE.Mesh(collarGeo, coreGlowMat);
            collar.position.set(ox, cy, 0.04);
            group.add(collar);
          }
        }
        const archPipeCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.46, 0.9, 0.04),
          new THREE.Vector3(0, 1.16, 0.04),
          new THREE.Vector3(0.46, 0.9, 0.04),
        ]);
        const archPipeGeo = new THREE.TubeGeometry(archPipeCurve, 22, 0.036, 8, false);
        pipeExtraGeos.push(archPipeGeo);
        group.add(new THREE.Mesh(archPipeGeo, bronzeTrimMat));

        const turbine = new THREE.Mesh(gyroGeo, brushedSteelMat);
        turbine.scale.setScalar(0.46);
        turbine.position.set(0, 0.84, 0.18);
        group.add(turbine);
        kineticSpinners.push(turbine);
        crownHeight = 1.46;
      } else if (station.id === 'blueprint-analytics-bi') {
        // 05 Analytics & BI Wing: Stepped Glass & Aluminum Executive Operations Building
        const terrace = new THREE.Mesh(blockGeo, wallMat);
        terrace.scale.set(2.85, 0.52, 2.0);
        terrace.position.set(0, 0.36, 0);
        terrace.userData = { stationId: station.id, stationIndex: idx };
        group.add(terrace);
        interactables.push(terrace);

        [0.85, 1.25, 1.65, 2.05].forEach((hScale, bIdx) => {
          const bar = new THREE.Mesh(
            blockGeo,
            bIdx % 2 === 0 ? curtainBoxMats : brushedSteelMat
          );
          bar.scale.set(0.62, hScale, 1.18);
          bar.position.set(-0.39 + bIdx * 0.26, 0.45 + (0.44 * hScale) / 2, 0.02);
          bar.castShadow = !isSoftwareGl;
          bar.userData = { stationId: station.id, stationIndex: idx };
          group.add(bar);
          interactables.push(bar);
        });

        const ring = new THREE.Mesh(gyroGeo, bronzeTrimMat);
        ring.rotation.x = Math.PI / 3;
        ring.position.set(0.18, 1.22, -0.05);
        group.add(ring);
        kineticSpinners.push(ring);
        crownHeight = 1.44;
      } else if (station.id === 'blueprint-ml-prediction') {
        // 06 ML Research Observatory: Circular Curtain-Wall Pavilion + Brushed Titanium Dome
        const baseDrum = new THREE.Mesh(siloGeo, curtainMat);
        baseDrum.scale.set(2.55, 0.86, 2.55);
        baseDrum.position.set(0, 0.52, 0);
        baseDrum.userData = { stationId: station.id, stationIndex: idx };
        group.add(baseDrum);
        interactables.push(baseDrum);

        const collarRing = new THREE.Mesh(collarGeo, darkSteelMat);
        collarRing.scale.set(2.45, 2.45, 2.45);
        collarRing.position.set(0, 0.8, 0);
        group.add(collarRing);

        const dome = new THREE.Mesh(domeGeo, brushedSteelMat);
        dome.scale.setScalar(1.44);
        dome.position.set(0, 0.8, 0);
        dome.castShadow = !isSoftwareGl;
        dome.userData = { stationId: station.id, stationIndex: idx };
        group.add(dome);
        interactables.push(dome);

        const g1 = new THREE.Mesh(gyroGeo, bronzeTrimMat);
        g1.position.set(0, 1.16, 0);
        g1.rotation.set(0.55, 0.2, 0);
        group.add(g1);
        kineticSpinners.push(g1);
        crownHeight = 1.44;
      } else {
        // 07 Cloud Platform HQ: Hyperscale Curtain-Wall High-Rise Campus
        const offsets = [-0.46, -0.22, 0.02, 0.26, 0.48];
        const heights = [1.25, 1.75, 2.35, 1.62, 1.15];
        offsets.forEach((ox, rIdx) => {
          const hScale = heights[rIdx];
          const tower = new THREE.Mesh(
            blockGeo,
            rIdx === 2 || rIdx === 0 ? curtainBoxMats : wallMat
          );
          tower.scale.set(0.74, hScale, 1.65);
          tower.position.set(ox, 0.28 + (0.44 * hScale) / 2, 0);
          tower.castShadow = !isSoftwareGl;
          tower.userData = { stationId: station.id, stationIndex: idx };
          group.add(tower);
          interactables.push(tower);

          const glassBand = new THREE.Mesh(blockGeo, curtainBoxMats);
          glassBand.scale.set(0.78, hScale * 0.72, 1.68);
          glassBand.position.set(ox, 0.28 + (0.44 * hScale) / 2, 0);
          group.add(glassBand);
        });
        crownHeight = 1.48;
      }

      // Mount Architectural Monument Sign on Dual Steel Stanchions for every campus (01–07)
      const pTex = createStationPlaqueTexture(
        station.id as StationPlaqueId,
        maxAniso
      );
      plaqueTextures.push(pTex);
      const pMat = new THREE.MeshStandardMaterial({
        map: pTex,
        roughness: 0.34,
        metalness: 0.45,
      });
      plaqueMaterials.push(pMat);

      for (const sx of [-0.26, 0.26]) {
        const leg = new THREE.Mesh(stanchionGeo, darkSteelMat);
        leg.position.set(sx, 0.29, 0.92);
        group.add(leg);
      }

      const plaqueStand = new THREE.Mesh(plaqueFrameGeo, brushedSteelMat);
      plaqueStand.position.set(0, 0.42, 0.92);
      plaqueStand.rotation.x = -0.18;
      plaqueStand.castShadow = !isSoftwareGl;
      group.add(plaqueStand);

      const plaqueFace = new THREE.Mesh(plaqueGeo, pMat);
      plaqueFace.position.set(0, 0.425, 0.945);
      plaqueFace.rotation.x = -0.18;
      plaqueFace.userData = { stationId: station.id, stationIndex: idx };
      group.add(plaqueFace);
      interactables.push(plaqueFace);

      // Clean Subtle Architectural Terrace Perimeter Ring
      const hMat = new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: idx === activeIndexRef.current ? 0.5 : 0.08,
        roughness: 0.3,
        metalness: 0.85,
      });
      haloMats.push(hMat);
      const halo = new THREE.Mesh(haloGeo, hMat);
      halo.position.y = 0.28;
      halo.userData = { stationId: station.id, stationIndex: idx };
      group.add(halo);
      halos.push(halo);
      interactables.push(halo);

      scene.add(group);
      pinAnchors.push(
        new THREE.Vector3(station.x, groundY + crownHeight + 0.08, station.z)
      );
    });

    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    let rafId = 0;
    let timeoutId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();
    let elapsedSim = 0;
    let lastHoverRayTime = 0;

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

    function syncProjectedPins() {
      const width = container?.clientWidth ?? 0;
      const height = container?.clientHeight ?? 0;
      if (width <= 0 || height <= 0) return;

      const isOverview = overviewModeRef.current;
      const activeIdx = activeIndexRef.current;
      const safePadX = isOverview ? 28 : 42;
      const safeTop = isOverview ? 44 : 44;
      const safeBottom = height - (isOverview ? 60 : 66);

      for (let i = 0; i < TIMELINE_MAP_STATIONS.length; i += 1) {
        const station = TIMELINE_MAP_STATIONS[i];
        const el = pinRefs.current[station.id];
        if (!el) continue;

        const isActive = i === activeIdx;

        // In close-up office showcase mode, hide distant background offices so they never float over the top edge
        if (!isOverview && !isActive) {
          const distToFocus = Math.hypot(
            station.x - _currentLook.x,
            station.z - _currentLook.z
          );
          if (distToFocus > 4.2) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            continue;
          }
        }

        _projVec.copy(pinAnchors[i]).project(camera);
        if (_projVec.z < -1 || _projVec.z > 1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        const rawPx = (_projVec.x * 0.5 + 0.5) * width;
        const rawPy = (-_projVec.y * 0.5 + 0.5) * height;

        // Keep the active station's pin cleanly framed inside the viewport even on tall buildings or short screens
        const px = isActive
          ? Math.max(safePadX, Math.min(width - safePadX, rawPx))
          : rawPx;
        const py = isActive
          ? Math.max(safeTop + 12, Math.min(safeBottom, rawPy))
          : rawPy;

        const hitsTopCornerHud =
          !isActive &&
          py < 74 &&
          (px < 230 || px > width - 230);

        const inBounds =
          isActive ||
          (!hitsTopCornerHud &&
            px >= safePadX &&
            px <= width - safePadX &&
            py >= safeTop &&
            py <= safeBottom);
        el.style.opacity = inBounds ? '1' : '0';
        el.style.pointerEvents = inBounds ? 'auto' : 'none';
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    }

    function updateSceneAndCheckSettled(dt: number): boolean {
      elapsedSim += dt;

      const vpW = Math.max(container?.clientWidth ?? 240, 240);
      const vpH = Math.max(container?.clientHeight ?? 200, 200);
      const responsiveFrame = computeResponsiveCameraFrame(
        vpW,
        vpH,
        overviewModeRef.current
      );
      if (Math.abs(camera.fov - responsiveFrame.fov) > 0.1) {
        camera.fov = responsiveFrame.fov;
        camera.updateProjectionMatrix();
      }

      let baseCam: { x: number; y: number; z: number };
      let baseLook: { x: number; y: number; z: number };
      let dwellFactor = 1;

      if (overviewModeRef.current) {
        const preset = getTimelineMapCameraPreset(0, true);
        baseCam = preset.cameraPos;
        baseLook = {
          x: preset.lookTarget.x,
          y: preset.lookTarget.y + responsiveFrame.lookYOffset,
          z: preset.lookTarget.z,
        };
        dwellFactor = 0.35;
      } else {
        const camState = interpolateTimelineMapCamera(scrollProgressRef.current);
        baseCam = camState.cameraPos;
        baseLook = {
          x: camState.lookTarget.x,
          y: camState.lookTarget.y + responsiveFrame.lookYOffset,
          z: camState.lookTarget.z,
        };
        dwellFactor = camState.dwellFactor;
      }

      const canShowcaseOrbit =
        autoOrbitRef.current &&
        !isDraggingRef.current &&
        !isSoftwareGl &&
        !prefersReducedMotion;
      const autoOrbitAngles = canShowcaseOrbit
        ? computeShowcaseAutoOrbit(elapsedSim, dwellFactor)
        : { yawRad: 0, pitchRad: 0, zoomScale: 1 };

      const combinedYaw = userYawRef.current + autoOrbitAngles.yawRad;
      const combinedPitch = userPitchRef.current + autoOrbitAngles.pitchRad;
      const combinedZoom =
        userZoomRef.current *
        autoOrbitAngles.zoomScale *
        responsiveFrame.distanceMultiplier;

      const orbitedCam = applyOrbitAndZoomOffset(
        baseCam,
        baseLook,
        combinedYaw,
        combinedPitch,
        combinedZoom
      );

      // Gentle cursor parallax layered over orbit + terrain collision safety floor
      const finalX = orbitedCam.x + pointerOffsetX * 0.22;
      const finalZ = orbitedCam.z;
      const minTerrainY = mapElevationAt(finalX, finalZ) + 0.52;
      const finalY = Math.max(
        minTerrainY,
        orbitedCam.y + pointerOffsetY * 0.1
      );

      _camTargetPos.set(finalX, finalY, finalZ);
      _lookTargetPos.set(baseLook.x, baseLook.y, baseLook.z);

      if (prefersReducedMotion || isSoftwareGl || isDraggingRef.current) {
        camera.position.copy(_camTargetPos);
        _currentLook.copy(_lookTargetPos);
      } else {
        const lambda = 7.4;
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
      camera.updateMatrixWorld();

      // Gentle flowing river normal ripple offset
      if (!prefersReducedMotion) {
        waterNormalMap.offset.y = (elapsedSim * 0.08) % 1;
        waterNormalMap.offset.x = Math.sin(elapsedSim * 0.35) * 0.04;
      }

      const idx = activeIndexRef.current;
      for (let i = 0; i < TIMELINE_MAP_STATIONS.length; i += 1) {
        const s = TIMELINE_MAP_STATIONS[i];
        const isFocused = i === idx;
        const isHovered = hoveredIdRef.current === s.id;
        haloMats[i].emissiveIntensity =
          isFocused || isHovered ? 0.62 : 0.08;
        halos[i].scale.setScalar(isFocused || isHovered ? 1.06 : 1.0);
      }

      for (let i = 0; i < kineticSpinners.length; i += 1) {
        kineticSpinners[i].rotation.z += dt * (i % 2 === 0 ? 0.55 : -0.45);
      }

      const camDist = camera.position.distanceTo(_camTargetPos);
      const lookDist = _currentLook.distanceTo(_lookTargetPos);
      const needsAmbientTick = !isSoftwareGl && !prefersReducedMotion;
      return camDist < 0.015 && lookDist < 0.015 && !needsAmbientTick;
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
      const inViewport = isContainerInViewport();
      if (hasRenderedInitialFrame && !inViewport) return;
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
          syncProjectedPins();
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
      const h = Math.max(container.clientHeight, 200);
      const rf = computeResponsiveCameraFrame(w, h, overviewModeRef.current);
      camera.fov = rf.fov;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };

    let dragStartX = 0;
    let dragStartY = 0;
    let dragLastX = 0;
    let dragLastY = 0;
    let dragMovedDist = 0;
    let suppressNextClick = false;
    let activePointerId: number | null = null;
    let activePointerType = 'mouse';
    let touchOrbitLocked = false;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      activePointerId = event.pointerId;
      activePointerType = event.pointerType;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      dragLastX = event.clientX;
      dragLastY = event.clientY;
      dragMovedDist = 0;
      touchOrbitLocked = false;

      if (event.pointerType === 'mouse') {
        isDraggingRef.current = true;
        renderer.domElement.style.cursor = 'grabbing';
        try {
          renderer.domElement.setPointerCapture(event.pointerId);
        } catch {
          // Ignore capture failure on synthetic events
        }
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();

      if (activePointerId === event.pointerId) {
        const totalDx = event.clientX - dragStartX;
        const totalDy = event.clientY - dragStartY;
        const dx = event.clientX - dragLastX;
        const dy = event.clientY - dragLastY;
        dragLastX = event.clientX;
        dragLastY = event.clientY;
        dragMovedDist = Math.hypot(totalDx, totalDy);

        // On touch screens, allow vertical swipes to scroll the page smoothly; only orbit on clear horizontal swipes
        if (activePointerType !== 'mouse') {
          if (!touchOrbitLocked) {
            if (dragMovedDist < 10) return;
            if (Math.abs(totalDx) > Math.abs(totalDy) * 1.2) {
              touchOrbitLocked = true;
              isDraggingRef.current = true;
            } else {
              // Vertical scroll gesture — release pointer tracking immediately
              activePointerId = null;
              isDraggingRef.current = false;
              return;
            }
          }
          userYawRef.current -= (dx / Math.max(rect.width, 280)) * 3.2;
          suppressNextClick = true;
          setHasCustomOrbit(true);
          requestRender();
          return;
        }

        if (isDraggingRef.current) {
          userYawRef.current -= (dx / Math.max(rect.width, 320)) * 3.6;
          userPitchRef.current = Math.max(
            -0.58,
            Math.min(
              0.62,
              userPitchRef.current - (dy / Math.max(rect.height, 260)) * 2.2
            )
          );
          if (dragMovedDist > 6) {
            suppressNextClick = true;
            setHasCustomOrbit(true);
          }
          requestRender();
          return;
        }
      }

      if (
        event.pointerType !== 'mouse' ||
        isSoftwareGl ||
        prefersReducedMotion
      ) {
        return;
      }
      pointerOffsetX =
        ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 1.0;
      pointerOffsetY =
        ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * -0.6;

      const now = performance.now();
      if (now - lastHoverRayTime > 65) {
        lastHoverRayTime = now;
        _pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        _pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.setFromCamera(_pointerNdc, camera);
        const hits = _raycaster.intersectObjects(interactables, false);
        const hitId =
          hits.length > 0 &&
          typeof hits[0].object.userData?.stationId === 'string'
            ? (hits[0].object.userData.stationId as string)
            : null;
        if (hitId !== hoveredIdRef.current) {
          setHoveredId(hitId);
        }
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      }
      requestRender();
    };

    const endDrag = (event: PointerEvent) => {
      if (activePointerId !== event.pointerId) return;
      isDraggingRef.current = false;
      touchOrbitLocked = false;
      activePointerId = null;
      renderer.domElement.style.cursor = 'grab';
      try {
        if (renderer.domElement.hasPointerCapture(event.pointerId)) {
          renderer.domElement.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore release error
      }
      requestRender();
    };

    const handlePointerLeave = () => {
      pointerOffsetX = 0;
      pointerOffsetY = 0;
      setHoveredId(null);
      requestRender();
    };

    const handleWheel = (event: WheelEvent) => {
      // Pinch-to-zoom (ctrlKey) or Alt/Meta+wheel zooms the 3D scene while leaving regular scroll to traverse offices
      if (!event.ctrlKey && !event.metaKey && !event.altKey) return;
      event.preventDefault();
      const zoomDelta = Math.sign(event.deltaY) * 0.1;
      userZoomRef.current = Math.max(
        0.54,
        Math.min(2.05, Number((userZoomRef.current + zoomDelta).toFixed(3)))
      );
      setHasCustomOrbit(
        Math.abs(userYawRef.current) > 0.02 ||
          Math.abs(userPitchRef.current) > 0.02 ||
          Math.abs(userZoomRef.current - 1) > 0.02
      );
      requestRender();
    };

    const handleClick = (event: MouseEvent) => {
      if (suppressNextClick) {
        suppressNextClick = false;
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData?.stationIndex;
        const hitStationId = hits[0].object.userData?.stationId;
        if (typeof hitStationId === 'string') {
          setOverviewMode(false);
          onSelectStationRef.current(hitStationId);
          setDrawerOpen(true);
          if (typeof hitIdx === 'number') {
            onJumpToIndexRef.current(hitIdx);
          }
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
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', endDrag);
    renderer.domElement.addEventListener('pointercancel', endDrag);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('wheel', handleWheel, { passive: false });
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
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', endDrag);
      renderer.domElement.removeEventListener('pointercancel', endDrag);
      renderer.domElement.removeEventListener(
        'pointerleave',
        handlePointerLeave
      );
      renderer.domElement.removeEventListener('wheel', handleWheel);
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
      riverGeo.dispose();
      waterMat.dispose();
      waterNormalMap.dispose();
      roadGeo.dispose();
      roadMat.dispose();
      roadMaps.albedoMap.dispose();
      roadMaps.normalMap.dispose();
      concreteMaps.albedoMap.dispose();
      concreteMaps.normalMap.dispose();
      concreteMat.dispose();
      steelArchMat.dispose();
      bridgeBeamGeo.dispose();
      parapetGeo.dispose();
      pierGeo.dispose();
      archGeo.dispose();
      hangerGeo.dispose();
      bollardPostGeo.dispose();
      bollardLensGeo.dispose();
      bollardMetalMat.dispose();
      bollardGlowMat.dispose();
      rockGeo.dispose();
      rockMat.dispose();
      rockMaps.albedoMap.dispose();
      rockMaps.normalMap.dispose();
      trunkGeo.dispose();
      branchGeo.dispose();
      canopyGeo.dispose();
      foliageTex.dispose();
      barkMat.dispose();
      foliageMat.dispose();
      grassGeo.dispose();
      grassTex.dispose();
      grassMat.dispose();
      plinthGeo.dispose();
      plazaMat.dispose();
      plazaMaps.albedoMap.dispose();
      plazaMaps.normalMap.dispose();
      blockGeo.dispose();
      flatCanopyGeo.dispose();
      siloGeo.dispose();
      collarGeo.dispose();
      domeGeo.dispose();
      haloGeo.dispose();
      gyroGeo.dispose();
      shadowDiscGeo.dispose();
      plaqueGeo.dispose();
      plaqueFrameGeo.dispose();
      stanchionGeo.dispose();
      warmCurtainMaps.albedoMap.dispose();
      warmCurtainMaps.emissiveMap.dispose();
      warmCurtainMaps.normalMap.dispose();
      warmCurtainMaps.roughnessMap.dispose();
      coolCurtainMaps.albedoMap.dispose();
      coolCurtainMaps.emissiveMap.dispose();
      coolCurtainMaps.normalMap.dispose();
      coolCurtainMaps.roughnessMap.dispose();
      concreteWallWarmMat.dispose();
      concreteWallCoolMat.dispose();
      bronzeTrimMat.dispose();
      brushedSteelMat.dispose();
      darkSteelMat.dispose();
      warmOfficeFacadeMat.dispose();
      coolOfficeFacadeMat.dispose();
      warmInteriorMat.dispose();
      coolInteriorMat.dispose();
      shadowDiscMat.dispose();
      plaqueTextures.forEach((t) => t.dispose());
      plaqueMaterials.forEach((m) => m.dispose());
      haloMats.forEach((m) => m.dispose());
      pipeExtraGeos.forEach((g) => g.dispose());
      envTarget?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentStation =
    TIMELINE_MAP_STATIONS[activeIndex] ?? TIMELINE_MAP_STATIONS[0];
  const hoveredStation = hoveredId
    ? TIMELINE_MAP_STATIONS.find((s) => s.id === hoveredId) ?? null
    : null;

  const getStationPayload = (station: TimelineMapStation) => {
    const exp = station.experienceId
      ? experiences.find((e) => e.id === station.experienceId)
      : undefined;
    const proj = station.projectId
      ? projects.find((p) => p.id === station.projectId)
      : undefined;
    const essays = proj ? getArticlesForProject(proj.id) : [];

    return {
      title: exp?.organization ?? proj?.title ?? station.title,
      shortTitle: station.title,
      roleOrCategory: exp?.role ?? proj?.category ?? station.subtitle,
      period: exp?.period ?? proj?.timeframe ?? station.timeframe,
      summary: exp?.summary ?? proj?.summary ?? station.subtitle,
      technologies: exp?.technologies ?? proj?.technologies ?? [],
      highlights:
        exp?.individualContributions ?? proj?.resultsOrMilestones ?? [],
      project: proj,
      essays,
    };
  };

  const activePayload = getStationPayload(currentStation);
  const hoveredPayload = hoveredStation
    ? getStationPayload(hoveredStation)
    : null;

  const handlePinClick = (station: TimelineMapStation) => {
    setOverviewMode(false);
    onSelectStation(station.id);
    setDrawerOpen(true);
    onJumpToStationIndex(station.index);
  };

  const stepStation = (delta: number) => {
    const nextIdx = workflowStepIndex(
      activeIndex,
      delta,
      TIMELINE_MAP_STATIONS.length
    );
    const target = TIMELINE_MAP_STATIONS[nextIdx];
    if (target) {
      setOverviewMode(false);
      onSelectStation(target.id);
      onJumpToStationIndex(nextIdx);
    }
  };

  return (
    <div
      data-testid="experience-workflow-3d"
      data-active-station={currentStation.id}
      data-scroll-progress={scrollProgress.toFixed(3)}
      className="relative h-full w-full overflow-hidden bg-[#161D29] text-[#F4F1EA]"
    >
      {/* Full-Viewport Realistic 3D Map */}
      {webglUnavailable ? (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#141920] px-6 text-center">
          <div className="mb-3">
            {renderMapStationIcon(currentStation.id, 'h-7 w-7 text-[#E08A3C]')}
          </div>
          <p className="font-mono text-xs text-[#E08A3C]">
            {currentStation.code} / {String(TIMELINE_MAP_STATIONS.length).padStart(2, '0')} · {currentStation.title}
          </p>
          <p className="mt-2 font-editorial text-2xl text-[#F4F1EA]">
            {activePayload.title}
          </p>
          <p className="mt-2 max-w-sm text-sm text-[#B6BDC8]">
            {activePayload.summary}
          </p>
        </div>
      ) : (
        <div
          ref={mountRef}
          aria-label={`Scroll-driven 3D experience and projects map focused on ${currentStation.title}`}
          className="h-full w-full"
        />
      )}

      {/* Minimal 3D-Projected Pins with Company Logos */}
      {!webglUnavailable && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {TIMELINE_MAP_STATIONS.map((station) => {
            const isSelected = station.id === currentStation.id && !overviewMode;
            const isHovered = hoveredId === station.id;
            const isBlueprint = station.kind === 'blueprint';

            return (
              <button
                key={station.id}
                ref={(el) => {
                  pinRefs.current[station.id] = el;
                }}
                type="button"
                data-testid={`map-pin-${station.id}`}
                aria-label={`${station.code} ${station.title}`}
                onMouseEnter={() => setHoveredId(station.id)}
                onMouseLeave={() =>
                  setHoveredId((prev) => (prev === station.id ? null : prev))
                }
                onFocus={() => setHoveredId(station.id)}
                onBlur={() =>
                  setHoveredId((prev) => (prev === station.id ? null : prev))
                }
                onClick={() => handlePinClick(station)}
                className={`pointer-events-auto absolute left-0 top-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] opacity-0 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#E08A3C] sm:text-[11px] ${
                  isSelected || isHovered
                    ? isBlueprint
                      ? 'z-20 border-[#56B4E9]/70 bg-[#0B111A]/82 text-[#E5F4FF]'
                      : 'z-20 border-[#E08A3C]/75 bg-[#120F0B]/84 text-[#F4F1EA]'
                    : 'z-10 border-white/15 bg-[#0B0F15]/62 text-[#D6D9DF] hover:border-white/35 hover:text-[#F4F1EA]'
                }`}
              >
                {renderMapStationIcon(station.id, 'h-3.5 w-3.5 shrink-0')}
                <span>{station.title}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Whisper-Quiet Top Wayfinder & Compact Mobile Camera Rail */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-start justify-between gap-2 sm:inset-x-4 sm:top-3.5">
        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-expanded={drawerOpen}
          aria-label={`Inspect ${activePayload.shortTitle} details`}
          className="pointer-events-auto inline-flex max-w-[calc(100%-3.25rem)] items-center gap-1.5 rounded-full border border-white/12 bg-[#0B0F15]/68 px-3 py-1.5 font-mono text-[11px] text-[#E5DFD2] transition-colors hover:border-[#E08A3C]/70 sm:max-w-none sm:gap-2 sm:py-1"
        >
          <span className="shrink-0 tabular-nums text-[#E08A3C]">
            {currentStation.code} / {String(TIMELINE_MAP_STATIONS.length).padStart(2, '0')}
          </span>
          <span className="text-white/35">·</span>
          <span className="truncate">{activePayload.shortTitle}</span>
        </button>

        {/* Desktop subtle gesture hint */}
        <span className="hidden rounded-full border border-white/8 bg-[#0B0F15]/48 px-2.5 py-1 font-mono text-[10px] text-[#9EA6B2] md:inline-block">
          Drag to orbit · Scroll to travel
        </span>

        {/* Mobile compact vertical orbit/zoom rail (keeps bottom dock 100% overflow-free on phones) */}
        <div
          aria-label="Mobile camera zoom and orbit controls"
          className="pointer-events-auto flex flex-col items-center gap-1 rounded-full border border-white/12 bg-[#0B0F15]/74 p-1 sm:hidden"
        >
          <button
            type="button"
            onClick={() => adjustZoom(-0.18)}
            aria-label="Zoom in on office"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#C8CDD6] active:text-[#E08A3C]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(0.18)}
            aria-label="Zoom out"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#C8CDD6] active:text-[#E08A3C]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAutoOrbit((prev) => !prev)}
            aria-label={autoOrbit ? 'Pause automatic office pan' : 'Resume automatic office pan'}
            aria-pressed={autoOrbit}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${
              autoOrbit ? 'text-[#E08A3C]' : 'text-[#8D95A2]'
            }`}
          >
            <Orbit className="h-3.5 w-3.5" />
          </button>
          {hasCustomOrbit && (
            <button
              type="button"
              onClick={resetCameraOrbit}
              aria-label="Reset camera angle and zoom"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#E5DFD2]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Minimalist Single-Line Hover Cue */}
      {hoveredStation && hoveredPayload && !drawerOpen && (
        <div
          data-testid="map-hover-card"
          className="pointer-events-none absolute bottom-16 left-1/2 z-30 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-2 overflow-hidden rounded-full border border-white/12 bg-[#0B0F15]/78 px-3.5 py-1.5 font-mono text-[11px] text-[#E5DFD2]"
        >
          {renderMapStationIcon(hoveredStation.id, 'h-3.5 w-3.5 shrink-0')}
          <span className="truncate font-medium text-[#F4F1EA]">
            {hoveredPayload.title}
          </span>
          <span className="hidden shrink-0 text-white/25 sm:inline">·</span>
          <span className="hidden truncate text-[#9EA6B2] sm:inline">
            {hoveredPayload.roleOrCategory}
          </span>
        </div>
      )}

      {/* Minimalist Click Detail Sheet */}
      {drawerOpen && (
        <div
          data-testid="map-detail-drawer"
          role="region"
          aria-label={`${activePayload.title} station details`}
          className="absolute inset-x-3 bottom-14 z-30 max-h-[58%] overflow-y-auto rounded-sm border border-white/14 bg-[#0B0F15]/94 p-4 text-[#F4F1EA] sm:inset-x-auto sm:bottom-16 sm:right-5 sm:max-h-[calc(100%-5.5rem)] sm:w-[392px] sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-start gap-2.5">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-white/12 bg-white/5">
                {renderMapStationIcon(currentStation.id, 'h-4 w-4')}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="break-words font-editorial text-lg font-medium leading-snug text-[#F4F1EA]">
                  {activePayload.title}
                </h3>
                <p className="mt-0.5 break-words font-mono text-[10px] leading-relaxed text-[#9EA6B2]">
                  {activePayload.roleOrCategory} · {activePayload.period}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close station details drawer"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-[#9EA6B2] transition-colors hover:text-[#F4F1EA]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#D0D5DD]">
            {activePayload.summary}
          </p>

          {activePayload.highlights.length > 0 && (
            <ul className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5 text-[11px] leading-relaxed text-[#B6BDC8]">
              {activePayload.highlights.slice(0, 2).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-[#E08A3C]">—</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-3 border-t border-white/10 pt-2.5 font-mono text-[10px] leading-relaxed text-[#9EA6B2]">
            {activePayload.technologies.slice(0, 6).join(' · ')}
          </p>

          {(activePayload.project || activePayload.essays.length > 0) && (
            <div className="mt-3 flex items-center gap-4 pt-0.5">
              {activePayload.project && (
                <button
                  type="button"
                  onClick={() => onSelectProject(activePayload.project!)}
                  className="inline-flex min-h-[36px] items-center gap-1 font-mono text-[11px] text-[#E08A3C] transition-colors hover:text-[#F4F1EA]"
                >
                  <span>Case Study</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}

              {activePayload.essays.slice(0, 1).map((essay) => (
                <button
                  key={essay.slug}
                  type="button"
                  onClick={() => onNavigateJournalSlug(essay.slug)}
                  className="inline-flex min-h-[36px] items-center gap-1 font-mono text-[11px] text-[#B6BDC8] transition-colors hover:text-[#F4F1EA]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Essay</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Subtle Minimalist Bottom Route Scrubber (Overflow-Free on Mobile, Tablet & Desktop) */}
      <div className="pointer-events-none absolute inset-x-2 bottom-3 z-20 flex justify-center sm:inset-x-4 sm:bottom-4">
        <div
          data-testid="map-route-dock"
          className="pointer-events-auto inline-flex max-w-full items-center gap-1 rounded-full border border-white/12 bg-[#0B0F15]/74 px-2 py-1 sm:gap-1.5 sm:px-2.5"
        >
          <button
            type="button"
            onClick={() => stepStation(-1)}
            aria-label="Previous stop on 3D map"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#9EA6B2] transition-colors hover:text-[#F4F1EA] sm:h-6 sm:w-6"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <div
            aria-label="Jump to milestone along 3D route"
            className="flex items-center gap-0.5 px-0.5 sm:gap-1 sm:px-1"
          >
            {TIMELINE_MAP_STATIONS.map((station) => {
              const isCurrent = station.id === currentStation.id;
              const isBp = station.kind === 'blueprint';
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => {
                    setOverviewMode(false);
                    onSelectStation(station.id);
                    onJumpToStationIndex(station.index);
                  }}
                  title={`${station.code} ${station.title}`}
                  aria-label={`Jump to ${station.code} ${station.title}`}
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all sm:h-6 sm:w-auto sm:px-1.5 ${
                    isCurrent
                      ? isBp
                        ? 'bg-[#56B4E9]/22 text-[#E5F4FF]'
                        : 'bg-[#E08A3C]/22 text-[#F4F1EA]'
                      : 'text-[#8D95A2] hover:text-[#F4F1EA]'
                  }`}
                >
                  {renderMapStationIcon(station.id, 'h-3.5 w-3.5')}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => stepStation(1)}
            aria-label="Next stop on 3D map"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#9EA6B2] transition-colors hover:text-[#F4F1EA] sm:h-6 sm:w-6"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <span
            className="mx-0.5 hidden h-3.5 w-px bg-white/12 sm:inline-block"
            aria-hidden="true"
          />

          <div
            className="hidden items-center gap-0.5 sm:flex"
            aria-label="Camera orbit and zoom controls"
          >
            <button
              type="button"
              onClick={() => adjustZoom(-0.18)}
              aria-label="Zoom in on office"
              title="Zoom in"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#9EA6B2] transition-colors hover:text-[#F4F1EA]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => adjustZoom(0.18)}
              aria-label="Zoom out"
              title="Zoom out"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#9EA6B2] transition-colors hover:text-[#F4F1EA]"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setAutoOrbit((prev) => !prev)}
              aria-label={autoOrbit ? 'Pause automatic office pan' : 'Resume automatic office pan'}
              aria-pressed={autoOrbit}
              title={autoOrbit ? 'Auto-pan on' : 'Auto-pan paused'}
              className={`inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                autoOrbit
                  ? 'text-[#E08A3C]'
                  : 'text-[#8D95A2] hover:text-[#F4F1EA]'
              }`}
            >
              <Orbit className="h-3.5 w-3.5" />
            </button>

            {hasCustomOrbit && (
              <button
                type="button"
                onClick={resetCameraOrbit}
                aria-label="Reset camera angle and zoom"
                title="Reset camera angle"
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#E5DFD2] transition-colors hover:text-[#E08A3C]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <span className="mx-0.5 h-3.5 w-px bg-white/12" aria-hidden="true" />

          <button
            type="button"
            onClick={() => {
              resetCameraOrbit();
              setOverviewMode((prev) => !prev);
            }}
            aria-label={overviewMode ? 'Follow scroll camera' : 'Overview full map'}
            className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-1.5 font-mono text-[10px] transition-colors sm:h-6 sm:px-2 ${
              overviewMode
                ? 'text-[#E08A3C]'
                : 'text-[#B6BDC8] hover:text-[#F4F1EA]'
            }`}
          >
            <Maximize2 className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
            <span className="hidden sm:inline">
              {overviewMode ? 'Follow' : 'Overview'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
