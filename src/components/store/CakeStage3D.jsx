'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import styles from './CakeStage3D.module.css';

const SLICE_COUNT = 6;
const SLICE_ANGLE = (Math.PI * 2) / SLICE_COUNT;

function createCanvasTexture(size, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createSpongeTexture() {
  const colorMap = createCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#381e14';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 3600; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 0.6 + Math.random() * 2.1;
      const dark = Math.random() > 0.45;
      ctx.fillStyle = dark ? 'rgba(22, 10, 6, 0.65)' : 'rgba(84, 48, 33, 0.38)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const bumpMap = createCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#999999';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 3800; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 0.7 + Math.random() * 2.2;
      ctx.fillStyle = Math.random() > 0.3 ? 'rgba(30,30,30,0.6)' : 'rgba(225,225,225,0.35)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  colorMap.colorSpace = THREE.SRGBColorSpace;
  return { colorMap, bumpMap };
}

function createCreamTexture() {
  const colorMap = createCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#f5ead9';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 0.4 + Math.random() * 1.1;
      ctx.fillStyle = Math.random() > 0.88 ? 'rgba(55, 36, 22, 0.35)' : 'rgba(255, 252, 246, 0.45)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  colorMap.colorSpace = THREE.SRGBColorSpace;
  return colorMap;
}

function createGanacheBumpTexture() {
  return createCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 45; i++) {
      const y = (i / 45) * s;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(160,160,160,0.22)' : 'rgba(95,95,95,0.22)';
      ctx.lineWidth = 2 + Math.random() * 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(s * 0.33, y + 6, s * 0.66, y - 6, s, y);
      ctx.stroke();
    }
  });
}

