'use client';

/**
 * Hero visual: the Ularion isotype as a real object. The U and its three nodes are extruded, bevelled
 * metal (polished chrome or bead-blasted black); the loose fourth node is anodized vermilion. It turns
 * slowly on its own and can be turned by hand; after a swipe the speed runs out into the idle turn and
 * the tilt settles. Adapted from the "metal signet" component (three.js), rebuilt for this page.
 *
 * - three.js is loaded with import() only when the box comes near the screen. Until then, and without
 *   WebGL, the flat isotype stands in the same place, so nothing jumps when the canvas takes over.
 * - prefers-reduced-motion: the mark rests and only turns while dragged.
 * - Horizontal drag turns it; vertical touch still scrolls the page (touch-action: pan-y).
 * - Paused off-screen and in hidden tabs; the loop also stops once everything has settled.
 */
import { useEffect, useRef, useState } from 'react';
import type * as ThreeNS from 'three';
import { Isotype } from '@/components/ularion/Brand';

export type SignetFinish = 'polished' | 'black';

/**
 * Isotype outlined as filled shapes (64-unit box). Path 0 = the U (stroke 5, square caps, outlined),
 * 1–3 = the survey nodes (r 5.5), 4 = the loose vermilion node.
 */
const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const SYMBOL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<path d="M13.5 9.5H18.5V36A13.5 13.5 0 0 0 45.5 36V23.5H50.5V36A18.5 18.5 0 0 1 13.5 36Z"/>
<path d="${circle(16, 12, 5.5)}"/><path d="${circle(32, 52, 5.5)}"/><path d="${circle(48, 26, 5.5)}"/>
<path d="${circle(48, 11, 5.5)}"/>
</svg>`;
const SIGNAL_PATH = 4;
const VERMILION = '#FF4A1C';

const REST_TILT = -0.16;
const REST_TURN = -0.55;
const IDLE_SPEED = 0.26; // ≈ one turn in 24 s
const DRAG_GAIN = 0.01;
const MAX_TILT = 1.1;

type Scene = { dispose: () => void; setFinish: (f: SignetFinish) => void };

export function MetalSignet({
  label,
  finishes,
  hint,
  className,
}: {
  label: string;
  /** Visible names of the two finishes, e.g. { polished: 'Cromo', black: 'Negro' }. */
  finishes: Record<SignetFinish, string>;
  /** Small caption under the switch ("Arrastra para girar"). */
  hint: string;
  className?: string;
}) {
  const [finish, setFinish] = useState<SignetFinish>('black');
  const [ready, setReady] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => { sceneRef.current?.setFinish(finish); }, [finish]);

  useEffect(() => {
    const box = boxRef.current, stage = stageRef.current;
    if (!box || !stage) return;
    let cancelled = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasWebGL = () => {
      try { const c = document.createElement('canvas'); const gl = c.getContext('webgl2'); if (!gl) return false; gl.getExtension('WEBGL_lose_context')?.loseContext(); return true; } catch { return false; }
    };
    const start = async () => {
      if (!hasWebGL()) return;
      const [THREE, { SVGLoader }, { toCreasedNormals }] = await Promise.all([
        import('three'),
        import('three/addons/loaders/SVGLoader.js'),
        import('three/addons/utils/BufferGeometryUtils.js'),
      ]);
      if (cancelled) return;
      try {
        sceneRef.current = buildScene(THREE, SVGLoader, toCreasedNormals, box, stage, {
          finish: finishRef.current, reduce, onReady: () => { if (!cancelled) setReady(true); },
        });
      } catch (err) {
        console.warn('MetalSignet: could not build the mark', err);
      }
    };
    let timerId: number | undefined;
    let idleId: number | undefined;
    const scheduleStart = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => { void start(); }, { timeout: 600 });
      } else {
        timerId = window.setTimeout(() => { void start(); }, 120);
      }
    };
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      near.disconnect();
      scheduleStart();
    }, { rootMargin: '400px 0px' });
    near.observe(box);
    return () => {
      cancelled = true;
      near.disconnect();
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  return (
    <div className={`flex flex-col items-center ${className ?? ''}`}>
      <div ref={boxRef} role="img" aria-label={label} className="relative aspect-square w-[min(78vw,340px)] select-none md:w-[min(52vw,420px)] lg:w-[min(38vw,520px,calc(100svh-17rem))]">
        {/* Soft studio light behind the object. */}
        <div aria-hidden className="pointer-events-none absolute inset-[-8%] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.75),transparent)]" />
        <div aria-hidden className="absolute inset-[16%] transition-opacity duration-500 motion-reduce:transition-none" style={{ opacity: ready ? 0 : 1 }}>
          <Isotype size={512} className="h-full w-full" />
        </div>
        <div ref={stageRef} className="absolute inset-0 cursor-grab transition-opacity duration-500 active:cursor-grabbing motion-reduce:transition-none" style={{ opacity: ready ? 1 : 0, touchAction: 'pan-y' }} />
      </div>

      <div role="radiogroup" aria-label={label} className="mt-3 inline-flex gap-1 border border-ul-ink/15 bg-ul-bone/80 p-1">
        {(['black', 'polished'] as const).map((f) => {
          const on = finish === f;
          return (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setFinish(f)}
              className={`ul-mono inline-flex min-h-[40px] items-center gap-2 px-3 text-[11px] uppercase tracking-[0.12em] transition-colors ${on ? 'bg-ul-ink text-ul-bone' : 'text-ul-lead hover:text-ul-ink'}`}
            >
              <span aria-hidden className="size-3 rounded-full" style={{ background: f === 'black' ? 'linear-gradient(135deg,#5a5d62,#2a2c30 55%,#121315)' : 'linear-gradient(135deg,#f7f8f9,#9da2a8 48%,#eceef0 62%,#6f747a)' }} />
              {finishes[f]}
            </button>
          );
        })}
      </div>
      <p className="ul-mono mt-2 text-[11px] uppercase tracking-[0.14em] text-ul-lead">{hint}</p>
    </div>
  );
}

type SVGLoaderClass = typeof import('three/addons/loaders/SVGLoader.js').SVGLoader;
type CreaseFn = typeof import('three/addons/utils/BufferGeometryUtils.js').toCreasedNormals;

function buildScene(
  THREE: typeof ThreeNS,
  SVGLoader: SVGLoaderClass,
  toCreasedNormals: CreaseFn,
  box: HTMLDivElement,
  stage: HTMLDivElement,
  opts: { finish: SignetFinish; reduce: boolean; onReady: () => void },
): Scene {
  const parsed = new SVGLoader().parse(SYMBOL);
  const groups = parsed.paths.map((p, i) => ({ i, shapes: SVGLoader.createShapes(p) })).filter((g) => g.shapes.length);
  if (!groups.length) throw new Error('no filled shapes');

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const canvas = renderer.domElement;
  Object.assign(canvas.style, { width: '100%', height: '100%', display: 'block', touchAction: 'pan-y' });
  stage.append(canvas);

  const disposables: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => { disposables.push(x); return x; };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 6.3);
  const env = keep(makeStudio(THREE, renderer));
  scene.environment = env.texture;

  const lights = new THREE.Group();
  scene.add(lights);
  const addLight = (c: number, k: number, x: number, y: number, z: number) => { const l = new THREE.DirectionalLight(c, k); l.position.set(x, y, z); lights.add(l); };
  addLight(0xfffaf5, 2.4, -3.5, 4.5, 3);
  addLight(0xe6efff, 1.65, 4, 1.2, -1.8);
  addLight(0xffffff, 0.62, -1, -3, 2);
  addLight(0xffffff, 0.9, -3, 2, -3);

  // Surface maps (seeded, so every visit looks the same).
  let seed = 9821;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return (seed >>> 0) / 4294967296; };
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const toTexture = (c: HTMLCanvasElement, srgb = false) => {
    const t = keep(new THREE.CanvasTexture(c));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = anisotropy;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  // Fine directional grain, like long machining marks.
  const streakMap = (size: number, fn: (row: number, streak: number, noise: number) => number) => {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const ctx = c.getContext('2d')!; const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      const row = rnd() - 0.5; let streak = row;
      for (let x = 0; x < size; x++) {
        streak = 0.987 * streak + 0.013 * (rnd() - 0.5);
        const v = Math.max(0, Math.min(255, fn(row, streak, rnd() - 0.5)));
        const i = (y * size + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return toTexture(c);
  };
  // Bead-blasted micro pits: relief and a faint albedo change, not glitter.
  const beadMaps = (size: number) => {
    const k = size / 1024;
    const c = document.createElement('canvas'); c.width = c.height = size;
    const ctx = c.getContext('2d')!; const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (rnd() - 0.5) * 42; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    ctx.putImageData(img, 0, 0);
    const dots = Math.round(23500 * k * k);
    for (let i = 0; i < dots; i++) {
      const x = rnd() * size, y = rnd() * size, r = Math.max(0.5, (0.55 + Math.pow(rnd(), 1.7) * 2.15) * k), v = Math.floor(30 + rnd() * 195);
      ctx.fillStyle = `rgba(${v},${v},${v},${0.28 + rnd() * 0.54})`;
      ctx.beginPath(); ctx.ellipse(x, y, r, r * (0.68 + rnd() * 0.55), rnd() * Math.PI, 0, Math.PI * 2); ctx.fill();
    }
    const albedo = document.createElement('canvas'); albedo.width = albedo.height = size;
    const actx = albedo.getContext('2d')!; const a = actx.createImageData(size, size);
    const hh = ctx.getImageData(0, 0, size, size).data;
    for (let i = 0; i < a.data.length; i += 4) { const v = Math.max(153, Math.min(255, 219 + (hh[i] - 128) * 0.65)); a.data[i] = a.data[i + 1] = a.data[i + 2] = v; a.data[i + 3] = 255; }
    actx.putImageData(a, 0, 0);
    return { height: toTexture(c), albedo: toTexture(albedo, true) };
  };
  const physical = (p: ThreeNS.MeshPhysicalMaterialParameters) => keep(new THREE.MeshPhysicalMaterial(p));

  const bead = beadMaps(512);
  const micro = streakMap(256, (r, s, n) => 128 + 2 * r + 2 * s + 14 * n);
  const rough = streakMap(256, (r, s, n) => 235 + 3 * r + 3 * s + 11 * n);
  // [faces, bevels/walls]
  const finishes: Record<SignetFinish, ThreeNS.Material[]> = {
    black: [
      physical({ color: 0x303236, map: bead.albedo, metalness: 0.38, roughness: 0.57, bumpMap: bead.height, bumpScale: 0.009, envMapIntensity: 1.05, specularIntensity: 0.78 }),
      physical({ color: 0x45484d, map: bead.albedo, metalness: 0.45, roughness: 0.48, bumpMap: bead.height, bumpScale: 0.008, envMapIntensity: 1.12, specularIntensity: 0.85 }),
    ],
    polished: [
      physical({ color: 0xf2f3f4, metalness: 1, roughness: 0.115, roughnessMap: rough, bumpMap: micro, bumpScale: 0.0002, envMapIntensity: 1.06 }),
      physical({ color: 0xe9ebed, metalness: 1, roughness: 0.14, roughnessMap: rough, bumpMap: micro, bumpScale: 0.00022, envMapIntensity: 1.08 }),
    ],
  };
  // The loose node: anodized vermilion (colour in the oxide, satin and fully metallic).
  const tint = new THREE.Color(VERMILION);
  const signal: ThreeNS.Material[] = [
    physical({ color: tint, metalness: 1, roughness: 0.3, roughnessMap: rough, bumpMap: micro, bumpScale: 0.0003, envMapIntensity: 1.15 }),
    physical({ color: tint.clone().lerp(new THREE.Color(0xffffff), 0.12), metalness: 1, roughness: 0.26, roughnessMap: rough, bumpMap: micro, bumpScale: 0.0003, envMapIntensity: 1.2 }),
  ];

  // Measure in the symbol's own units; depth and bevel scale with it.
  const bounds = new THREE.Box2();
  for (const g of groups) for (const sh of g.shapes) for (const p of sh.getPoints(8)) bounds.expandByPoint(p);
  const size = Math.max(bounds.max.x - bounds.min.x, bounds.max.y - bounds.min.y) || 1;
  const cx = (bounds.min.x + bounds.max.x) / 2, cy = (bounds.min.y + bounds.max.y) / 2;
  const depth = size * 0.09, bevel = size * 0.0045, unit = 2.7 / size;

  const model = new THREE.Group();
  scene.add(model);
  const metalMeshes: ThreeNS.Mesh[] = [];
  for (const g of groups) {
    // Nodes stand a little proud of the U, so overlapping faces never z-fight.
    const d = g.i === 0 ? depth : depth * 1.3;
    for (const shape of g.shapes) {
      const geo = keep(toCreasedNormals(new THREE.ExtrudeGeometry(shape, {
        depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.88, bevelSegments: 10, curveSegments: 64, steps: 1,
      }), Math.PI / 5));
      geo.translate(-cx, -cy, -d / 2);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / size, uv.getY(i) / size);
      uv.needsUpdate = true;
      geo.scale(unit, unit, unit);
      geo.rotateX(Math.PI); // SVG y points down
      const mesh = new THREE.Mesh(geo, g.i === SIGNAL_PATH ? signal : finishes[opts.finish]);
      if (g.i !== SIGNAL_PATH) metalMeshes.push(mesh);
      model.add(mesh);
    }
  }

  // ---- Motion
  const idleSpeed = opts.reduce ? 0 : IDLE_SPEED;
  let tilt = REST_TILT, turn = REST_TURN, targetTilt = tilt, targetTurn = turn, speed = idleSpeed;
  let dragging = false, dragSpeed = 0, lastX = 0, lastY = 0, lastMoveAt = 0;
  let onScreen = true, running = false, last = 0;
  model.rotation.set(tilt, turn, 0);

  const settled = () => !dragging && speed === 0 && Math.abs(targetTilt - tilt) < 1e-4 && Math.abs(targetTurn - turn) < 1e-4 && Math.abs(REST_TILT - targetTilt) < 1e-4;
  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!dragging) {
      speed += (idleSpeed - speed) * (1 - Math.exp(-dt * 1.8));
      if (Math.abs(speed - idleSpeed) < 1e-4) speed = idleSpeed;
      targetTurn += speed * dt;
      targetTilt += (REST_TILT - targetTilt) * (1 - Math.exp(-dt * 2.4));
    }
    const follow = 1 - Math.exp(-dt * 11);
    tilt += (targetTilt - tilt) * follow; turn += (targetTurn - turn) * follow;
    model.rotation.set(tilt, turn, 0);
    renderer.render(scene, camera);
    if (settled()) stop();
  };
  function run() {
    if (running || !onScreen || document.hidden) return;
    running = true; last = performance.now();
    renderer.setAnimationLoop(frame);
  }
  function stop() {
    if (!running) return;
    running = false;
    renderer.setAnimationLoop(null);
  }
  const renderOnce = () => renderer.render(scene, camera);
  const resize = () => {
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderOnce();
  };
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(box);
  resize();
  const seen = new IntersectionObserver((entries) => { onScreen = entries.some((e) => e.isIntersecting); if (onScreen) run(); else stop(); });
  seen.observe(box);
  const onVisibility = () => (document.hidden ? stop() : run());
  document.addEventListener('visibilitychange', onVisibility);

  // ---- Drag
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragging = true; dragSpeed = 0; lastX = e.clientX; lastY = e.clientY; lastMoveAt = performance.now();
    try { canvas.setPointerCapture(e.pointerId); } catch { /* works without capture */ }
    run();
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = (e.clientX - lastX) * DRAG_GAIN, dy = (e.clientY - lastY) * DRAG_GAIN;
    targetTurn += dx;
    targetTilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, targetTilt + dy));
    const dtMove = Math.max((now - lastMoveAt) / 1000, 1 / 240);
    dragSpeed = dragSpeed * 0.6 + (dx / dtMove) * 0.4;
    lastX = e.clientX; lastY = e.clientY; lastMoveAt = now;
  };
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    const idleFor = (performance.now() - lastMoveAt) / 1000;
    speed = opts.reduce ? 0 : Math.max(-6, Math.min(6, idleFor > 0.12 ? 0 : dragSpeed));
    run();
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('lostpointercapture', onUp);

  const setFinish = (f: SignetFinish) => {
    lights.visible = f !== 'polished';
    for (const m of metalMeshes) m.material = finishes[f];
    renderOnce();
  };
  setFinish(opts.finish);
  opts.onReady();
  run();

  return {
    setFinish,
    dispose: () => {
      stop();
      sizeObserver.disconnect(); seen.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('lostpointercapture', onUp);
      for (const d of disposables) d.dispose();
      renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    },
  };
}

/** Renders a small photo studio once and turns it into a prefiltered environment map. */
function makeStudio(THREE: typeof ThreeNS, renderer: ThreeNS.WebGLRenderer) {
  const width = 1024;
  const target = new THREE.WebGLRenderTarget(width, width / 2, {
    type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false,
  });
  target.texture.mapping = THREE.EquirectangularReflectionMapping;
  target.texture.colorSpace = THREE.LinearSRGBColorSpace;
  const shader = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 vUv;
const float PI=3.141592653589793;
float softbox(vec3 d,vec3 n,vec2 halfSize,float roll,float feather){
  n=normalize(n);float facing=dot(d,n);if(facing<=0.)return 0.;
  vec3 u=normalize(cross(vec3(0.,1.,0.),n));vec3 v=cross(n,u);
  vec2 p=vec2(dot(d,u),dot(d,v))/facing;
  float c=cos(roll),s=sin(roll);p=mat2(c,-s,s,c)*p;
  vec2 q=abs(p)-(halfSize-vec2(feather));
  float dist=length(max(q,0.))+min(max(q.x,q.y),0.)-feather;
  float edge=1.-smoothstep(-feather*.6,feather*.8,dist);
  float falloff=1.-.25*dot(p/halfSize,p/halfSize);
  return edge*clamp(falloff,.55,1.);
}
void main(){
  float phi=(vUv.x-.5)*2.*PI;float lat=(vUv.y-.5)*PI;
  vec3 d=vec3(cos(phi)*cos(lat),sin(lat),sin(phi)*cos(lat));
  vec3 l=vec3(.055,.059,.066)+vec3(.10,.105,.112)*smoothstep(-.9,.8,d.y);
  l+=vec3(3.15,3.18,3.2)*softbox(d,vec3(-.65,.42,.84),vec2(.47,.64),-.22,.075);
  l+=vec3(2.9,2.94,3.0)*softbox(d,vec3(.72,.22,.67),vec2(.16,.62),.33,.034);
  l+=vec3(1.5,1.52,1.55)*softbox(d,vec3(.14,.98,.12),vec2(.82,.36),.18,.12);
  l+=vec3(.85,.88,.91)*softbox(d,vec3(-.96,-.22,-.18),vec2(.38,.50),.21,.14);
  l+=vec3(2.6,2.62,2.66)*softbox(d,vec3(.45,.29,-.9),vec2(.43,.61),-.24,.06);
  l+=vec3(1.6,1.63,1.65)*softbox(d,vec3(-.54,.16,-.85),vec2(.14,.65),.48,.04);
  l+=vec3(.37,.39,.42)*softbox(d,vec3(.2,-.86,.46),vec2(.82,.40),-.1,.19);
  gl_FragColor=vec4(l,1.);
}`,
  });
  const room = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), shader);
  quad.frustumCulled = false;
  room.add(quad);
  const previous = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.render(room, new THREE.Camera());
  renderer.setRenderTarget(previous);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromEquirectangular(target.texture);
  pmrem.dispose(); quad.geometry.dispose(); shader.dispose(); target.dispose();
  return envMap;
}
