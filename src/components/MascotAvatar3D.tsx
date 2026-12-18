import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  MASCOT_SPEC,
  type MascotAccessory,
  type MascotEmotion,
  type MascotGesture,
} from '../data/mascotSpec';
import { buildDoctorMascot } from './mascotBuilder';

interface MascotAvatar3DProps {
  emotion: MascotEmotion;
  gesture: MascotGesture | null;
  gestureVersion: number;
  accessory: MascotAccessory | null;
  talking: boolean;
  onInteract?: () => void;
}

const GESTURE_DURATIONS: Record<MascotGesture, number> = {
  wave_hello: 1.5,
  point_up: 2.0,
  adjust_glasses: 1.2,
  tip_sombrero: 1.8,
  tail_wag: 2.5,
};

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(15, 76, 92, 0.32)');
    grad.addColorStop(0.6, 'rgba(15, 76, 92, 0.12)');
    grad.addColorStop(1, 'rgba(15, 76, 92, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function MascotSvgFallback({ emotion }: { emotion: MascotEmotion }) {
  return (
    <div
      className="w-full h-full flex items-center justify-center bg-gradient-to-b from-mist to-surface-variant"
      role="img"
      aria-label={`Dr. Espermatín Charrosky (${emotion})`}
    >
      <svg viewBox="0 0 180 150" className="w-40 h-32" aria-hidden="true">
        {/* Sombrero de charro */}
        <ellipse cx="90" cy="40" rx="54" ry="14" fill="#1C1A1D" />
        <path d="M62 36 C65 10, 115 10, 118 36 Z" fill="#1C1A1D" />
        <ellipse cx="90" cy="36" rx="28" ry="4" fill="none" stroke="#F0F0F0" strokeWidth="3" strokeDasharray="4 4" />
        {/* Cabeza */}
        <ellipse cx="90" cy="68" rx="26" ry="30" fill="#F5F2EB" stroke="#1A1A1A" strokeWidth="3" />
        {/* Lentes */}
        <rect x="68" y="57" width="18" height="14" rx="4" fill="none" stroke="#141414" strokeWidth="3" />
        <rect x="94" y="57" width="18" height="14" rx="4" fill="none" stroke="#141414" strokeWidth="3" />
        <line x1="86" y1="63" x2="94" y2="63" stroke="#141414" strokeWidth="3" />
        <circle cx="77" cy="64" r="3.5" fill="#111111" />
        <circle cx="103" cy="64" r="3.5" fill="#111111" />
        {/* Sonrisa */}
        <path d="M77 80 Q90 92 103 80 Z" fill="#1A1A1A" />
        <path d="M84 85 Q90 89 96 85" stroke="#E84A5F" strokeWidth="3" fill="none" />
        {/* Bata y corbata */}
        <path d="M64 98 L116 98 L122 136 L58 136 Z" fill="#FAFAFA" stroke="#1A1A1A" strokeWidth="2.5" />
        <polygon points="86,99 94,99 97,124 90,130 83,124" fill="#1F2A56" />
        {/* Flagelo */}
        <path d="M90 136 C70 144, 60 128, 44 138" fill="none" stroke="#F5F2EB" strokeWidth="6" strokeLinecap="round" />
      </svg>
    </div>
  );
}

const _camTarget = new THREE.Vector3();