function createMarbleTexture() {
  const tex = createCanvasTexture(512, (ctx, s) => {
    ctx.fillStyle = '#0e0f14';
    ctx.fillRect(0, 0, s, s);
    for (let v = 0; v < 18; v++) {
      ctx.strokeStyle = v % 3 === 0 ? 'rgba(174, 147, 87, 0.16)' : 'rgba(226, 227, 233, 0.08)';
      ctx.lineWidth = 0.8 + Math.random() * 1.6;
      ctx.beginPath();
      let x = Math.random() * s;
      let y = Math.random() * s;
      ctx.moveTo(x, y);
      for (let step = 0; step < 6; step++) {
        x += (Math.random() - 0.5) * 140;
        y += (Math.random() - 0.5) * 140;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWedgeGeometry(radius, height, startAngle, arcAngle, innerRadius = 0.018, bevel = true) {
  const shape = new THREE.Shape();
  const segments = 24;

  shape.moveTo(Math.cos(startAngle) * innerRadius, Math.sin(startAngle) * innerRadius);
  for (let i = 0; i <= segments; i++) {
    const a = startAngle + (arcAngle * i) / segments;
    shape.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
  }
  shape.lineTo(
    Math.cos(startAngle + arcAngle) * innerRadius,
    Math.sin(startAngle + arcAngle) * innerRadius
  );
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: bevel,
    bevelThickness: bevel ? 0.012 : 0,
    bevelSize: bevel ? 0.01 : 0,
    bevelSegments: bevel ? 3 : 1,
    curveSegments: 24,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createOuterArcShellGeometry(radius, height, startAngle, arcAngle) {
  const geo = new THREE.CylinderGeometry(
    radius,
    radius,
    height,
    28,
    1,
    true,
    startAngle,
    arcAngle
  );
  geo.rotateY(Math.PI / 2);
  return geo;
}

function createStrawberryGeometry() {
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.055, 0.015),
    new THREE.Vector2(0.088, 0.065),
    new THREE.Vector2(0.082, 0.125),
    new THREE.Vector2(0.048, 0.185),
    new THREE.Vector2(0.014, 0.22),
    new THREE.Vector2(0.001, 0.23),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

function createChocolateCurlGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0, -0.04),
    new THREE.Vector3(-0.03, 0.06, 0.02),
    new THREE.Vector3(0.03, 0.08, -0.02),
    new THREE.Vector3(0.08, 0.03, 0.05),
  ]);
  return new THREE.TubeGeometry(curve, 18, 0.016, 8, false);
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export default function CakeStage3D() {
  const mountRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    let scene;
    let camera;
    let pmrem;
    let envTarget;
    let rafId;
    const textures = [];

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 540;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();

    pmrem = new THREE.PMREMGenerator(renderer);
    envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0, 2.8, 5.75);
    camera.lookAt(0, 0.48, 0);

    // إضاءة استوديو احترافية منخفضة التشبع
    const ambient = new THREE.AmbientLight(0xfff0cc, 0.25);
    scene.add(ambient);

    const keyLight = new THREE.SpotLight(0xfff0cc, 42, 24, Math.PI / 4, 0.52, 1.35);
    keyLight.position.set(3.8, 5.8, 4.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe2e3e9, 1.7);
    rimLight.position.set(-4.5, 3.4, -3.6);
    scene.add(rimLight);

    const chocolateGlowLight = new THREE.PointLight(0xcd8939, 0.9, 10);
    chocolateGlowLight.position.set(0, 2.1, 2.4);
    scene.add(chocolateGlowLight);

    const stageGroup = new THREE.Group();
    stageGroup.position.y = -0.06;
    scene.add(stageGroup);

    // توليد الخامات الواقعية
    const spongeTex = createSpongeTexture();
    const creamTex = createCreamTexture();
    const ganacheBump = createGanacheBumpTexture();
    const marbleTex = createMarbleTexture();
    textures.push(spongeTex.colorMap, spongeTex.bumpMap, creamTex, ganacheBump, marbleTex);

    const standMetalMat = new THREE.MeshStandardMaterial({
      color: 0x16171d,
      metalness: 0.9,
      roughness: 0.22,
    });

    const goldRimMat = new THREE.MeshStandardMaterial({
      color: 0xae9357,
      metalness: 0.95,
      roughness: 0.18,
      emissive: new THREE.Color(0xae9357),
      emissiveIntensity: 0.05,
    });

    const marblePlateMat = new THREE.MeshPhysicalMaterial({
      map: marbleTex,
      roughness: 0.14,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 0.96,
    });

    const spongeMat = new THREE.MeshStandardMaterial({
      map: spongeTex.colorMap,
      bumpMap: spongeTex.bumpMap,
      bumpScale: 0.035,
      roughness: 0.88,
      metalness: 0.02,
    });

    const creamMat = new THREE.MeshStandardMaterial({
      map: creamTex,
      bumpMap: creamTex,
      bumpScale: 0.012,
      roughness: 0.44,
      metalness: 0.02,
    });

    const pralineMat = new THREE.MeshStandardMaterial({
      color: 0x734a2c,
      roughness: 0.55,
      metalness: 0.05,
    });

    const ganacheMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a0c06,
      bumpMap: ganacheBump,
      bumpScale: 0.008,
      roughness: 0.15,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0,
      emissive: new THREE.Color(0x3f190b),
      emissiveIntensity: 0.08,
    });

    const glossySauceMat = new THREE.MeshPhysicalMaterial({
      color: 0x261007,
      bumpMap: ganacheBump,
      bumpScale: 0.006,
      roughness: 0.08,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      reflectivity: 1.0,
      emissive: new THREE.Color(0x5a230e),
      emissiveIntensity: 0.18,
    });

    const strawberryMat = new THREE.MeshPhysicalMaterial({
      color: 0x7a0f1f,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
    });

    const mintLeafMat = new THREE.MeshStandardMaterial({
      color: 0x274734,
      roughness: 0.5,
    });

    // 1. الستاند الرخامي والمعدني الفاخر
    const lathePoints = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.88, 0),
      new THREE.Vector2(0.83, 0.08),
      new THREE.Vector2(0.32, 0.22),
      new THREE.Vector2(0.18, 0.56),
      new THREE.Vector2(0.24, 0.88),
      new THREE.Vector2(0.56, 0.98),
      new THREE.Vector2(0.01, 0.98),
    ];
    const pedestal = new THREE.Mesh(
      new THREE.LatheGeometry(lathePoints, 48),
      standMetalMat
    );
    pedestal.position.y = -1.005;
    pedestal.receiveShadow = true;
    stageGroup.add(pedestal);

    const baseGoldRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.86, 0.016, 16, 64),
      goldRimMat
    );
    baseGoldRing.rotation.x = Math.PI / 2;
    baseGoldRing.position.y = -0.965;
    stageGroup.add(baseGoldRing);

    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.68, 1.6, 0.09, 64),
      marblePlateMat
    );
    plate.position.y = 0.02;
    plate.receiveShadow = true;
    stageGroup.add(plate);

    const plateGoldRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.68, 0.018, 16, 80),
      goldRimMat
    );
    plateGoldRim.rotation.x = Math.PI / 2;
    plateGoldRim.position.y = 0.052;
    stageGroup.add(plateGoldRim);

    const goldBoard = new THREE.Mesh(
      new THREE.CylinderGeometry(1.29, 1.29, 0.016, 64),
      goldRimMat
    );
    goldBoard.position.y = 0.075;
    stageGroup.add(goldBoard);

    // 2. بناء التورتة من 6 شرائح منفصلة بطبقات غنية وتفاصيل عضوية
    const cakeGroup = new THREE.Group();
    cakeGroup.position.y = 0.098;
    stageGroup.add(cakeGroup);

    const slices = [];
    const drips = [];
    const cakeRadius = 1.24;

    const strawberryGeo = createStrawberryGeometry();
    const curlGeo = createChocolateCurlGeometry();
    const mintGeo = new THREE.SphereGeometry(0.045, 10, 8);
    mintGeo.scale(1.2, 0.16, 0.55);

    for (let i = 0; i < SLICE_COUNT; i++) {
      const startA = i * SLICE_ANGLE + 0.012;
      const arcA = SLICE_ANGLE - 0.024;
      const midA = startA + arcA / 2;

      const sliceGroup = new THREE.Group();
      sliceGroup.userData = {
        index: i,
        eaten: false,
        eatProgress: 0,
        respawnProgress: 1,
        midAngle: midA,
      };

      // طبقات داخلية واقعية: سبونج شوكولاتة + كريمة فانيليا + برالين مقرمش
      const layerSpecs = [
        { y: 0.0, h: 0.23, mat: spongeMat },
        { y: 0.24, h: 0.1, mat: creamMat },
        { y: 0.35, h: 0.04, mat: pralineMat },
        { y: 0.4, h: 0.24, mat: spongeMat },
        { y: 0.65, h: 0.1, mat: creamMat },
        { y: 0.76, h: 0.22, mat: spongeMat },
      ];

      for (const layer of layerSpecs) {
        const wedgeGeo = createWedgeGeometry(cakeRadius - 0.025, layer.h, startA, arcA, 0.022, true);
        const wedge = new THREE.Mesh(wedgeGeo, layer.mat);
        wedge.position.y = layer.y;
        wedge.castShadow = true;
        wedge.receiveShadow = true;
        sliceGroup.add(wedge);
      }

      // تاج الجاناش المموج في الأعلى
      const topGlazeGeo = createWedgeGeometry(cakeRadius + 0.018, 0.055, startA, arcA, 0.018, true);
      const topGlaze = new THREE.Mesh(topGlazeGeo, glossySauceMat);
      topGlaze.position.y = 0.99;
      topGlaze.castShadow = true;
      sliceGroup.add(topGlaze);

      // الغلاف الجانبي المقوس بالجاناش اللامع (بنفس زاوية startA..startA+arcA الدقيقة)
      const wallShellGeo = createOuterArcShellGeometry(cakeRadius, 1.02, startA, arcA);
      const wallShell = new THREE.Mesh(wallShellGeo, ganacheMat);
      wallShell.position.y = 0.51;
      wallShell.castShadow = true;
      sliceGroup.add(wallShell);

      // 3 قطرات صوص متدلية متفاوتة الطول (تنساب وتلمع عند Hover)
      const dripPositions = [0.22, 0.5, 0.8];
      const dripLengths = [0.36, 0.22, 0.31];
      for (let d = 0; d < dripPositions.length; d++) {
        const dripAngle = startA + arcA * dripPositions[d];
        const dripHeight = dripLengths[d];
        const dripPivot = new THREE.Group();
        dripPivot.position.set(
          Math.cos(dripAngle) * (cakeRadius + 0.012),
          1.0,
          -Math.sin(dripAngle) * (cakeRadius + 0.012)
        );

        const dripStem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.036, 0.025, dripHeight, 12),
          glossySauceMat
        );
        dripStem.position.y = -dripHeight / 2;
        dripPivot.add(dripStem);

        const dripDrop = new THREE.Mesh(
          new THREE.SphereGeometry(0.036, 12, 12),
          glossySauceMat
        );
        dripDrop.position.y = -dripHeight;
        dripPivot.add(dripDrop);

        drips.push({ pivot: dripPivot });
        sliceGroup.add(dripPivot);
      }

      // حبة فراولة مغطاة جزئياً بالشوكولاتة + ورقتا نعناع
      const berryGroup = new THREE.Group();
      berryGroup.position.set(
        Math.cos(midA) * 0.78,
        1.05,
        -Math.sin(midA) * 0.78
      );
      berryGroup.rotation.set(0.18, midA, -0.15);

      const berryMesh = new THREE.Mesh(strawberryGeo, strawberryMat);
      berryMesh.castShadow = true;
      berryGroup.add(berryMesh);

      const dipCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.088, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
        glossySauceMat
      );
      dipCap.position.y = 0.065;
      berryGroup.add(dipCap);

      const leaf1 = new THREE.Mesh(mintGeo, mintLeafMat);
      leaf1.position.set(0.03, 0.22, 0.01);
      leaf1.rotation.set(0.2, 0.4, -0.35);
      berryGroup.add(leaf1);

      const leaf2 = new THREE.Mesh(mintGeo, mintLeafMat);
      leaf2.position.set(-0.03, 0.22, -0.01);
      leaf2.rotation.set(-0.2, -0.3, 0.35);
      berryGroup.add(leaf2);

      sliceGroup.add(berryGroup);

      // لفة شوكولاتة فنية + رقاقة ذهب قابلة للأكل
      const curl = new THREE.Mesh(curlGeo, ganacheMat);
      curl.position.set(
        Math.cos(midA - 0.16) * 0.48,
        1.07,
        -Math.sin(midA - 0.16) * 0.48
      );
      curl.rotation.y = midA;
      sliceGroup.add(curl);

      const goldFlake = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.052, 0),
        goldRimMat
      );
      goldFlake.scale.set(1.3, 0.18, 0.9);
      goldFlake.position.set(
        Math.cos(midA + 0.15) * 0.55,
        1.06,
        -Math.sin(midA + 0.15) * 0.55
      );
      goldFlake.rotation.set(0.25, midA, 0.35);
      sliceGroup.add(goldFlake);

      slices.push(sliceGroup);
      cakeGroup.add(sliceGroup);
    }

    // 3. نظام جزيئات فتات الكيك + هالة السحر الذهبية عند إعادة الظهور
    const crumbs = [];
    const crumbGeo = new THREE.DodecahedronGeometry(0.03, 0);

    function spawnCrumbs(midAngle) {
      const originX = Math.cos(midAngle) * 0.65;
      const originZ = -Math.sin(midAngle) * 0.65;
      for (let c = 0; c < 16; c++) {
        const mesh = new THREE.Mesh(
          crumbGeo,
          c % 3 === 0 ? goldRimMat : spongeMat
        );
        mesh.position.set(
          originX + (Math.random() - 0.5) * 0.45,
          0.6 + Math.random() * 0.5,
          originZ + (Math.random() - 0.5) * 0.45
        );
        cakeGroup.add(mesh);
        crumbs.push({
          mesh,
          vx: (Math.random() - 0.5) * 0.045,
          vy: 0.02 + Math.random() * 0.035,
          vz: (Math.random() - 0.5) * 0.045,
          life: 1,
        });
      }
    }

    // جسيمات دوامة السحر الذهبية (Magic Respawn Sparkles)
    const SPARKLE_COUNT = 150;
    const sparklePositions = new Float32Array(SPARKLE_COUNT * 3);
    const sparkleSeeds = [];
    for (let i = 0; i < SPARKLE_COUNT; i++) {
      const angle = (i / SPARKLE_COUNT) * Math.PI * 6;
      const radius = 0.25 + Math.random() * 1.35;
      sparkleSeeds.push({ angle, radius, speed: 1.5 + Math.random() * 2.0, offset: Math.random() });
      sparklePositions[i * 3] = Math.cos(angle) * radius;
      sparklePositions[i * 3 + 1] = Math.random() * 1.6;
      sparklePositions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const sparkleGeo = new THREE.BufferGeometry();
    sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3));
    const sparkleMat = new THREE.PointsMaterial({
      color: 0xfff0cc,
      size: 0.055,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparklePoints = new THREE.Points(sparkleGeo, sparkleMat);
    cakeGroup.add(sparklePoints);

    // حالة التفاعل والإعادة السحرية
    let pointerX = 0;
    let pointerY = 0;
    let isHovering = false;
    let hoverMix = 0;
    let scrollTargetRot = 0;
    let scrollExplosion = 0;
    let autoSpin = 0;

    let eatenCount = 0;
    let respawnState = 'idle'; // 'idle' | 'waiting' | 'respawning'
    let respawnTimer = 0;

    const handleScroll = () => {
      const sy = window.scrollY || 0;
      scrollTargetRot = sy * 0.0042;
      scrollExplosion = Math.min(1, sy / 550);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    const handlePointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerEnter = () => {
      isHovering = true;
    };

    const handlePointerLeave = () => {
      isHovering = false;
      pointerX = 0;
      pointerY = 0;
    };

    const eatNextSlice = () => {
      if (respawnState !== 'idle') return;
      const next = slices.find((s) => !s.userData.eaten);
      if (!next) return;

      next.userData.eaten = true;
      next.userData.eatProgress = 0;
      spawnCrumbs(next.userData.midAngle);
      eatenCount += 1;

      if (eatenCount >= SLICE_COUNT) {
        respawnState = 'waiting';
        respawnTimer = 0;
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerenter', handlePointerEnter);
    domEl.addEventListener('pointerleave', handlePointerLeave);
    domEl.addEventListener('click', eatNextSlice);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 540;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();

    const animate = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      autoSpin += dt * 0.22;

      // تفاعل Hover على صوص الشوكولاتة والانعكاسات
      hoverMix += ((isHovering ? 1 : 0) - hoverMix) * 0.08;
      glossySauceMat.emissiveIntensity = 0.16 + hoverMix * 0.44;
      glossySauceMat.roughness = 0.09 - hoverMix * 0.06;
      ganacheMat.emissiveIntensity = 0.08 + hoverMix * 0.26;
      keyLight.intensity = 42 + hoverMix * 18;

      for (let i = 0; i < drips.length; i++) {
        const d = drips[i];
        const targetScaleY = 1 + hoverMix * (0.5 + (i % 3) * 0.14);
        d.pivot.scale.y += (targetScaleY - d.pivot.scale.y) * 0.1;
      }

      // تفاعل السكرول والماوس
      const targetRotY = autoSpin + scrollTargetRot + pointerX * 0.38;
      const targetRotX = 0.04 + pointerY * 0.12;
      stageGroup.rotation.y += (targetRotY - stageGroup.rotation.y) * 0.07;
      stageGroup.rotation.x += (targetRotX - stageGroup.rotation.x) * 0.07;
      cakeGroup.position.y = 0.098 + scrollExplosion * 0.2;
      keyLight.position.x = 3.8 - scrollExplosion * 2.4;

      // إدارة التوقيت التلقائي للإعادة السحرية بعد أكل جميع القطع
      if (respawnState === 'waiting') {
        respawnTimer += dt;
        if (respawnTimer >= 0.85) {
          respawnState = 'respawning';
          respawnTimer = 0;
          for (const s of slices) {
            s.userData.eaten = false;
            s.userData.eatProgress = 0;
            s.userData.respawnProgress = 0;
            s.visible = true;
            s.scale.setScalar(0.001);
          }
        }
      }

      let magicPulse = 0;
      if (respawnState === 'respawning') {
        respawnTimer += dt;
        const totalDuration = 1.65;
        const norm = Math.min(1, respawnTimer / totalDuration);
        magicPulse = Math.sin(norm * Math.PI);

        const posArr = sparkleGeo.attributes.position.array;
        for (let i = 0; i < SPARKLE_COUNT; i++) {
          const seed = sparkleSeeds[i];
          const a = seed.angle + respawnTimer * seed.speed;
          const r = seed.radius * (1.15 - norm * 0.55);
          const y = ((seed.offset + respawnTimer * 0.9) % 1.45) + 0.05;
          posArr[i * 3] = Math.cos(a) * r;
          posArr[i * 3 + 1] = y;
          posArr[i * 3 + 2] = Math.sin(a) * r;
        }
        sparkleGeo.attributes.position.needsUpdate = true;
        sparkleMat.opacity = magicPulse * 0.95;

        let allDone = true;
        for (const s of slices) {
          const delay = s.userData.index * 0.14;
          const localT = Math.max(0, Math.min(1, (respawnTimer - delay) / 0.65));
          s.userData.respawnProgress = localT;
          if (localT < 1) allDone = false;

          const eased = easeOutBack(localT);
          const sc = Math.max(0.001, eased);
          s.scale.setScalar(sc);
          s.position.set(0, (1 - localT) * 0.55, 0);
        }

        if (allDone && respawnTimer >= totalDuration) {
          respawnState = 'idle';
          eatenCount = 0;
          sparkleMat.opacity = 0;
        }
      } else {
        sparkleMat.opacity = 0;
      }

      chocolateGlowLight.intensity = 0.9 + hoverMix * 2.4 + magicPulse * 5.2;
      goldRimMat.emissiveIntensity = 0.05 + magicPulse * 0.55;

      // تحريك الشرائح أثناء الأكل أو السكرول
      if (respawnState !== 'respawning') {
        for (const s of slices) {
          if (s.userData.eaten && s.userData.eatProgress < 1) {
            s.userData.eatProgress = Math.min(1, s.userData.eatProgress + dt * 3.1);
            const p = s.userData.eatProgress;
            const outDist = p * 0.55;
            s.position.set(
              Math.cos(s.userData.midAngle) * outDist,
              p * 0.45,
              -Math.sin(s.userData.midAngle) * outDist
            );
            const sc = Math.max(0.001, 1 - p);
            s.scale.setScalar(sc);
            if (p >= 1) {
              s.visible = false;
            }
          } else if (!s.userData.eaten) {
            const pull = scrollExplosion * 0.08;
            s.position.set(
              Math.cos(s.userData.midAngle) * pull,
              0,
              -Math.sin(s.userData.midAngle) * pull
            );
          }
        }
      }

      // تحريك الفتات المتطاير
      for (let i = crumbs.length - 1; i >= 0; i--) {
        const c = crumbs[i];
        c.vy -= 0.0036;
        c.mesh.position.x += c.vx;
        c.mesh.position.y += c.vy;
        c.mesh.position.z += c.vz;
        c.mesh.rotation.x += 0.12;
        c.mesh.rotation.y += 0.1;
        c.life -= dt * 1.3;
        c.mesh.scale.setScalar(Math.max(0.01, c.life));
        if (c.life <= 0) {
          cakeGroup.remove(c.mesh);
          crumbs.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerenter', handlePointerEnter);
      domEl.removeEventListener('pointerleave', handlePointerLeave);
      domEl.removeEventListener('click', eatNextSlice);

      textures.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });

      envTarget?.dispose();
      pmrem?.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className={styles.stageWrap}>
      {webglFailed ? (
        <div className={styles.fallbackBox}>
          <img
            src="/images/products/chocolate-ganache-cake.jpg"
            alt="تورتة الشوكولاتة الفاخرة"
            className={styles.fallbackImg}
          />
        </div>
      ) : (
        <div ref={mountRef} className={styles.canvasMount} />
      )}
    </div>
  );
}
