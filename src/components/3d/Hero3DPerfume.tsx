import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCw, Sparkles } from 'lucide-react';
import { JEWELRY_IMAGES } from '../../data/products';

interface FinishOption {
  id: string;
  name: string;
  metalColor: number;
  gemColor: number;
  swatchHex: string;
  label: string;
}

const FINISH_OPTIONS: FinishOption[] = [
  { id: 'or24k', name: 'Or 24k Solaire', metalColor: 0xD4AF37, gemColor: 0x8B5A2B, swatchHex: '#D4AF37', label: 'Plaqué Or 24 Carats' },
  { id: 'orRose', name: 'Or Rose Impérial', metalColor: 0xE2A48D, gemColor: 0x6E2E3A, swatchHex: '#E2A48D', label: 'Vermeil Rose' },
  { id: 'laiton', name: 'Laiton Patiné', metalColor: 0xB89140, gemColor: 0x4A3728, swatchHex: '#B89140', label: 'Laiton Martelé' },
  { id: 'argent', name: 'Argent Rhodié', metalColor: 0xD9DDE4, gemColor: 0x1F2937, swatchHex: '#D9DDE4', label: 'Argent Massif 925' },
];

export const Hero3DPerfume: React.FC<{
  onAddToCart?: () => void;
  onExploreCollection?: () => void;
}> = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedFinish, setSelectedFinish] = useState<FinishOption>(FINISH_OPTIONS[0]);
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [isDockOpen, setIsDockOpen] = useState<boolean>(true);
  const [activePreset, setActivePreset] = useState<'front' | 'threeQuarter' | 'medallion' | 'macro'>('threeQuarter');
  const [isShimmering, setIsShimmering] = useState<boolean>(false);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);

  const isRotatingRef = useRef<boolean>(true);
  isRotatingRef.current = isRotating;

  // Dynamic material & particle refs
  const metalMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const hammeredMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const gemMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const particleVelocitiesRef = useRef<Float32Array | null>(null);

  // Camera & rotation state
  const mousePos = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const isDragging = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const targetRotation = useRef({ x: 0.08, y: -0.35 });
  const currentRotation = useRef({ x: 0.08, y: -0.35 });
  const cameraTargetPos = useRef(new THREE.Vector3(0, 0.55, 4.3));

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglSupported(false);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0d0d11, 0.04);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.55, 4.3);

    // Studio Environment Reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced 3-point warm/cool Studio Lighting
    const keyLight = new THREE.DirectionalLight(0xFFF3D6, 3.4);
    keyLight.position.set(3.5, 4.5, 3.5);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.left = -2.5;
      keyLight.shadow.camera.right = 2.5;
      keyLight.shadow.camera.top = 2.5;
      keyLight.shadow.camera.bottom = -2.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xDCE7FF, 0x1E1612, 1.1);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xFFFFFF, 3.6);
    rimLight.position.set(-2.5, 3.5, -4);
    scene.add(rimLight);

    // ==========================================
    // PROCEDURAL HAUTE JOAILLERIE TORQUE (8+ PARTS)
    // ==========================================
    const rootGroup = new THREE.Group();
    rootGroup.position.set(0, -0.55, 0);
    scene.add(rootGroup);

    // Procedural Hammered Gold Normal/Bump Texture
    const hammerCanvas = document.createElement('canvas');
    hammerCanvas.width = 256;
    hammerCanvas.height = 256;
    const hCtx = hammerCanvas.getContext('2d');
    if (hCtx) {
      hCtx.fillStyle = '#808080';
      hCtx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 420; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const r = 3 + Math.random() * 7;
        const grad = hCtx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, 'rgba(220,220,220,0.45)');
        grad.addColorStop(1, 'rgba(90,90,90,0)');
        hCtx.fillStyle = grad;
        hCtx.beginPath();
        hCtx.arc(x, y, r, 0, Math.PI * 2);
        hCtx.fill();
      }
    }
    const hammerBumpTex = new THREE.CanvasTexture(hammerCanvas);
    hammerBumpTex.wrapS = THREE.RepeatWrapping;
    hammerBumpTex.wrapT = THREE.RepeatWrapping;
    hammerBumpTex.repeat.set(2, 2);

    // Procedural Cowrie Shell Texture (SRGBColorSpace)
    const cowrieCanvas = document.createElement('canvas');
    cowrieCanvas.width = 256;
    cowrieCanvas.height = 256;
    const cCtx = cowrieCanvas.getContext('2d');
    if (cCtx) {
      const bg = cCtx.createLinearGradient(0, 0, 256, 0);
      bg.addColorStop(0, '#D4B68C');
      bg.addColorStop(0.5, '#FFF8EA');
      bg.addColorStop(1, '#C5A274');
      cCtx.fillStyle = bg;
      cCtx.fillRect(0, 0, 256, 256);

      // Central natural cowrie lip & teeth
      cCtx.fillStyle = '#3B281B';
      cCtx.fillRect(122, 32, 12, 192);
      cCtx.strokeStyle = '#5E4028';
      cCtx.lineWidth = 4;
      for (let y = 42; y <= 214; y += 12) {
        cCtx.beginPath();
        cCtx.moveTo(106, y);
        cCtx.lineTo(150, y);
        cCtx.stroke();
      }
    }
    const cowrieTex = new THREE.CanvasTexture(cowrieCanvas);
    cowrieTex.colorSpace = THREE.SRGBColorSpace;
    cowrieTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // Shared PBR Jewelry Materials (varied roughness >= 0.25 between metal & velvet/stone)
    const polishedGoldMat = new THREE.MeshPhysicalMaterial({
      color: selectedFinish.metalColor,
      metalness: 0.96,
      roughness: 0.16,
      clearcoat: 0.45,
      clearcoatRoughness: 0.08,
      anisotropy: 0.7,
    });
    metalMatRef.current = polishedGoldMat;

    const hammeredGoldMat = new THREE.MeshPhysicalMaterial({
      color: selectedFinish.metalColor,
      metalness: 0.94,
      roughness: 0.28,
      bumpMap: hammerBumpTex,
      bumpScale: 0.025,
      clearcoat: 0.25,
    });
    hammeredMatRef.current = hammeredGoldMat;

    const velvetMat = new THREE.MeshPhysicalMaterial({
      color: 0x3C0B14,
      roughness: 0.88,
      metalness: 0.02,
      sheen: 0.9,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(0x9E2034),
    });

    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x111116,
      roughness: 0.45,
      metalness: 0.15,
    });

    const cowrieMat = new THREE.MeshPhysicalMaterial({
      map: cowrieTex,
      color: 0xFFF7E6,
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });

    const gemMat = new THREE.MeshPhysicalMaterial({
      color: selectedFinish.gemColor,
      roughness: 0.1,
      metalness: 0.1,
      clearcoat: 1.0,
      ior: 1.54,
    });
    gemMatRef.current = gemMat;

    // 1. Stepped Display Plinth (Grounded at y = 0)
    const plinthBase = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.14, 48), obsidianMat);
    plinthBase.position.y = 0.07;
    plinthBase.receiveShadow = !isSoftwareGl;
    rootGroup.add(plinthBase);

    const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.018, 16, 64), polishedGoldMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.14;
    rootGroup.add(plinthRing);

    const velvetCushion = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.96, 0.1, 48), velvetMat);
    velvetCushion.position.y = 0.19;
    velvetCushion.receiveShadow = !isSoftwareGl;
    rootGroup.add(velvetCushion);

    // 2. Bust Neck Stand Stem + Sculpted Velvet Bust Support (Grounded on Plinth)
    const standStem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.45, 24), polishedGoldMat);
    standStem.position.y = 0.44;
    rootGroup.add(standStem);

    const bustTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 0.85, 36), velvetMat);
    bustTorso.scale.set(1.15, 1, 0.62);
    bustTorso.position.set(0, 1.02, -0.05);
    bustTorso.castShadow = !isSoftwareGl;
    bustTorso.receiveShadow = !isSoftwareGl;
    rootGroup.add(bustTorso);

    // 3. Sculpted Gold Torque Collar (Primary Silhouette)
    const torqueCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.042, 24, 64, Math.PI * 1.65),
      polishedGoldMat
    );
    torqueCollar.position.set(0, 1.48, 0.02);
    torqueCollar.rotation.set(Math.PI * 0.44, 0, Math.PI * 0.68);
    torqueCollar.castShadow = !isSoftwareGl;
    rootGroup.add(torqueCollar);

    // Torque Terminal Spheres
    const endCapGeo = new THREE.SphereGeometry(0.058, 18, 18);
    const leftEnd = new THREE.Mesh(endCapGeo, polishedGoldMat);
    leftEnd.position.set(-0.28, 1.53, -0.45);
    rootGroup.add(leftEnd);
    const rightEnd = new THREE.Mesh(endCapGeo, polishedGoldMat);
    rightEnd.position.set(0.28, 1.53, -0.45);
    rootGroup.add(rightEnd);

    // 4. Bail Cylinder & Connector Ring
    const bailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.22, 20), polishedGoldMat);
    bailMesh.position.set(0, 1.32, 0.56);
    rootGroup.add(bailMesh);

    // 5. Hammered Africa Continent Medallion (ExtrudeGeometry with bevel)
    const africaShape = new THREE.Shape();
    africaShape.moveTo(-0.14, 0.24);
    africaShape.lineTo(0.08, 0.26);
    africaShape.lineTo(0.2, 0.16);
    africaShape.lineTo(0.32, 0.06);
    africaShape.lineTo(0.2, -0.06);
    africaShape.lineTo(0.14, -0.22);
    africaShape.lineTo(0.03, -0.32);
    africaShape.lineTo(-0.07, -0.25);
    africaShape.lineTo(-0.09, -0.05);
    africaShape.lineTo(-0.26, 0.04);
    africaShape.lineTo(-0.27, 0.15);
    africaShape.closePath();

    const africaGeo = new THREE.ExtrudeGeometry(africaShape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 3,
    });
    africaGeo.center();
    const africaMedallion = new THREE.Mesh(africaGeo, hammeredGoldMat);
    africaMedallion.position.set(0, 0.98, 0.55);
    africaMedallion.castShadow = !isSoftwareGl;
    rootGroup.add(africaMedallion);

    // 6. Architectural Vertical Spine & Celestial Crescent Arc
    const spineBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 16), polishedGoldMat);
    spineBar.position.set(0, 0.85, 0.585);
    rootGroup.add(spineBar);

    const crescentArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.02, 16, 48, Math.PI * 1.1),
      polishedGoldMat
    );
    crescentArc.position.set(0, 0.72, 0.56);
    crescentArc.rotation.z = Math.PI * 0.95;
    rootGroup.add(crescentArc);

    // 7. Natural Cowrie Shell + Tiger's Eye Cabochon Accents
    const cowrieCollet = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 16, 32), polishedGoldMat);
    cowrieCollet.position.set(0, 0.53, 0.58);
    cowrieCollet.scale.set(0.85, 1.22, 1);
    rootGroup.add(cowrieCollet);

    const cowrieShell = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 24), cowrieMat);
    cowrieShell.position.set(0, 0.53, 0.59);
    cowrieShell.scale.set(0.78, 1.18, 0.52);
    cowrieShell.castShadow = !isSoftwareGl;
    rootGroup.add(cowrieShell);

    const gemAccent = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 20), gemMat);
    gemAccent.position.set(0, 1.24, 0.59);
    rootGroup.add(gemAccent);

    // 8. Ground Contact Shadow Plane (y = 0.005)
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const gradient = sCtx.createRadialGradient(128, 128, 12, 128, 128, 122);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0.7)');
      gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.25)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = gradient;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 3.6),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.65, depthWrite: false })
    );
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.002;
    rootGroup.add(shadowMesh);

    // 9. Golden Stardust Shimmer Particles
    const particleCount = 180;
    const particleGeom = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleVelocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const rad = 0.3 + Math.random() * 0.9;
      particlePositions[i * 3] = Math.cos(angle) * rad;
      particlePositions[i * 3 + 1] = 0.4 + Math.random() * 1.4;
      particlePositions[i * 3 + 2] = Math.sin(angle) * rad;
      particleVelocities[i * 3] = (Math.random() - 0.5) * 0.025;
      particleVelocities[i * 3 + 1] = 0.015 + Math.random() * 0.03;
      particleVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.025;
    }
    particleGeom.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0xFFE58F,
      size: 0.035,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeom, particleMat);
    rootGroup.add(particles);
    particlesRef.current = particles;
    particleVelocitiesRef.current = particleVelocities;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer & Touch Events
    const onPointerDown = (e: MouseEvent) => {
      isDragging.current = true;
      previousMousePosition.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const normY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mousePos.current.targetX = normX * 0.35;
      mousePos.current.targetY = normY * 0.25;

      if (isDragging.current) {
        const deltaX = e.clientX - previousMousePosition.current.x;
        const deltaY = e.clientY - previousMousePosition.current.y;
        targetRotation.current.y += deltaX * 0.012;
        targetRotation.current.x = Math.max(-0.35, Math.min(0.45, targetRotation.current.x + deltaY * 0.008));
        previousMousePosition.current = { x: e.clientX, y: e.clientY };
      }
    };
    const onPointerUp = () => {
      isDragging.current = false;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging.current = true;
        previousMousePosition.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (isDragging.current && e.touches.length === 1) {
        const deltaX = e.touches[0].clientX - previousMousePosition.current.x;
        const deltaY = e.touches[0].clientY - previousMousePosition.current.y;
        targetRotation.current.y += deltaX * 0.015;
        targetRotation.current.x = Math.max(-0.35, Math.min(0.45, targetRotation.current.x + deltaY * 0.01));
        previousMousePosition.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const onTouchEnd = () => {
      isDragging.current = false;
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    container.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(0.1, clock.getDelta());

      if (isRotatingRef.current && !isDragging.current) {
        targetRotation.current.y += delta * 0.35;
      }

      currentRotation.current.y = THREE.MathUtils.damp(currentRotation.current.y, targetRotation.current.y, 7, delta);
      currentRotation.current.x = THREE.MathUtils.damp(currentRotation.current.x, targetRotation.current.x, 7, delta);

      rootGroup.rotation.y = currentRotation.current.y;
      rootGroup.rotation.x = currentRotation.current.x;

      mousePos.current.x = THREE.MathUtils.damp(mousePos.current.x, mousePos.current.targetX, 4, delta);
      mousePos.current.y = THREE.MathUtils.damp(mousePos.current.y, mousePos.current.targetY, 4, delta);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, cameraTargetPos.current.x + mousePos.current.x, 3.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, cameraTargetPos.current.y + mousePos.current.y, 3.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, cameraTargetPos.current.z, 3.5, delta);
      camera.lookAt(0, 0.48, 0);

      if (particlesRef.current && particleVelocitiesRef.current) {
        const pMat = particlesRef.current.material as THREE.PointsMaterial;
        const pPos = particlesRef.current.geometry.attributes.position;
        const pV = particleVelocitiesRef.current;

        if (pMat.opacity > 0.01) {
          for (let i = 0; i < particleCount; i++) {
            pPos.setX(i, pPos.getX(i) + pV[i * 3]);
            pPos.setY(i, pPos.getY(i) + pV[i * 3 + 1]);
            pPos.setZ(i, pPos.getZ(i) + pV[i * 3 + 2]);
          }
          pPos.needsUpdate = true;
          pMat.opacity = Math.max(0, pMat.opacity - delta * 0.55);
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      container.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      container.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      hammerBumpTex.dispose();
      cowrieTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
      scene.clear();
    };
  }, []);

  useEffect(() => {
    if (metalMatRef.current) {
      metalMatRef.current.color.setHex(selectedFinish.metalColor);
    }
    if (hammeredMatRef.current) {
      hammeredMatRef.current.color.setHex(selectedFinish.metalColor);
    }
    if (gemMatRef.current) {
      gemMatRef.current.color.setHex(selectedFinish.gemColor);
    }
  }, [selectedFinish]);

  const setCameraView = (view: 'front' | 'threeQuarter' | 'medallion' | 'macro') => {
    setActivePreset(view);
    if (view === 'front') {
      cameraTargetPos.current.set(0, 0.55, 3.9);
      targetRotation.current = { x: 0.05, y: 0 };
    } else if (view === 'threeQuarter') {
      cameraTargetPos.current.set(0, 0.55, 4.3);
      targetRotation.current = { x: 0.08, y: -0.38 };
    } else if (view === 'medallion') {
      cameraTargetPos.current.set(0, 0.48, 2.75);
      targetRotation.current = { x: 0.02, y: 0.05 };
    } else if (view === 'macro') {
      cameraTargetPos.current.set(0, 0.25, 2.15);
      targetRotation.current = { x: -0.05, y: 0.1 };
    }
  };

  const triggerShimmer = () => {
    setIsShimmering(true);
    if (particlesRef.current && particleVelocitiesRef.current) {
      const pMat = particlesRef.current.material as THREE.PointsMaterial;
      const pPos = particlesRef.current.geometry.attributes.position;
      const pV = particleVelocitiesRef.current;

      pMat.opacity = 0.95;
      for (let i = 0; i < pPos.count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = 0.15 + Math.random() * 0.5;
        pPos.setX(i, Math.cos(angle) * r);
        pPos.setY(i, 0.5 + Math.random() * 0.9);
        pPos.setZ(i, Math.sin(angle) * r + 0.35);

        pV[i * 3] = Math.cos(angle) * (0.015 + Math.random() * 0.02);
        pV[i * 3 + 1] = 0.02 + Math.random() * 0.035;
        pV[i * 3 + 2] = Math.sin(angle) * (0.015 + Math.random() * 0.02);
      }
      pPos.needsUpdate = true;
    }

    setTimeout(() => {
      setIsShimmering(false);
    }, 1300);
  };

  return (
    <div className="relative w-full h-[540px] sm:h-[640px] md:h-[740px] lg:h-[800px] bg-gradient-to-b from-[#0D0D11] via-[#14141C] to-[#0D0D11] overflow-hidden select-none">
      {/* Editorial Watermark Header Overlay */}
      <div className="absolute top-4 left-4 right-4 md:top-10 md:left-12 md:right-auto z-10 pointer-events-none">
        <div className="text-[10px] sm:text-xs uppercase tracking-[0.22em] sm:tracking-[0.3em] text-[#D4AF37] font-medium mb-0.5 sm:mb-1">
          Haute Joaillerie · Pièce N°01
        </div>
        <h2 className="text-2xl sm:text-4xl md:text-5xl font-editorial font-light tracking-wide text-white">
          Torque Souveraine d&apos;Or
        </h2>
        <div className="text-[11px] sm:text-xs text-zinc-400 tracking-wider mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span>Plaqué Or 24k</span>
          <span aria-hidden="true">·</span>
          <span className="hidden sm:inline">Médaillon Martelé &amp; Cauri</span>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span className="font-mono text-[#D4AF37]">1 850 MAD</span>
        </div>
      </div>

      {/* 3D Canvas Mount */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        title="Faites glisser pour inspecter le bijou à 360°"
      />

      {/* Fallback for environments where WebGL is unavailable */}
      {!webglSupported && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0D0D11] p-6 text-center">
          <div className="max-w-md">
            <img
              src={JEWELRY_IMAGES.torqueSovereign}
              alt="Collier Torque Souveraine d'Or"
              referrerPolicy="no-referrer"
              className="w-56 h-56 sm:w-64 sm:h-64 object-cover mx-auto mb-4 border border-zinc-800"
            />
            <p className="text-zinc-400 text-sm">Vue photographique de haute précision pour votre appareil.</p>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 w-[95%] max-w-4xl transition-transform duration-300">
        <div className="flex justify-center mb-1">
          <button
            onClick={() => setIsDockOpen(!isDockOpen)}
            className="px-3.5 py-1.5 text-[10px] tracking-widest uppercase font-mono text-zinc-300 hover:text-white bg-[#14141C]/95 hover:bg-[#1E1E28] border border-white/10 transition-colors cursor-pointer"
          >
            {isDockOpen ? '▾ Réduire le Studio 3D' : '▴ Commandes 3D'}
          </button>
        </div>

        {isDockOpen && (
          <div className="bg-[#121218]/95 border border-white/15 p-3 sm:p-4 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-4 items-center">
              {/* Zone 1: Metal Finish Swatches */}
              <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-white/10 pb-2 sm:pb-0 md:pr-4">
                <span className="text-[10px] uppercase tracking-wider text-zinc-400 hidden sm:block mb-2 font-mono">
                  Alliage &amp; Finition Précieuse :
                </span>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap">
                  {FINISH_OPTIONS.map((finish) => (
                    <button
                      key={finish.id}
                      onClick={() => setSelectedFinish(finish)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs transition-all border cursor-pointer shrink-0 ${
                        selectedFinish.id === finish.id
                          ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-white'
                          : 'border-white/10 bg-white/5 text-zinc-400 hover:border-white/25'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-black/40 shrink-0"
                        style={{ backgroundColor: finish.swatchHex }}
                      />
                      <span className="whitespace-nowrap text-[11px] font-medium">{finish.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Zone 2: Camera View Presets */}
              <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-white/10 pb-2 sm:pb-0 md:pr-3">
                <span className="text-[10px] uppercase tracking-wider text-zinc-400 hidden sm:block mb-2 font-mono">
                  Angles d&apos;Inspection :
                </span>
                <div className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap">
                  <button
                    onClick={() => setCameraView('threeQuarter')}
                    className={`px-2.5 py-1.5 text-[11px] font-mono transition-colors cursor-pointer shrink-0 ${
                      activePreset === 'threeQuarter' ? 'bg-[#D4AF37] text-black font-semibold' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                    }`}
                  >
                    3/4
                  </button>
                  <button
                    onClick={() => setCameraView('front')}
                    className={`px-2.5 py-1.5 text-[11px] font-mono transition-colors cursor-pointer shrink-0 ${
                      activePreset === 'front' ? 'bg-[#D4AF37] text-black font-semibold' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                    }`}
                  >
                    Face
                  </button>
                  <button
                    onClick={() => setCameraView('medallion')}
                    className={`px-2.5 py-1.5 text-[11px] font-mono transition-colors cursor-pointer shrink-0 ${
                      activePreset === 'medallion' ? 'bg-[#D4AF37] text-black font-semibold' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                    }`}
                  >
                    Médaillon
                  </button>
                  <button
                    onClick={() => setCameraView('macro')}
                    className={`px-2.5 py-1.5 text-[11px] font-mono transition-colors cursor-pointer shrink-0 ${
                      activePreset === 'macro' ? 'bg-[#D4AF37] text-black font-semibold' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                    }`}
                  >
                    Cauri
                  </button>
                </div>
              </div>

              {/* Zone 3: Shimmer & Auto-Rotate */}
              <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-2">
                <button
                  onClick={triggerShimmer}
                  disabled={isShimmering}
                  className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] uppercase tracking-wider font-medium text-amber-200 bg-amber-950/40 border border-amber-500/30 hover:bg-amber-900/50 transition-colors cursor-pointer whitespace-nowrap"
                  title="Révéler l'éclat solaire de l'or 24 carats"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{isShimmering ? 'Rayonnement...' : 'Éclat Or 24k'}</span>
                </button>

                <button
                  onClick={() => setIsRotating(!isRotating)}
                  className={`p-2 border transition-colors cursor-pointer shrink-0 ${
                    isRotating ? 'border-[#D4AF37]/50 text-[#D4AF37] bg-[#D4AF37]/10' : 'border-white/10 text-zinc-400 bg-white/5'
                  }`}
                  title={isRotating ? 'Arrêter la rotation automatique' : 'Activer la rotation automatique'}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
