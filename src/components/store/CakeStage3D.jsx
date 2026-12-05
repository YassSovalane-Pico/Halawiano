'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import styles from './CakeStage3D.module.css';

const SLICE_COUNT = 6;
const SLICE_ANGLE = (Math.PI * 2) / SLICE_COUNT;

function createWedgeGeometry(radius, height, startAngle, arcAngle, innerRadius = 0.02) {
  const shape = new THREE.Shape();
  const segments = 20;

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
    bevelEnabled: false,
    curveSegments: 20,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createOuterArcShellGeometry(radius, height, startAngle, arcAngle) {
  const geo = new THREE.CylinderGeometry(
    radius,
    radius,
    height,
    24,
    1,
    true,
    startAngle,
    arcAngle
  );
  // تحويل الإحداثيات لتتطابق مع دوران ExtrudeGeometry حول المحور Y
  geo.rotateY(Math.PI / 2);
  return geo;
}

export default function CakeStage3D() {
  const mountRef = useRef(null);
  const eatenCountRef = useRef(0);
  const triggerEatRef = useRef(null);
  const resetCakeRef = useRef(null);

  const [eatenCount, setEatenCount] = useState(0);
  const [hovered, setHovered] = useState(false);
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

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 520;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();

    pmrem = new THREE.PMREMGenerator(renderer);
    envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 2.7, 5.4);
    camera.lookAt(0, 0.55, 0);

    // إضاءة استوديو درامية متوافقة مع Slash
    const ambient = new THREE.AmbientLight(0xfff0cc, 0.28);
    scene.add(ambient);

    const keyLight = new THREE.SpotLight(0xfff0cc, 38, 22, Math.PI / 4, 0.55, 1.4);
    keyLight.position.set(3.6, 5.5, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe2e3e9, 1.5);
    rimLight.position.set(-4.5, 3.2, -3.5);
    scene.add(rimLight);

    const chocolateGlowLight = new THREE.PointLight(0xcd8939, 0.8, 9);
    chocolateGlowLight.position.set(0, 2.2, 2.4);
    scene.add(chocolateGlowLight);

    // المجموعة الرئيسية للتورتة والستاند
    const stageGroup = new THREE.Group();
    stageGroup.position.y = -0.1;
    scene.add(stageGroup);

    // المواد الواقعية (PBR)
    const standMetalMat = new THREE.MeshStandardMaterial({
      color: 0x181920,
      metalness: 0.88,
      roughness: 0.24,
    });

    const goldRimMat = new THREE.MeshStandardMaterial({
      color: 0xae9357,
      metalness: 0.94,
      roughness: 0.2,
    });

    const glassPlateMat = new THREE.MeshPhysicalMaterial({
      color: 0x101116,
      metalness: 0.15,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.95,
    });

    const spongeMat = new THREE.MeshStandardMaterial({
      color: 0x3b2217,
      roughness: 0.86,
      metalness: 0.02,
    });

    const creamMat = new THREE.MeshStandardMaterial({
      color: 0xf6ead8,
      roughness: 0.42,
      metalness: 0.02,
    });

    const ganacheMat = new THREE.MeshPhysicalMaterial({
      color: 0x1d0e08,
      roughness: 0.16,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 1.0,
      emissive: new THREE.Color(0x3a180b),
      emissiveIntensity: 0.08,
    });

    const glossySauceMat = new THREE.MeshPhysicalMaterial({
      color: 0x2a1209,
      roughness: 0.09,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
      emissive: new THREE.Color(0x52210e),
      emissiveIntensity: 0.16,
    });

    const berryMat = new THREE.MeshPhysicalMaterial({
      color: 0x5c0e1d,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    // 1. بناء الستاند الفاخر
    const lathePoints = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.86, 0),
      new THREE.Vector2(0.82, 0.08),
      new THREE.Vector2(0.32, 0.22),
      new THREE.Vector2(0.18, 0.56),
      new THREE.Vector2(0.24, 0.88),
      new THREE.Vector2(0.55, 0.98),
      new THREE.Vector2(0.01, 0.98),
    ];
    const pedestalGeo = new THREE.LatheGeometry(lathePoints, 48);
    const pedestal = new THREE.Mesh(pedestalGeo, standMetalMat);
    pedestal.position.y = -0.98;
    pedestal.receiveShadow = true;
    stageGroup.add(pedestal);

    const baseGoldRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.018, 16, 64),
      goldRimMat
    );
    baseGoldRing.rotation.x = Math.PI / 2;
    baseGoldRing.position.y = -0.94;
    stageGroup.add(baseGoldRing);

    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.66, 1.58, 0.09, 64),
      glassPlateMat
    );
    plate.position.y = 0.02;
    plate.receiveShadow = true;
    stageGroup.add(plate);

    const plateGoldRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.66, 0.022, 16, 80),
      goldRimMat
    );
    plateGoldRim.rotation.x = Math.PI / 2;
    plateGoldRim.position.y = 0.05;
    stageGroup.add(plateGoldRim);

    // 2. بناء التورتة من 6 شرائح منفصلة قابلة للأكل
    const cakeGroup = new THREE.Group();
    cakeGroup.position.y = 0.07;
    stageGroup.add(cakeGroup);

    const slices = [];
    const drips = [];
    const cakeRadius = 1.24;

    for (let i = 0; i < SLICE_COUNT; i++) {
      const startA = i * SLICE_ANGLE + 0.015;
      const arcA = SLICE_ANGLE - 0.03;
      const midA = startA + arcA / 2;

      const sliceGroup = new THREE.Group();
      sliceGroup.userData = {
        index: i,
        eaten: false,
        eatProgress: 0,
        midAngle: midA,
      };

      // طبقات الكيك والكريمة الداخلية (تظهر فوراً عند أكل الشريحة المجاورة)
      const layerSpecs = [
        { y: 0.0, h: 0.25, mat: spongeMat },
        { y: 0.25, h: 0.11, mat: creamMat },
        { y: 0.36, h: 0.26, mat: spongeMat },
        { y: 0.62, h: 0.11, mat: creamMat },
        { y: 0.73, h: 0.24, mat: spongeMat },
      ];

      for (const layer of layerSpecs) {
        const wedgeGeo = createWedgeGeometry(cakeRadius - 0.02, layer.h, startA, arcA, 0.03);
        const wedge = new THREE.Mesh(wedgeGeo, layer.mat);
        wedge.position.y = layer.y;
        wedge.castShadow = true;
        wedge.receiveShadow = true;
        sliceGroup.add(wedge);
      }

      // طبقة صوص الجاناش العلوية اللامعة
      const topGlazeGeo = createWedgeGeometry(cakeRadius + 0.015, 0.06, startA, arcA, 0.025);
      const topGlaze = new THREE.Mesh(topGlazeGeo, glossySauceMat);
      topGlaze.position.y = 0.97;
      topGlaze.castShadow = true;
      sliceGroup.add(topGlaze);

      // الغلاف الجانبي المقوس بالشوكولاتة الداكنة
      const wallShellGeo = createOuterArcShellGeometry(cakeRadius, 0.99, -startA - arcA, arcA);
      const wallShell = new THREE.Mesh(wallShellGeo, ganacheMat);
      wallShell.position.y = 0.5;
      wallShell.castShadow = true;
      sliceGroup.add(wallShell);

      // قطرات صوص الشوكولاتة المتدلية (تتمدد وتزداد لمعاناً عند Hover)
      for (let d = 0; d < 2; d++) {
        const dripAngle = startA + arcA * (d === 0 ? 0.28 : 0.72);
        const dripHeight = d === 0 ? 0.34 : 0.24;
        const dripPivot = new THREE.Group();
        dripPivot.position.set(
          Math.cos(dripAngle) * (cakeRadius + 0.01),
          0.98,
          -Math.sin(dripAngle) * (cakeRadius + 0.01)
        );

        const dripStem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.038, 0.028, dripHeight, 12),
          glossySauceMat
        );
        dripStem.position.y = -dripHeight / 2;
        dripPivot.add(dripStem);

        const dripDrop = new THREE.Mesh(
          new THREE.SphereGeometry(0.038, 12, 12),
          glossySauceMat
        );
        dripDrop.position.y = -dripHeight;
        dripPivot.add(dripDrop);

        drips.push({ pivot: dripPivot, baseScaleY: 1 });
        sliceGroup.add(dripPivot);
      }

      // تزيين أعلى كل قطعة (روزيت شوكولاتة + توت لامع + رقاقة ذهب)
      const rosette = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.095, 0.032, 42, 8, 2, 3),
        glossySauceMat
      );
      rosette.position.set(
        Math.cos(midA) * 0.74,
        1.11,
        -Math.sin(midA) * 0.74
      );
      rosette.rotation.x = Math.PI / 2;
      sliceGroup.add(rosette);

      const berry = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 16, 16),
        berryMat
      );
      berry.position.set(
        Math.cos(midA) * 0.74,
        1.19,
        -Math.sin(midA) * 0.74
      );
      sliceGroup.add(berry);

      const goldFlake = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.048, 0),
        goldRimMat
      );
      goldFlake.scale.set(1.2, 0.25, 0.9);
      goldFlake.position.set(
        Math.cos(midA + 0.14) * 0.5,
        1.05,
        -Math.sin(midA + 0.14) * 0.5
      );
      goldFlake.rotation.set(0.3, midA, 0.4);
      sliceGroup.add(goldFlake);

      slices.push(sliceGroup);
      cakeGroup.add(sliceGroup);
    }

    // 3. نظام فتات الذهب والشوكولاتة عند الضغط لأكل قطعة
    const crumbs = [];
    const crumbGeo = new THREE.DodecahedronGeometry(0.032, 0);

    function spawnCrumbs(midAngle) {
      const originX = Math.cos(midAngle) * 0.65;
      const originZ = -Math.sin(midAngle) * 0.65;
      for (let c = 0; c < 14; c++) {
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
          vx: (Math.random() - 0.5) * 0.04,
          vy: 0.02 + Math.random() * 0.03,
          vz: (Math.random() - 0.5) * 0.04,
          life: 1,
        });
      }
    }

    // تفاعلات السكرول والمؤشر والضغط
    let pointerX = 0;
    let pointerY = 0;
    let isHovering = false;
    let hoverMix = 0;
    let scrollTargetRot = 0;
    let scrollExplosion = 0;
    let autoSpin = 0;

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
      setHovered(true);
    };

    const handlePointerLeave = () => {
      isHovering = false;
      pointerX = 0;
      pointerY = 0;
      setHovered(false);
    };

    const eatNextSlice = () => {
      const next = slices.find((s) => !s.userData.eaten);
      if (!next) {
        // إعادة تقديم التورتة كاملة عند انتهائها
        resetCakeRef.current?.();
        return;
      }
      next.userData.eaten = true;
      spawnCrumbs(next.userData.midAngle);
      eatenCountRef.current += 1;
      setEatenCount(eatenCountRef.current);
    };

    const resetCake = () => {
      for (const s of slices) {
        s.userData.eaten = false;
        s.userData.eatProgress = 0;
        s.visible = true;
        s.scale.set(1, 1, 1);
        s.position.set(0, 0, 0);
      }
      eatenCountRef.current = 0;
      setEatenCount(0);
    };

    triggerEatRef.current = eatNextSlice;
    resetCakeRef.current = resetCake;

    const domEl = renderer.domElement;
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerenter', handlePointerEnter);
    domEl.addEventListener('pointerleave', handlePointerLeave);
    domEl.addEventListener('click', eatNextSlice);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();

    const animate = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      autoSpin += dt * 0.22;

      // انتقال سلس لحالة Hover (إبراز صوص الشوكولاتة واللمعان)
      hoverMix += ((isHovering ? 1 : 0) - hoverMix) * 0.08;

      glossySauceMat.emissiveIntensity = 0.14 + hoverMix * 0.42;
      glossySauceMat.roughness = 0.1 - hoverMix * 0.06;
      ganacheMat.emissiveIntensity = 0.07 + hoverMix * 0.25;
      chocolateGlowLight.intensity = 0.8 + hoverMix * 2.4;
      keyLight.intensity = 38 + hoverMix * 18;

      // تمدد قطرات صوص الشوكولاتة عند Hover
      for (let i = 0; i < drips.length; i++) {
        const d = drips[i];
        const targetScaleY = 1 + hoverMix * (0.48 + (i % 3) * 0.14);
        d.pivot.scale.y += (targetScaleY - d.pivot.scale.y) * 0.1;
      }

      // دوران التورتة مع السكرول والماوس
      const targetRotY = autoSpin + scrollTargetRot + pointerX * 0.38;
      const targetRotX = 0.04 + pointerY * 0.12;
      stageGroup.rotation.y += (targetRotY - stageGroup.rotation.y) * 0.07;
      stageGroup.rotation.x += (targetRotX - stageGroup.rotation.x) * 0.07;

      // حركة لطيفة عند التمرير (Scroll)
      cakeGroup.position.y = 0.07 + scrollExplosion * 0.22;
      keyLight.position.x = 3.6 - scrollExplosion * 2.4;

      // تحريك الشرائح المأكولة وإخفاؤها بسلاسة
      for (const s of slices) {
        if (s.userData.eaten && s.userData.eatProgress < 1) {
          s.userData.eatProgress = Math.min(1, s.userData.eatProgress + dt * 3.2);
          const p = s.userData.eatProgress;
          const outDist = p * 0.55;
          s.position.set(
            Math.cos(s.userData.midAngle) * outDist,
            p * 0.45,
            -Math.sin(s.userData.midAngle) * outDist
          );
          const sc = Math.max(0.001, 1 - p);
          s.scale.set(sc, sc, sc);
          if (p >= 1) {
            s.visible = false;
          }
        } else if (!s.userData.eaten) {
          // فصل خفيف جداً للشرائح مع السكرول لإبراز التقطيع
          const pull = scrollExplosion * 0.08;
          s.position.set(
            Math.cos(s.userData.midAngle) * pull,
            0,
            -Math.sin(s.userData.midAngle) * pull
          );
        }
      }

      // تحريك الفتات المتطاير
      for (let i = crumbs.length - 1; i >= 0; i--) {
        const c = crumbs[i];
        c.vy -= 0.0035;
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

  const remaining = SLICE_COUNT - eatenCount;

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
        <div
          ref={mountRef}
          className={styles.canvasMount}
          title="مرّر المؤشر لإبراز صوص الشوكولاتة، واضغط لتذوق قطعة"
        />
      )}

      <div className={styles.hudBar}>
        <button
          type="button"
          onClick={() => triggerEatRef.current?.()}
          className={styles.hudBtn}
        >
          {remaining > 0
            ? `تذوق قطعة (${remaining}/${SLICE_COUNT})`
            : 'تقديم تورتة جديدة'}
        </button>
        <span className={styles.hudHint}>
          {hovered
            ? 'صوص الجاناش في أقصى لمعانه'
            : 'مرّر لإبراز الصوص • اضغط للتذوق • قلّب للتدوير'}
        </span>
      </div>
    </div>
  );
}
