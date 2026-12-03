'use client';

/**
 * Hero signature: a 3D point cloud (projected on a 2D canvas, no WebGL needed) whose nearby points
 * link up like a constellation. Scroll progress `p` (0→1) pulls every point to a target: some trace
 * the Ularion isotype, the rest settle into a survey lattice.
 *
 * Two compositions, chosen by the same breakpoint as the layout (lg = 1024px):
 *  - "pinned" (desktop): full-panel canvas behind the copy. The mark is placed in the free space to the
 *    right of the copy, measured from the copy's real text boxes, so it never runs into the headline.
 *  - "stage" (phones/tablets): the canvas is its own block under the copy. Cloud, lattice and mark are
 *    laid out for that box (mark centred and large), not a shrunken desktop frame.
 *
 * All positions are blended in pixel space (cloud → target), so each composition lays out its own
 * targets. Cost: ≤150 points (84 on the stage), link strokes and point fills batched by alpha level
 * (≈40 draw calls per frame instead of hundreds). Paused off-screen and when the tab is hidden.
 *
 * Fallbacks:
 *  - prefers-reduced-motion: one static frame of the assembled mark, repainted only on resize.
 *  - low-capability devices (≤2 GB memory, ≤2 cores, or Save-Data): no idle drift; frames are drawn
 *    only while the assembly is catching up with the scroll, then the loop sleeps.
 */
import { useEffect, useRef } from 'react';

type Pt = { hx: number; hy: number; hz: number; ix: number; iy: number; lu: number; lv: number; iso: boolean; seed: number };

export type FieldStats = { nodes: number; links: number; assembly: number };

const INK = '18,19,20';
const SIGNAL = '255,74,28';
const LEVELS = 20; // alpha quantisation for batched drawing
/** Pinned (desktop) composition: wide enough AND tall enough for the copy beside the mark. Mirrors the `pin` screen in tailwind.config.ts. */
export const PIN_QUERY = '(min-width: 1024px) and (min-height: 700px)';

/** Samples the isotype path (64-unit box) into points, in mark units (≈[-0.62,0.77]). */
function isotypeTargets(n: number) {
  // Path: M16 12 V36 A16 16 0 0 0 48 36 V26  → left arm, bottom arc, right arm.
  const seg: [number, number][] = [];
  const left = 24, arc = Math.PI * 16, right = 10;
  const total = left + arc + right;
  for (let i = 0; i < n; i++) {
    const d = (i / (n - 1)) * total;
    if (d <= left) seg.push([16, 12 + d]);
    else if (d <= left + arc) {
      const a = Math.PI - ((d - left) / arc) * Math.PI; // from 180° to 0° going through the bottom
      seg.push([32 + 16 * Math.cos(a), 36 + 16 * Math.sin(a)]);
    } else seg.push([48, 36 - (d - left - arc)]);
  }
  return seg.map(([x, y]) => [(x - 32) / 26, (y - 32) / 26] as const);
}

function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Right edge (px, relative to `origin`) of the visible text inside `el`, ignoring empty block width. */
function textRightEdge(el: HTMLElement, origin: DOMRect) {
  let right = 0;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent?.trim()) continue;
    range.selectNodeContents(n);
    for (const r of Array.from(range.getClientRects())) if (r.width > 0) right = Math.max(right, r.right - origin.left);
  }
  // Buttons and decorative nodes carry padding/size beyond their text.
  el.querySelectorAll<HTMLElement>('a, [aria-hidden="true"]').forEach((a) => {
    const r = a.getBoundingClientRect();
    if (r.width > 0) right = Math.max(right, r.right - origin.left);
  });
  return right;
}

