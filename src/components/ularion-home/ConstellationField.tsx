'use client';

/**
 * Hero signature: a 3D point cloud (projected on a 2D canvas, no WebGL needed) whose nearby points
 * link up like a constellation. Scroll progress `p` (0→1) pulls every point to a target: some trace
 * the Ularion isotype, the rest settle into a survey lattice. The pointer is a node too: it links to
 * the points around it in vermilion.
 *
 * Cheap on purpose: ≤150 points, O(n²) link test per frame (~11k pairs), paused off-screen and when
 * the tab is hidden. prefers-reduced-motion renders the assembled state once, no loop.
 */
import { useEffect, useRef } from 'react';

type Pt = { hx: number; hy: number; hz: number; tx: number; ty: number; tz: number; iso: boolean; seed: number };

export type FieldStats = { nodes: number; links: number; assembly: number };

const INK = [18, 19, 20];
const SIGNAL = [255, 74, 28];

/** Samples the isotype path (64-unit box) into points, mapped to [-1,1]-ish world units. */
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

export function ConstellationField({
  progressRef,
  onStats,
  label,
  className,
}: {
  /** Read every frame: 0 = scattered cloud, 1 = assembled mark. */
  progressRef: React.MutableRefObject<number>;
  onStats?: (s: FieldStats) => void;
  label: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = 1, mobile = false;
    let pts: Pt[] = [];
    const signal = { x: 0, y: 0, z: 0 };
    const pointer = { x: -9999, y: -9999, active: false, nx: 0, ny: 0 };
    // Two independent conditions: the hero is on screen AND the tab is visible.
    let raf = 0, inView = true, pageVisible = !document.hidden, last = performance.now(), t = 0, statT = 0;
    let builtFor: boolean | null = null; // population is rebuilt only when the mobile/desktop size class changes
    let proj: { x: number; y: number; z: number; iso: boolean }[] = [];
    // Displayed progress eases toward the scroll value, so touch momentum (scroll events arriving in
    // bursts on phones) reads as one continuous motion instead of steps.
    let pShown = Math.max(0, Math.min(1, progressRef.current));
    // Link strokes are batched by alpha level: one stroke() per level instead of one per link.
    const LEVELS = 24;
    const buckets: number[][] = Array.from({ length: LEVELS + 1 }, () => []);

    const setup = () => {
      const r = canvas.getBoundingClientRect();
      mobile = r.width < 768;
      const nextDpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      // Skip no-op resizes: assigning canvas.width reallocates and clears the bitmap.
      if (r.width === w && r.height === h && nextDpr === dpr && builtFor === mobile) return;
      w = r.width; h = r.height; dpr = nextDpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (builtFor === mobile) return;
      builtFor = mobile;

      const total = mobile ? 78 : 150;
      const isoN = mobile ? 30 : 44;
      const rnd = rand(20261201);
      const iso = isotypeTargets(isoN);
      const latticeN = total - isoN;
      const cols = mobile ? 6 : 12;
      const rows = Math.ceil(latticeN / cols);
      pts = [];
      for (let i = 0; i < total; i++) {
        // Home: an ellipsoid cloud, denser toward the middle.
        const u = rnd() * Math.PI * 2, v = Math.acos(2 * rnd() - 1), rr = Math.cbrt(rnd());
        const hx = Math.sin(v) * Math.cos(u) * rr * 1.7;
        const hy = Math.cos(v) * rr * 1.05;
        const hz = Math.sin(v) * Math.sin(u) * rr * 1.1;
        let tx: number, ty: number;
        const isIso = i < isoN;
        if (isIso) [tx, ty] = iso[i];
        else {
          const k = i - isoN, c = k % cols, rw = Math.floor(k / cols);
          tx = ((c + 0.5) / cols - 0.5) * (mobile ? 2.6 : 4.4);
          ty = ((rw + 0.5) / rows - 0.5) * 2.3;
        }
        pts.push({ hx, hy, hz, tx, ty, tz: isIso ? 0 : 0.9, iso: isIso, seed: rnd() * 1000 });
      }
      proj = pts.map((q) => ({ x: 0, y: 0, z: 0, iso: q.iso }));
    };

    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

    const frame = (now: number) => {
      const dt = Math.min(64, now - last); last = now;
      if (!reduce) t += dt / 1000;
      const target = reduce ? 1 : Math.max(0, Math.min(1, progressRef.current));
      pShown += (target - pShown) * (1 - Math.exp(-dt / 110));
      if (reduce || Math.abs(target - pShown) < 0.0005) pShown = target;
      const p = pShown;
      const e = ease(p);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Where the assembled mark sits: right of the copy on desktop, behind it on phones.
      const cx = mobile ? w * 0.5 : w * 0.68;
      const cy = mobile ? h * 0.75 : h * 0.5;
      const scale = mobile ? Math.min(w, h) * 0.27 : Math.min(w * 0.3, h * 0.42);
      const markScale = mobile ? scale * 0.9 : scale * 0.8;

      // Rotation: slow drift + pointer lean, fading out as the mark assembles.
      const free = 1 - e;
      const ay = (t * 0.12 + pointer.nx * 0.5) * free;
      const ax = (Math.sin(t * 0.21) * 0.12 + pointer.ny * 0.3) * free;
      const cosy = Math.cos(ay), siny = Math.sin(ay), cosx = Math.cos(ax), sinx = Math.sin(ax);

      for (let i = 0; i < pts.length; i++) {
        const q = pts[i];
        const wob = reduce ? 0 : Math.sin(t * 0.6 + q.seed) * 0.03 * free;
        // Cloud position rotated; target position flat (facing the viewer).
        let x = q.hx, y = q.hy + wob, z = q.hz;
        const x1 = x * cosy - z * siny, z1 = x * siny + z * cosy;
        const y1 = y * cosx - z1 * sinx, z2 = y * sinx + z1 * cosx;
        const s = q.iso ? markScale : scale;
        const txp = q.iso ? q.tx : q.tx * (mobile ? 0.55 : 0.62);
        x = x1 + (txp - x1) * e;
        y = y1 + (q.ty - y1) * e;
        z = z2 + (q.tz - z2) * e;
        const persp = 2.6 / (2.6 + z);
        const ox = q.iso ? 0 : (mobile ? 0 : -(w * 0.18) / scale) * e; // lattice slides left under the copy
        const o = proj[i];
        o.x = cx + (x + ox) * s * persp; o.y = cy + y * s * persp; o.z = z;
      }

      // Links between nearby points; the threshold tightens as the mark assembles, so the cloud's web
      // dissolves into the lattice while iso points stay chained along the path.
      const thr = (mobile ? 58 : 92) * (1 - e * 0.45); // tighter on phones: ~3k pair tests, far fewer strokes
      const thr2 = thr * thr;
      let links = 0;
      ctx.lineWidth = 1;
      for (let i = 0; i < proj.length; i++) {
        const a = proj[i];
        for (let j = i + 1; j < proj.length; j++) {
          const b = proj[j];
          if (e > 0.6 && a.iso !== b.iso) continue;
          const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 > thr2) continue;
          const k = 1 - Math.sqrt(d2) / thr;
          const depth = 0.55 + 0.45 * (1 - (a.z + b.z + 2) / 4);
          const isoLink = a.iso && b.iso && e > 0.3;
          const alpha = isoLink ? 0.25 + 0.5 * e : k * 0.32 * depth * (1 - e * 0.55);
          const lv = Math.round(Math.min(1, alpha) * LEVELS);
          if (lv > 0) buckets[lv].push(a.x, a.y, b.x, b.y);
          links++;
        }
      }
      for (let lv = 1; lv <= LEVELS; lv++) {
        const seg = buckets[lv];
        if (!seg.length) continue;
        ctx.strokeStyle = `rgba(${INK[0]},${INK[1]},${INK[2]},${(lv / LEVELS).toFixed(3)})`;
        ctx.beginPath();
        for (let s = 0; s < seg.length; s += 4) { ctx.moveTo(seg[s], seg[s + 1]); ctx.lineTo(seg[s + 2], seg[s + 3]); }
        ctx.stroke();
        seg.length = 0;
      }

      // The assembled mark itself, drawn over the chained points once it has formed.
      if (e > 0.75) {
        const k = (e - 0.75) / 0.25;
        const mx = (u: number) => cx + ((u - 32) / 26) * markScale;
        const my = (u: number) => cy + ((u - 32) / 26) * markScale;
        ctx.strokeStyle = `rgba(${INK[0]},${INK[1]},${INK[2]},${k.toFixed(3)})`;
        ctx.lineWidth = Math.max(3, markScale * 0.075);
        ctx.lineCap = 'square';
        ctx.beginPath();
        ctx.moveTo(mx(16), my(12));
        ctx.lineTo(mx(16), my(36));
        ctx.arc(mx(32), my(36), (16 / 26) * markScale, Math.PI, 0, true);
        ctx.lineTo(mx(48), my(26));
        ctx.stroke();
        ctx.fillStyle = `rgba(${INK[0]},${INK[1]},${INK[2]},${k.toFixed(3)})`;
        for (const [nx, ny] of [[16, 12], [32, 52], [48, 26]]) {
          ctx.beginPath(); ctx.arc(mx(nx), my(ny), markScale * 0.085, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Points.
      for (let i = 0; i < proj.length; i++) {
        const a = proj[i];
        const depth = 1 - (a.z + 1.2) / 2.4;
        const r = (a.iso ? 2.2 : 1.6) + depth * 1.2 + (a.iso ? e * 0.8 : 0);
        const alpha = a.iso ? 0.55 + 0.45 * e : (0.35 + 0.5 * depth) * (1 - e * 0.35);
        ctx.fillStyle = `rgba(${INK[0]},${INK[1]},${INK[2]},${alpha.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(a.x, a.y, r, 0, Math.PI * 2); ctx.fill();
      }

      // The signal node: wanders through the cloud, then lands on top of the right arm.
      const wx = Math.sin(t * 0.37) * 1.1, wy = Math.cos(t * 0.29) * 0.6;
      signal.x = wx + ((48 - 32) / 26 - wx) * e;
      signal.y = wy + ((11 - 32) / 26 - wy) * e;
      const sx = cx + signal.x * markScale, sy = cy + signal.y * markScale;
      const sr = Math.max(5, markScale * 0.085 * (0.6 + 0.4 * e));

      // Pointer links (vermilion): the visitor is a node.
      if (pointer.active && e < 0.95) {
        const pr = mobile ? 110 : 150;
        ctx.lineWidth = 1.2;
        for (const a of proj) {
          const dx = a.x - pointer.x, dy = a.y - pointer.y, d = Math.hypot(dx, dy);
          if (d > pr) continue;
          ctx.strokeStyle = `rgba(${SIGNAL[0]},${SIGNAL[1]},${SIGNAL[2]},${((1 - d / pr) * 0.85 * (1 - e)).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(pointer.x, pointer.y); ctx.lineTo(a.x, a.y); ctx.stroke();
          links++;
        }
        const dS = Math.hypot(sx - pointer.x, sy - pointer.y);
        if (dS < pr * 1.6) {
          ctx.strokeStyle = `rgba(${SIGNAL[0]},${SIGNAL[1]},${SIGNAL[2]},${(1 - dS / (pr * 1.6)).toFixed(3)})`;
          ctx.setLineDash([4, 5]);
          ctx.beginPath(); ctx.moveTo(pointer.x, pointer.y); ctx.lineTo(sx, sy); ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.fillStyle = `rgb(${SIGNAL.join(',')})`;
        ctx.beginPath(); ctx.arc(pointer.x, pointer.y, 3.5, 0, Math.PI * 2); ctx.fill();
      }

      // Signal node with a slow sonar ring.
      const ring = reduce ? 0 : (t % 2.4) / 2.4;
      if (ring > 0) {
        ctx.strokeStyle = `rgba(${SIGNAL[0]},${SIGNAL[1]},${SIGNAL[2]},${(0.5 * (1 - ring)).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(sx, sy, sr * (1 + ring * 2.2), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = `rgb(${SIGNAL.join(',')})`;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();

      if (onStats && now - statT > 200) {
        statT = now;
        onStats({ nodes: pts.length + 1, links, assembly: Math.round(p * 100) });
      }

      if (!reduce && inView && pageVisible) raf = requestAnimationFrame(frame);
    };

    const start = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); };
    // Animated mode runs only while both conditions hold; reduced motion paints a single static frame.
    const sync = () => { if (!reduce && inView && pageVisible) start(); else if (!reduce) cancelAnimationFrame(raf); };

    setup();
    start();

    // A resize clears the bitmap, so the static (reduced-motion) frame must be repainted too.
    const ro = new ResizeObserver(() => { setup(); if (reduce) start(); else sync(); });
    ro.observe(canvas);

    const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; sync(); });
    io.observe(canvas);

    const onVis = () => { pageVisible = !document.hidden; sync(); };
    document.addEventListener('visibilitychange', onVis);

    const onMove = (ev: PointerEvent) => {
      // Touch is ignored entirely: a scroll gesture would otherwise yank the cloud's tilt (nx/ny).
      if (!inView || reduce || ev.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect();
      pointer.x = ev.clientX - r.left; pointer.y = ev.clientY - r.top;
      pointer.active = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= r.width && pointer.y <= r.height;
      pointer.nx = (pointer.x / r.width - 0.5) * 2; pointer.ny = (pointer.y / r.height - 0.5) * 2;
    };
    const onLeave = () => { pointer.active = false; };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [progressRef, onStats]);

  return <canvas ref={canvasRef} role="img" aria-label={label} className={className} />;
}