export function MascotAvatar3D({
  emotion,
  gesture,
  gestureVersion,
  accessory,
  talking,
  onInteract,
}: MascotAvatar3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stateRef = useRef({
    emotion,
    accessory,
    talking,
    activeGesture: gesture as MascotGesture | null,
    gestureTime: 0,
    pointerX: 0,
    pointerY: 0,
  });

  useEffect(() => {
    stateRef.current.emotion = emotion;
    stateRef.current.accessory = accessory;
    stateRef.current.talking = talking;
  }, [emotion, accessory, talking]);

  useEffect(() => {
    if (gesture) {
      stateRef.current.activeGesture = gesture;
      stateRef.current.gestureTime = 0;
    }
  }, [gesture, gestureVersion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setWebglUnavailable(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, 150);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Mandatory studio environment map for metallic & glossy accents
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      MASCOT_SPEC.camera.fov,
      width / height,
      0.1,
      40
    );
    camera.position.set(...MASCOT_SPEC.camera.position);
    camera.lookAt(...MASCOT_SPEC.camera.target);

    // Lighting matching the JSON spec + warm/cool hemisphere fill
    const keyLight = new THREE.DirectionalLight('#FFFFFF', 1.2);
    keyLight.position.set(3.0, 5.0, 4.0);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.left = -2.2;
      keyLight.shadow.camera.right = 2.2;
      keyLight.shadow.camera.top = 2.8;
      keyLight.shadow.camera.bottom = -1.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.AmbientLight('#F0F4F8', 0.65);
    scene.add(fillLight);

    const hemiLight = new THREE.HemisphereLight('#EAF5F6', '#0F4C5C', 0.35);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight('#E2E8F0', 0.55);
    rimLight.position.set(-2.5, 3.0, -3.5);
    scene.add(rimLight);

    const moodLight = new THREE.PointLight('#FFD27F', 0.0, 8);
    moodLight.position.set(0.0, 2.0, 2.0);
    scene.add(moodLight);

    // Ground contact shadow beneath Dr. Espermatín
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.1, 2.1);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -0.92, 0);
    scene.add(shadowPlane);

    // Build Dr. Espermatín Charrosky 3D rig
    const rig = buildDoctorMascot();
    scene.add(rig.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onPointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      stateRef.current.pointerX = THREE.MathUtils.clamp(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -1,
        1
      );
      stateRef.current.pointerY = THREE.MathUtils.clamp(
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
        -1,
        1
      );
    };
    const onPointerLeave = () => {
      stateRef.current.pointerX = 0;
      stateRef.current.pointerY = 0;
    };
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 160);
      const h = Math.max(Math.floor(entry.contentRect.height), 120);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    }

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      elapsed += dt;

      const st = stateRef.current;

      // Advance active gesture timer
      let gPhase = 0;
      let activeGesture = st.activeGesture;
      if (activeGesture) {
        st.gestureTime += dt;
        const duration = GESTURE_DURATIONS[activeGesture];
        if (st.gestureTime >= duration) {
          st.activeGesture = null;
          activeGesture = null;
        } else {
          gPhase = st.gestureTime / duration;
        }
      }

      // 1. Breathing & idle bounce
      const breathe = Math.sin(elapsed * 2.4) * 0.035;
      rig.root.position.y = THREE.MathUtils.damp(rig.root.position.y, breathe, 8, dt);

      // 2. Accessories visibility
      const em = st.emotion;
      rig.accessories.stethoscope.visible =
        st.accessory === 'stethoscope' ||
        (st.accessory === null && (em === 'serious' || em === 'explaining'));
      rig.accessories.clipboard.visible =
        st.accessory === 'clipboard' ||
        (st.accessory === null && em === 'thinking');
      rig.accessories.microscope.visible =
        st.accessory === 'microscope' ||
        (st.accessory === null && em === 'explaining');

      // 3. Head orientation (emotion + gaze + gestures)
      let headRotX = -st.pointerY * 0.14;
      let headRotY = st.pointerX * 0.24;
      let headRotZ = 0;

      if (em === 'happy') {
        headRotZ = Math.sin(elapsed * 4.2) * 0.08 + 0.05;
      } else if (em === 'thinking') {
        headRotX -= 0.12;
        headRotY += 0.16;
        headRotZ = -0.09;
      } else if (em === 'serious') {
        headRotX += Math.sin(elapsed * 2.0) * 0.04;
      } else if (em === 'explaining') {
        headRotZ = Math.sin(elapsed * 3.0) * 0.05;
      }

      if (activeGesture === 'wave_hello') {
        headRotZ += Math.sin(gPhase * Math.PI * 2) * 0.12;
      }

      rig.head.rotation.x = THREE.MathUtils.damp(rig.head.rotation.x, headRotX, 7, dt);
      rig.head.rotation.y = THREE.MathUtils.damp(rig.head.rotation.y, headRotY, 7, dt);
      rig.head.rotation.z = THREE.MathUtils.damp(rig.head.rotation.z, headRotZ, 7, dt);

      // 4. Sombrero choreography (surprised jump, happy tilt, tip_sombrero)
      let sombY = 0.4;
      let sombRotX = -0.18;
      let sombRotZ = 0.12;

      if (em === 'happy') {
        sombRotZ = 0.19;
      } else if (em === 'surprised') {
        sombY = 0.56 + Math.abs(Math.sin(elapsed * 7)) * 0.12;
        sombRotX = -0.32;
      }

      if (activeGesture === 'tip_sombrero') {
        const arc = Math.sin(gPhase * Math.PI);
        sombY += arc * 0.26;
        sombRotX += arc * 0.48;
      } else if (activeGesture === 'wave_hello') {
        sombRotX += Math.sin(gPhase * Math.PI) * 0.18;
      }

      rig.sombrero.position.y = THREE.MathUtils.damp(rig.sombrero.position.y, sombY, 9, dt);
      rig.sombrero.rotation.x = THREE.MathUtils.damp(rig.sombrero.rotation.x, sombRotX, 9, dt);
      rig.sombrero.rotation.z = THREE.MathUtils.damp(rig.sombrero.rotation.z, sombRotZ, 9, dt);

      // 5. Eyes & Eyebrows
      let eyeScaleY = 1.0;
      let eyeY = 0.12;
      let browY = 0.255;
      let browLeftRotZ = 0.05;
      let browRightRotZ = -0.05;

      if (em === 'happy') {
        eyeScaleY = 0.72;
        browY = 0.285;
      } else if (em === 'thinking') {
        eyeY = 0.145;
        browY = 0.245;
        browLeftRotZ = -0.18;
        browRightRotZ = 0.18;
      } else if (em === 'surprised') {
        eyeScaleY = 1.22;
        browY = 0.305;
      } else if (em === 'serious') {
        eyeScaleY = 0.78;
        browY = 0.23;
        browLeftRotZ = -0.22;
        browRightRotZ = 0.22;
      }

      // Natural blinking every ~4 seconds
      const blinkCycle = elapsed % 4.2;
      if (blinkCycle > 4.05) {
        eyeScaleY *= 0.15;
      }

      rig.eyeLeft.scale.y = THREE.MathUtils.damp(rig.eyeLeft.scale.y, eyeScaleY, 14, dt);
      rig.eyeRight.scale.y = THREE.MathUtils.damp(rig.eyeRight.scale.y, eyeScaleY, 14, dt);
      rig.eyeLeft.position.y = THREE.MathUtils.damp(rig.eyeLeft.position.y, eyeY, 10, dt);
      rig.eyeRight.position.y = THREE.MathUtils.damp(rig.eyeRight.position.y, eyeY, 10, dt);
      rig.eyebrowLeft.position.y = THREE.MathUtils.damp(rig.eyebrowLeft.position.y, browY, 10, dt);
      rig.eyebrowRight.position.y = THREE.MathUtils.damp(rig.eyebrowRight.position.y, browY, 10, dt);
      rig.eyebrowLeft.rotation.z = THREE.MathUtils.damp(
        rig.eyebrowLeft.rotation.z,
        browLeftRotZ,
        10,
        dt
      );
      rig.eyebrowRight.rotation.z = THREE.MathUtils.damp(
        rig.eyebrowRight.rotation.z,
        browRightRotZ,
        10,
        dt
      );

      // Glasses adjust gesture
      const glassesY =
        activeGesture === 'adjust_glasses' ? 0.12 + Math.sin(gPhase * Math.PI * 2) * 0.032 : 0.12;
      rig.glasses.position.y = THREE.MathUtils.damp(rig.glasses.position.y, glassesY, 14, dt);

      // 6. Mouth expression + talking cadence
      const isSurprised = em === 'surprised';
      rig.mouthO.visible = isSurprised;
      rig.mouthGroup.visible = !isSurprised;

      let mouthScaleX = 1.0;
      let mouthScaleY = 0.85;
      if (em === 'happy') {
        mouthScaleX = 1.18;
        mouthScaleY = 1.12;
      } else if (em === 'thinking') {
        mouthScaleX = 0.55;
        mouthScaleY = 0.42;
      } else if (em === 'serious') {
        mouthScaleX = 0.78;
        mouthScaleY = 0.25;
      } else if (em === 'explaining') {
        mouthScaleX = 0.98;
        mouthScaleY = 0.85;
      }

      if (st.talking && !isSurprised) {
        mouthScaleY = 0.45 + Math.abs(Math.sin(elapsed * 13.5)) * 0.75;
      }

      rig.mouthGroup.scale.x = THREE.MathUtils.damp(rig.mouthGroup.scale.x, mouthScaleX, 12, dt);
      rig.mouthGroup.scale.y = THREE.MathUtils.damp(rig.mouthGroup.scale.y, mouthScaleY, 12, dt);

      // 7. Arms choreography
      let armRightZ = -0.4;
      let armRightX = 0;
      let armLeftZ = 0;
      let armLeftX = 0;

      if (em === 'explaining') {
        armRightZ = -0.15 + Math.sin(elapsed * 4.5) * 0.12;
        armRightX = -0.12;
      } else if (em === 'happy') {
        armRightZ = 0.08 + Math.sin(elapsed * 5.2) * 0.14;
      } else if (em === 'thinking') {
        armRightZ = -0.65;
        armLeftX = -0.35;
        armLeftZ = 0.28;
      } else if (em === 'serious') {
        armRightZ = -0.82;
        armLeftZ = 0.35;
      }

      if (activeGesture === 'wave_hello') {
        armRightZ = 0.28 + Math.sin(gPhase * Math.PI * 6) * 0.36;
      } else if (activeGesture === 'point_up') {
        armRightZ = 0.12 + Math.sin(gPhase * Math.PI * 2) * 0.14;
      } else if (activeGesture === 'adjust_glasses') {
        armLeftX = -0.58 * Math.sin(gPhase * Math.PI);
        armLeftZ = 0.48 * Math.sin(gPhase * Math.PI);
      }

      rig.armRight.rotation.z = THREE.MathUtils.damp(rig.armRight.rotation.z, armRightZ, 9, dt);
      rig.armRight.rotation.x = THREE.MathUtils.damp(rig.armRight.rotation.x, armRightX, 9, dt);
      rig.armLeft.rotation.z = THREE.MathUtils.damp(rig.armLeft.rotation.z, armLeftZ, 9, dt);
      rig.armLeft.rotation.x = THREE.MathUtils.damp(rig.armLeft.rotation.x, armLeftX, 9, dt);

      // 8. Living flagellum tail sinusoidal animation
      const wagBoost = activeGesture === 'tail_wag' || em === 'happy' ? 2.4 : 1.0;
      const tailSpeed = activeGesture === 'tail_wag' ? 11.0 : 4.2;
      const posAttr = rig.tailMesh.geometry.attributes.position as THREE.BufferAttribute;
      const base = rig.tailBasePositions;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const bz = base[i * 3 + 2];
        // Weight increases toward tip (y goes from +0.45 down to -0.82)
        const weight = THREE.MathUtils.clamp((0.45 - by) / 1.27, 0, 1);
        const wave = Math.sin(elapsed * tailSpeed - weight * 4.5) * 0.11 * weight * wagBoost;
        const zWave = Math.cos(elapsed * tailSpeed * 0.7 - weight * 3.5) * 0.05 * weight;
        posAttr.setXYZ(i, bx + wave, by, bz + zWave);
      }
      posAttr.needsUpdate = true;

      // 9. Mood light glow on happy / excited
      const targetMood = em === 'happy' || activeGesture === 'tail_wag' ? 0.85 : 0.0;
      moodLight.intensity = THREE.MathUtils.damp(moodLight.intensity, targetMood, 6, dt);

      // 10. Camera auto-framing zoom by emotion
      const zoom = MASCOT_SPEC.camera.zoomOnEmotion[em] ?? 1.0;
      const targetZ = MASCOT_SPEC.camera.position[2] / zoom;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 5, dt);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, st.pointerX * 0.25, 4, dt);
      _camTarget.set(
        MASCOT_SPEC.camera.target[0],
        MASCOT_SPEC.camera.target[1],
        MASCOT_SPEC.camera.target[2]
      );
      camera.lookAt(_camTarget);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      rig.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <button
        type="button"
        onClick={onInteract}
        className="w-full h-full block cursor-pointer focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary"
        aria-label="Interactuar con Dr. Espermatín Charrosky"
      >
        <MascotSvgFallback emotion={emotion} />
      </button>
    );
  }

  return (
    <div
      onClick={onInteract}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onInteract?.();
        }
      }}
      aria-label="Interactuar con el avatar 3D Dr. Espermatín Charrosky"
      className="w-full h-full cursor-pointer select-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary"
    >
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
}