export function ConstellationField({
  progressRef,
  onStats,
  label,
  className,
  safeRef,
}: {
  /** Read every frame: 0 = scattered cloud, 1 = assembled mark. */
  progressRef: React.MutableRefObject<number>;
  onStats?: (s: FieldStats) => void;
  label: string;
  className?: string;
  /** Desktop only: the copy block the mark must stay clear of. */
  safeRef?: React.RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    // Safari exposes neither deviceMemory nor Save-Data, so frame times below also switch this on.
    let lowPower = (nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2 || !!nav.connection?.saveData;
    const lgMq = window.matchMedia(PIN_QUERY);
    let disposed = false;

    let w = 0, h = 0, dpr = 1, pinned = true;
    let builtFor: boolean | null = null; // population is rebuilt only when the composition changes
    let pts: Pt[] = [];
    let proj: { x: number; y: number; z: number; iso: boolean }[] = [];
    // Layout of the current composition (px).
    const L = { ccx: 0, ccy: 0, cs: 1, mcx: 0, mcy: 0, ms: 1, lcx: 0, lcy: 0, lw: 1, lh: 1, thr: 80 };
    const pointer = { x: -9999, y: -9999, active: false, nx: 0, ny: 0 };
    const tap = { x: 0, y: 0, t0: -Infinity }; // touch: a tap sends a short vermilion pulse through nearby points
    let raf = 0, running = false, inView = true, pageVisible = !document.hidden;
    let last = performance.now(), t = 0, statT = 0, drawn = false, lastScroll = 0, lastMove = 0;
    let lastStats = '';
    const bench = { n: 0, sum: 0 };
    let pShown = reduce ? 1 : Math.max(0, Math.min(1, progressRef.current));
    const linkB: number[][] = Array.from({ length: LEVELS + 1 }, () => []);
    const dotB: number[][] = Array.from({ length: LEVELS + 1 }, () => []);

    const layout = () => {
      if (pinned) {
        const top = 72, bottom = h - 76; // kicker row / HUD
        let copyRight = w * 0.52;
        const safe = safeRef?.current;
        if (safe) copyRight = textRightEdge(safe, canvas.getBoundingClientRect()) || copyRight;
        const left = copyRight + 40, right = w - 56;
        // Sized to the free gap (no minimum that could push it into the copy).
        const ms = Math.max(40, Math.min((right - left) / 2 / 0.78, (bottom - top) / 2 / 0.95, 330));
        L.ms = ms;
        L.mcx = Math.min(right - ms * 0.78, Math.max(left + ms * 0.78, (left + right) / 2));
        L.mcy = (top + bottom) / 2;
        L.ccx = L.mcx; L.ccy = L.mcy; L.cs = Math.min(w * 0.3, h * 0.42);
        L.lcx = w * 0.5; L.lcy = L.mcy; L.lw = w * 0.84; L.lh = (bottom - top) * 0.92;
        L.thr = 92;
      } else {
        L.ms = Math.min((w * 0.5 * 0.8) / 0.72, (h * 0.5 * 0.82) / 0.9);
        L.mcx = w / 2; L.mcy = h / 2;
        L.ccx = w / 2; L.ccy = h / 2; L.cs = Math.min(w * 0.29, h * 0.34);
        L.lcx = w / 2; L.lcy = h / 2; L.lw = w * 0.9; L.lh = h * 0.86;
        L.thr = Math.max(54, Math.min(78, Math.min(w, h) * 0.16));
      }
      // Mark box in canvas px (half-extents 0.78·ms × 0.95·ms): read by scripts/ularion-hero-pruebas.cjs.
      canvas.dataset.mark = `${Math.round(L.mcx)},${Math.round(L.mcy)},${Math.round(L.ms)}`;
      // Lattice grid follows the box's aspect ratio.
      const lat = pts.filter((q) => !q.iso);
      const cols = Math.max(3, Math.round(Math.sqrt((lat.length * L.lw) / L.lh)));
      const rows = Math.ceil(lat.length / cols);
      lat.forEach((q, k) => {
        q.lu = ((k % cols) + 0.5) / cols - 0.5;
        q.lv = (Math.floor(k / cols) + 0.5) / rows - 0.5;
      });
    };

    const setup = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      pinned = lgMq.matches;
      w = r.width; h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : pinned ? 2 : 1.5);
      const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }

      if (builtFor !== pinned) {
        builtFor = pinned;
        const total = pinned ? 150 : 84;
        const isoN = pinned ? 44 : 32;
        const rnd = rand(20261201);
        const iso = isotypeTargets(isoN);
        pts = [];
        for (let i = 0; i < total; i++) {
          // Home: an ellipsoid cloud, denser toward the middle.
          const u = rnd() * Math.PI * 2, v = Math.acos(2 * rnd() - 1), rr = Math.cbrt(rnd());
          const isIso = i < isoN;
          pts.push({
            hx: Math.sin(v) * Math.cos(u) * rr * 1.7,
            hy: Math.cos(v) * rr * 1.05,
            hz: Math.sin(v) * Math.sin(u) * rr * 1.1,
            ix: isIso ? iso[i][0] : 0, iy: isIso ? iso[i][1] : 0, lu: 0, lv: 0,
            iso: isIso, seed: rnd() * 1000,
          });
        }
        proj = pts.map((q) => ({ x: 0, y: 0, z: 0, iso: q.iso }));
      }
      layout();
    };

    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const lv = (a: number) => Math.max(0, Math.min(LEVELS, Math.round(a * LEVELS)));

    const frame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(64, now - last); last = now;
      // Measured fallback: if the first ~40 animated frames average over 34 ms, drop to low-power mode.
      if (!lowPower && !reduce && bench.n < 40 && dt > 0) {
        bench.sum += dt; bench.n++;
        if (bench.n === 40 && bench.sum / 40 > 34) { lowPower = true; setup(); }
      }
      if (!reduce && !lowPower) t += dt / 1000;
      const target = reduce ? 1 : Math.max(0, Math.min(1, progressRef.current));
      // Displayed progress eases toward the scroll value: touch momentum reads as one continuous motion.
      pShown += (target - pShown) * (1 - Math.exp(-dt / 110));
      if (reduce || Math.abs(target - pShown) < 0.0005) pShown = target;
      const p = pShown;
      const e = ease(p);
      const free = 1 - e;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Rotation: slow drift + pointer lean, fading out as the mark assembles.
      const ay = (t * 0.12 + pointer.nx * 0.5) * free;
      const ax = (Math.sin(t * 0.21) * 0.12 + pointer.ny * 0.3) * free;
      const cosy = Math.cos(ay), siny = Math.sin(ay), cosx = Math.cos(ax), sinx = Math.sin(ax);

      for (let i = 0; i < pts.length; i++) {
        const q = pts[i];
        const wob = Math.sin(t * 0.6 + q.seed) * 0.03 * free;
        const x = q.hx, y = q.hy + wob, z = q.hz;
        const x1 = x * cosy - z * siny, z1 = x * siny + z * cosy;
        const y1 = y * cosx - z1 * sinx, z2 = y * sinx + z1 * cosx;
        const persp = 2.6 / (2.6 + z2);
        const cx = L.ccx + x1 * L.cs * persp, cy = L.ccy + y1 * L.cs * persp;
        const tx = q.iso ? L.mcx + q.ix * L.ms : L.lcx + q.lu * L.lw;
        const ty = q.iso ? L.mcy + q.iy * L.ms : L.lcy + q.lv * L.lh;
        const tz = q.iso ? 0 : 0.9;
        const o = proj[i];
        o.x = cx + (tx - cx) * e; o.y = cy + (ty - cy) * e; o.z = z2 + (tz - z2) * e;
      }

      // Links between nearby points; the threshold tightens as the mark assembles, so the cloud's web
      // dissolves into the lattice while iso points stay chained along the path.
      const thr = L.thr * (1 - e * 0.45);
      const thr2 = thr * thr;
      let links = 0;
      for (let i = 0; i < proj.length; i++) {
        const a = proj[i];
        for (let j = i + 1; j < proj.length; j++) {
          const b = proj[j];
          if (e > 0.6 && a.iso !== b.iso) continue;
          const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 > thr2) continue;
          const k = 1 - Math.sqrt(d2) / thr;
          const depth = 0.55 + 0.45 * (1 - (a.z + b.z + 2) / 4);
          const alpha = a.iso && b.iso && e > 0.3 ? 0.25 + 0.5 * e : k * 0.32 * depth * (1 - e * 0.55);
          const l = lv(alpha);
          if (l) linkB[l].push(a.x, a.y, b.x, b.y);
          links++;
        }
      }
      ctx.lineWidth = 1;
      for (let l = 1; l <= LEVELS; l++) {
        const s = linkB[l];
        if (!s.length) continue;
        ctx.strokeStyle = `rgba(${INK},${(l / LEVELS).toFixed(2)})`;
        ctx.beginPath();
        for (let k = 0; k < s.length; k += 4) { ctx.moveTo(s[k], s[k + 1]); ctx.lineTo(s[k + 2], s[k + 3]); }
        ctx.stroke();
        s.length = 0;
      }

      // The assembled mark itself, drawn over the chained points once it has formed.
      if (e > 0.75) {
        const k = (e - 0.75) / 0.25;
        const mx = (u: number) => L.mcx + ((u - 32) / 26) * L.ms;
        const my = (u: number) => L.mcy + ((u - 32) / 26) * L.ms;
        ctx.strokeStyle = `rgba(${INK},${k.toFixed(3)})`;
        ctx.lineWidth = Math.max(3, L.ms * 0.075);
        ctx.lineCap = 'square';
        ctx.beginPath();
        ctx.moveTo(mx(16), my(12));
        ctx.lineTo(mx(16), my(36));
        ctx.arc(mx(32), my(36), (16 / 26) * L.ms, Math.PI, 0, true);
        ctx.lineTo(mx(48), my(26));
        ctx.stroke();
        ctx.fillStyle = `rgba(${INK},${k.toFixed(3)})`;
        ctx.beginPath();
        for (const [nx, ny] of [[16, 12], [32, 52], [48, 26]]) {
          ctx.moveTo(mx(nx) + L.ms * 0.085, my(ny));
          ctx.arc(mx(nx), my(ny), L.ms * 0.085, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      // Points, batched by alpha.
      for (let i = 0; i < proj.length; i++) {
        const a = proj[i];
        const depth = 1 - (a.z + 1.2) / 2.4;
        const r = (a.iso ? 2.2 : 1.6) + depth * 1.2 + (a.iso ? e * 0.8 : 0);
        const alpha = a.iso ? 0.55 + 0.45 * e : (0.35 + 0.5 * depth) * (1 - e * 0.35);
        const l = lv(alpha);
        if (l) dotB[l].push(a.x, a.y, r);
      }
      for (let l = 1; l <= LEVELS; l++) {
        const s = dotB[l];
        if (!s.length) continue;
        ctx.fillStyle = `rgba(${INK},${(l / LEVELS).toFixed(2)})`;
        ctx.beginPath();
        for (let k = 0; k < s.length; k += 3) { ctx.moveTo(s[k] + s[k + 2], s[k + 1]); ctx.arc(s[k], s[k + 1], s[k + 2], 0, Math.PI * 2); }
        ctx.fill();
        s.length = 0;
      }

      // The signal node: wanders through the cloud, then lands on top of the right arm.
      const wx = L.ccx + Math.sin(t * 0.37) * 1.1 * L.cs, wy = L.ccy + Math.cos(t * 0.29) * 0.6 * L.cs;
      const sx = wx + (L.mcx + ((48 - 32) / 26) * L.ms - wx) * e;
      const sy = wy + (L.mcy + ((11 - 32) / 26) * L.ms - wy) * e;
      const sr = Math.max(5, L.ms * 0.085 * (0.6 + 0.4 * e));

      // Pointer links (vermilion): the visitor is a node. Mouse follows; a touch tap leaves a fading pulse.
      const tapK = Math.max(0, 1 - (now - tap.t0) / 1400);
      const src = pointer.active && e < 0.95 ? { x: pointer.x, y: pointer.y, k: 1 - e } : tapK > 0 ? { x: tap.x, y: tap.y, k: tapK } : null;
      if (src) {
        const pr = pinned ? 150 : 120;
        ctx.lineWidth = 1.2;
        for (const a of proj) {
          const d = Math.hypot(a.x - src.x, a.y - src.y);
          if (d > pr) continue;
          ctx.strokeStyle = `rgba(${SIGNAL},${((1 - d / pr) * 0.85 * src.k).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(src.x, src.y); ctx.lineTo(a.x, a.y); ctx.stroke();
          links++;
        }
        const dS = Math.hypot(sx - src.x, sy - src.y);
        if (dS < pr * 1.6) {
          ctx.strokeStyle = `rgba(${SIGNAL},${((1 - dS / (pr * 1.6)) * src.k).toFixed(3)})`;
          ctx.setLineDash([4, 5]);
          ctx.beginPath(); ctx.moveTo(src.x, src.y); ctx.lineTo(sx, sy); ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.fillStyle = `rgba(${SIGNAL},${src.k.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(src.x, src.y, 3.5, 0, Math.PI * 2); ctx.fill();
      }

      // Signal node with a slow sonar ring (only while animating).
      const ring = reduce || lowPower ? 0 : (t % 2.4) / 2.4;
      if (ring > 0) {
        ctx.strokeStyle = `rgba(${SIGNAL},${(0.5 * (1 - ring)).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(sx, sy, sr * (1 + ring * 2.2), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = `rgb(${SIGNAL})`;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();

      if (!drawn) { drawn = true; canvas.dataset.ready = 'true'; }

      // Settled = assembly caught up, no pulse, no recent scroll (Hero publishes progress a frame later) or mouse move.
      const settled = pShown === target && tapK === 0 && now - lastScroll > 160 && now - lastMove > 120;
      if (onStats && (now - statT > 200 || settled)) {
        statT = now;
        const key = `${pts.length + 1}|${links}|${Math.round(p * 100)}`;
        if (key !== lastStats) { lastStats = key; onStats({ nodes: pts.length + 1, links, assembly: Math.round(p * 100) }); }
      }

      // Keep going while animated; low-power devices sleep once the assembly has caught up.
      if (!reduce && inView && pageVisible && !(lowPower && settled)) raf = requestAnimationFrame(frame);
      else running = false;
    };

    const paintOnce = () => { cancelAnimationFrame(raf); running = false; last = performance.now(); frame(last); };
    const kick = () => {
      if (reduce || disposed) return;
      if (!inView || !pageVisible) { cancelAnimationFrame(raf); running = false; return; }
      if (running) return;
      running = true; last = performance.now(); raf = requestAnimationFrame(frame);
    };

    setup();
    if (reduce) paintOnce(); else kick();

    // A resize clears the bitmap; reduced motion repaints its static frame, everything else re-kicks.
    const onResize = () => { setup(); if (reduce) paintOnce(); else { cancelAnimationFrame(raf); running = false; kick(); } };
    const ro = new ResizeObserver(onResize);
    ro.observe(canvas);
    const safeEl = safeRef?.current;
    if (safeEl) ro.observe(safeEl);
    lgMq.addEventListener('change', onResize);
    document.fonts?.ready.then(() => { if (!disposed) onResize(); }).catch(() => {});

    const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; kick(); });
    io.observe(canvas);

    const onVis = () => { pageVisible = !document.hidden; kick(); };
    document.addEventListener('visibilitychange', onVis);
    // Low-power mode has no idle loop, so scrolling has to wake it.
    const onScroll = () => { lastScroll = performance.now(); if (lowPower) kick(); };
    window.addEventListener('scroll', onScroll, { passive: true });

    const onMove = (ev: PointerEvent) => {
      // Touch is ignored here: a scroll gesture would otherwise yank the cloud's tilt (nx/ny).
      if (!inView || reduce || ev.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect();
      pointer.x = ev.clientX - r.left; pointer.y = ev.clientY - r.top;
      pointer.active = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= r.width && pointer.y <= r.height;
      pointer.nx = (pointer.x / r.width - 0.5) * 2; pointer.ny = (pointer.y / r.height - 0.5) * 2;
      lastMove = performance.now();
      if (lowPower) kick();
    };
    const onLeave = () => { pointer.active = false; };
    // Taps (not scroll gestures: those end in pointercancel or travel) pulse from the touch point.
    const down = { id: -1, x: 0, y: 0, t: 0 };
    const onDown = (ev: PointerEvent) => { down.id = ev.pointerId; down.x = ev.clientX; down.y = ev.clientY; down.t = performance.now(); };
    const onCancel = () => { down.id = -1; };
    const onUp = (ev: PointerEvent) => {
      if (reduce || ev.pointerType === 'mouse' || ev.pointerId !== down.id) return;
      down.id = -1;
      if (Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 10 || performance.now() - down.t > 400) return;
      const r = canvas.getBoundingClientRect();
      tap.x = ev.clientX - r.left; tap.y = ev.clientY - r.top; tap.t0 = performance.now();
      kick();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerdown', onDown, { passive: true });
    canvas.addEventListener('pointerup', onUp, { passive: true });
    canvas.addEventListener('pointercancel', onCancel, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      lgMq.removeEventListener('change', onResize);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onCancel);
    };
  }, [progressRef, onStats, safeRef]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className={`opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-100 motion-reduce:transition-none ${className ?? ''}`}
    />
  );
}
