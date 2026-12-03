import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    screens: {
      'xs': '320px',
      'sm': '390px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1440px',
      '3xl': '1920px',
      // Ularion hero: pinned constellation panel only where the copy fits beside it (see UlarionHome Hero).
      'pin': { raw: '(min-width: 1024px) and (min-height: 700px)' },
    },
    extend: {
      colors: {
        // Ularion ("Trazado"). Values live in src/styles/ularion.css as RGB triplets.
        ul: {
          bone: 'rgb(var(--ul-bone) / <alpha-value>)',
          paper: 'rgb(var(--ul-paper) / <alpha-value>)',
          sand: 'rgb(var(--ul-sand) / <alpha-value>)',
          line: 'rgb(var(--ul-line) / <alpha-value>)',
          ink: 'rgb(var(--ul-ink) / <alpha-value>)',
          'ink-2': 'rgb(var(--ul-ink-2) / <alpha-value>)',
          graphite: 'rgb(var(--ul-graphite) / <alpha-value>)',
          lead: 'rgb(var(--ul-lead) / <alpha-value>)',
          ash: 'rgb(var(--ul-ash) / <alpha-value>)',
          signal: 'rgb(var(--ul-signal) / <alpha-value>)',
          'signal-hi': 'rgb(var(--ul-signal-hi) / <alpha-value>)',
          'signal-ink': 'rgb(var(--ul-signal-ink) / <alpha-value>)',
          ok: 'rgb(var(--ul-ok) / <alpha-value>)',
        },
        lumo: {
          noche: 'rgb(var(--lumo-noche) / <alpha-value>)',
          ambar: 'rgb(var(--lumo-ambar) / <alpha-value>)',
          brillo: 'rgb(var(--lumo-brillo) / <alpha-value>)',
          arena: 'rgb(var(--lumo-arena) / <alpha-value>)',
          pizarra: 'rgb(var(--lumo-pizarra) / <alpha-value>)',
          niebla: 'rgb(var(--lumo-niebla) / <alpha-value>)',
        },
        // shadcn/ui semantic tokens, mapped to the Lumo palette so
        // components copied into src/components/ui render on-brand.
        // Values come from CSS variables (src/app/globals.css) so a section
        // can switch to the dark set by adding the `dark` class.
        background: 'rgb(var(--ui-background) / <alpha-value>)',
        foreground: 'rgb(var(--ui-foreground) / <alpha-value>)',
        card: {
          DEFAULT: 'rgb(var(--ui-card) / <alpha-value>)',
          foreground: 'rgb(var(--ui-foreground) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'rgb(var(--ui-muted) / <alpha-value>)',
          foreground: 'rgb(var(--ui-muted-foreground) / <alpha-value>)',
        },
        border: 'rgb(var(--ui-border) / <alpha-value>)',
        ring: 'rgb(var(--ui-ring) / <alpha-value>)',
        primary: {
          DEFAULT: 'rgb(var(--ui-primary) / <alpha-value>)',
          foreground: 'rgb(var(--ui-primary-foreground) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'rgb(var(--ui-secondary) / <alpha-value>)',
          foreground: 'rgb(var(--ui-secondary-foreground) / <alpha-value>)',
        },
        destructive: 'rgb(var(--ui-destructive) / <alpha-value>)',
      },
      fontFamily: {
        heading: ['var(--font-bricolage)', 'sans-serif'],
        sans: ['var(--font-figtree)', 'system-ui', 'sans-serif'],
        display: ['Anybody', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Petrona', 'ui-serif', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'Menlo', 'monospace'],
      },
      minHeight: {
        touch: '48px',
      },
      minWidth: {
        touch: '48px',
      },
    },
  },
  plugins: [],
};

export default config;

