import React, { useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ZoomIn, ZoomOut, RefreshCcw } from 'lucide-react';

interface ProductViewer360Props {
  productId: string;
  accentColor?: string;
}

export const ProductViewer360: React.FC<ProductViewer360Props> = ({ productId }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const isDragging = useRef(false);
  const previousMouse = useRef({ x: 0, y: 0 });
  const targetRotation = useRef({ x: 0.12, y: 0 });
  const currentRotation = useRef({ x: 0.12, y: 0 });
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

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

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, alpha: true });
    } catch {
      setWebglSupported(false);
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0.4, 3.6);
    cameraRef.current = camera;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const key = new THREE.DirectionalLight(0xFFF3D8, 3.2);
    key.position.set(2.5, 3.5, 3);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xFFFFFF, 2.8);
    rim.position.set(-2.5, 2.5, -3);
    scene.add(rim);

    const hemi = new THREE.HemisphereLight(0xD8E4FF, 0x201512, 1.0);
    scene.add(hemi);

    // ==============================================
    // COMPOSITE 3D SCULPTED GOLD RING / CUFF & GEM
    // ==============================================
    const productGroup = new THREE.Group();
    scene.add(productGroup);

    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xD4AF37,
      metalness: 0.96,
      roughness: 0.15,
      clearcoat: 0.45,
      anisotropy: 0.7,
    });

    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xC59E36,
      metalness: 0.92,
      roughness: 0.3,
    });

    const tigerEyeMat = new THREE.MeshPhysicalMaterial({
      color: 0x8A511D,
      roughness: 0.1,
      metalness: 0.08,
      clearcoat: 1.0,
      ior: 1.54,
    });

    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x1A1A22,
      roughness: 0.65,
      metalness: 0.1,
    });

    // 1. Display Plinth (Grounded at y = -0.35)
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.14, 48), plinthMat);
    plinth.position.y = -0.45;
    productGroup.add(plinth);

    const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.015, 16, 64), goldMat);
    plinthTrim.rotation.x = Math.PI / 2;
    plinthTrim.position.y = -0.38;
    productGroup.add(plinthTrim);

    // 2. Twin Sculpted Spiral Gold Bands
    const upperBand = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 24, 64, Math.PI * 1.78), goldMat);
    upperBand.rotation.set(Math.PI * 0.46, 0, Math.PI * 0.6);
    upperBand.position.y = 0.48;
    productGroup.add(upperBand);

    const lowerBand = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 24, 64, Math.PI * 1.78), goldMat);
    lowerBand.rotation.set(Math.PI * 0.46, 0, Math.PI * 0.6);
    lowerBand.position.y = 0.08;
    productGroup.add(lowerBand);

    // 3. Hammered Crest Plaque connecting the bands
    const crestShape = new THREE.Shape();
    crestShape.moveTo(-0.18, 0.25);
    crestShape.lineTo(0.12, 0.28);
    crestShape.lineTo(0.28, 0.05);
    crestShape.lineTo(0.14, -0.25);
    crestShape.lineTo(-0.08, -0.3);
    crestShape.lineTo(-0.24, -0.02);
    crestShape.closePath();

    const crestGeo = new THREE.ExtrudeGeometry(crestShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
    });
    crestGeo.center();
    const crestMesh = new THREE.Mesh(crestGeo, brushedGoldMat);
    crestMesh.position.set(0, 0.28, 0.62);
    productGroup.add(crestMesh);

    // 4. Bezel & Tiger's Eye Gemstone Cabochon
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.024, 18, 40), goldMat);
    bezel.position.set(0, 0.28, 0.66);
    productGroup.add(bezel);

    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.125, 28, 28), tigerEyeMat);
    gem.scale.set(1, 1, 0.55);
    gem.position.set(0, 0.28, 0.67);
    productGroup.add(gem);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onMouseDown = (e: MouseEvent) => {
      isDragging.current = true;
      previousMouse.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      const deltaX = e.clientX - previousMouse.current.x;
      const deltaY = e.clientY - previousMouse.current.y;
      targetRotation.current.y += deltaX * 0.012;
      targetRotation.current.x = Math.max(-0.4, Math.min(0.45, targetRotation.current.x + deltaY * 0.008));
      previousMouse.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => {
      isDragging.current = false;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging.current = true;
        previousMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging.current || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - previousMouse.current.x;
      const deltaY = e.touches[0].clientY - previousMouse.current.y;
      targetRotation.current.y += deltaX * 0.015;
      targetRotation.current.x = Math.max(-0.4, Math.min(0.45, targetRotation.current.x + deltaY * 0.01));
      previousMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onTouchEnd = () => {
      isDragging.current = false;
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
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

    const animate = () => {
      if (disposed) return;
      const delta = Math.min(0.1, clock.getDelta());

      if (!isDragging.current) {
        targetRotation.current.y += delta * 0.38;
      }
      currentRotation.current.y = THREE.MathUtils.damp(currentRotation.current.y, targetRotation.current.y, 7, delta);
      currentRotation.current.x = THREE.MathUtils.damp(currentRotation.current.x, targetRotation.current.x, 7, delta);

      productGroup.rotation.y = currentRotation.current.y;
      productGroup.rotation.x = currentRotation.current.x;

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(animate);
      else frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      scene.clear();
    };
  }, [productId]);

  const handleZoom = (direction: 'in' | 'out') => {
    if (!cameraRef.current) return;
    const newZ =
      direction === 'in'
        ? Math.max(2.2, cameraRef.current.position.z - 0.35)
        : Math.min(5.2, cameraRef.current.position.z + 0.35);
    cameraRef.current.position.z = newZ;
    setZoomLevel(direction === 'in' ? zoomLevel + 0.2 : Math.max(0.6, zoomLevel - 0.2));
  };

  const resetView = () => {
    if (cameraRef.current) cameraRef.current.position.set(0, 0.4, 3.6);
    targetRotation.current = { x: 0.12, y: 0 };
    setZoomLevel(1);
  };

  return (
    <div className="relative w-full h-[360px] sm:h-[460px] md:h-[540px] bg-[#0E0E14] border border-white/10 flex flex-col justify-between overflow-hidden">
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <span className="text-[10px] uppercase font-mono tracking-widest text-[#D4AF37] block">
          Visionneuse 360° Joaillerie
        </span>
        <span className="text-xs text-zinc-400">Inspection sculpturale en or 24k & Œil de Tigre</span>
      </div>

      {webglSupported ? (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none" />
      ) : (
        <div className="flex-1 flex items-center justify-center p-6 text-center text-xs font-mono text-zinc-400">
          La visionneuse 3D nécessite un navigateur compatible WebGL. Utilisez le mode Studio Photo pour explorer les clichés HD.
        </div>
      )}

      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 p-1 bg-black/75 border border-white/10">
        <button
          onClick={() => handleZoom('in')}
          className="p-2 text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Zoomer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => handleZoom('out')}
          className="p-2 text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Dézoomer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={resetView}
          className="p-2 text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer border-l border-white/10"
          title="Réinitialiser l'angle"
        >
          <RefreshCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
