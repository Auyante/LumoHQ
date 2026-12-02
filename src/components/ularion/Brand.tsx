/**
 * Ularion brand marks (proposal, pending approval).
 *
 * Isotype: a U traced through three survey nodes (top-left, bottom, a shorter right arm) plus a
 * fourth, vermilion node floating above the right arm: "the point still to connect".
 * Wordmark: "ularıon" set in Anybody (wdth 100, wght 600); the tittle of the dotless ı is that same vermilion node.
 * Masters live in public/brand/*.svg; these components render the same geometry inline.
 */
import type { CSSProperties } from 'react';

export const ISOTYPE = {
  viewBox: '0 0 64 64',
  path: 'M16 12 V36 A16 16 0 0 0 48 36 V26',
  nodes: [
    [16, 12],
    [32, 52],
    [48, 26],
  ] as const,
  signal: [48, 11] as const,
};

type Tone = 'ink' | 'bone' | 'mono-ink' | 'mono-bone';

const toneColors: Record<Tone, { stroke: string; signal: string }> = {
  ink: { stroke: 'rgb(var(--ul-ink))', signal: 'rgb(var(--ul-signal))' },
  bone: { stroke: 'rgb(var(--ul-bone))', signal: 'rgb(var(--ul-signal))' },
  'mono-ink': { stroke: 'rgb(var(--ul-ink))', signal: 'rgb(var(--ul-ink))' },
  'mono-bone': { stroke: 'rgb(var(--ul-bone))', signal: 'rgb(var(--ul-bone))' },
};

/** The isotype. `animated` draws the stroke in, then drops the signal node into place (CSS only). */
export function Isotype({
  size = 32,
  tone = 'ink',
  animated = false,
  title,
  className,
}: {
  size?: number;
  tone?: Tone;
  animated?: boolean;
  title?: string;
  className?: string;
}) {
  const c = toneColors[tone];
  return (
    <svg
      width={size}
      height={size}
      viewBox={ISOTYPE.viewBox}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className={`${animated ? 'ul-iso-anim' : ''} ${className ?? ''}`}
    >
      <path d={ISOTYPE.path} fill="none" stroke={c.stroke} strokeWidth={5} strokeLinecap="square" pathLength={1} className="ul-iso-stroke" />
      {ISOTYPE.nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={5.5} fill={c.stroke} className="ul-iso-node" style={{ '--i': i } as CSSProperties} />
      ))}
      <circle cx={ISOTYPE.signal[0]} cy={ISOTYPE.signal[1]} r={5.5} fill={c.signal} className="ul-iso-signal" />
    </svg>
  );
}

/**
 * The wordmark as live text, so it stays crisp and selectable. The tittle offsets come from
 * Anybody metrics (UPM 2000, ascender 1590, descender 480, x-height 1186, i-dot top 1529): with
 * line-height 1 the baseline sits 0.78em below the top of the line box, so a node centred 0.70em
 * above the baseline starts at about 0 from the top.
 */
export function Wordmark({ className, tone = 'ink' }: { className?: string; tone?: 'ink' | 'bone' }) {
  return (
    <span
      className={`inline-block whitespace-nowrap font-display font-semibold leading-none tracking-[-0.035em] ${tone === 'bone' ? 'text-ul-bone' : 'text-ul-ink'} ${className ?? ''}`}
      style={{ fontStretch: '100%' }}
    >
      <span className="sr-only">Ularion</span>
      <span aria-hidden>
        ular
        <span className="relative inline-block">
          {'ı'}
          <span className="absolute left-1/2 top-[-0.005em] block size-[0.17em] -translate-x-1/2 rounded-full bg-ul-signal" />
        </span>
        on
      </span>
    </span>
  );
}

/** Isotype + wordmark lockup for headers. */
export function Lockup({ tone = 'ink', size = 22, className }: { tone?: 'ink' | 'bone'; size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[0.45em] ${className ?? ''}`} style={{ fontSize: size }}>
      <Isotype size={Math.round(size * 1.25)} tone={tone} />
      <Wordmark tone={tone} />
    </span>
  );
}
