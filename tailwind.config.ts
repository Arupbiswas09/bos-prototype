import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

/**
 * Every value here points at a token in src/styles/tokens.css. A raw hex or a
 * magic pixel number in a component is a defect: the design system is the only
 * place colour, spacing, radius, shadow, type and motion are defined.
 *
 * The default palette, spacing scale, radii and shadows are REPLACED rather
 * than extended. If `bg-blue-500` still resolves, somebody will eventually use
 * it, and the system leaks. The escape hatch is to add a token, not a class.
 */
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    /* ------------------------------------------------------------------ */
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',

      paper: {
        DEFAULT: 'var(--paper-0)',
        0: 'var(--paper-0)',
        1: 'var(--paper-1)',
        2: 'var(--paper-2)',
        3: 'var(--paper-3)',
        veil: 'var(--paper-veil)',
        scrim: 'var(--paper-scrim)',
      },
      line: {
        DEFAULT: 'var(--line-1)',
        1: 'var(--line-1)',
        2: 'var(--line-2)',
        3: 'var(--line-3)',
      },
      ink: {
        DEFAULT: 'var(--ink-1)',
        1: 'var(--ink-1)',
        2: 'var(--ink-2)',
        3: 'var(--ink-3)',
        4: 'var(--ink-4)',
        inverse: 'var(--ink-inverse)',
      },
      accent: {
        DEFAULT: 'var(--accent)',
        hover: 'var(--accent-hover)',
        tint: 'var(--accent-tint)',
        line: 'var(--accent-line)',
        glow: 'var(--accent-glow)',
      },
      action: {
        DEFAULT: 'var(--action)',
        hover: 'var(--action-hover)',
        tint: 'var(--action-tint)',
        line: 'var(--action-line)',
      },
      sea: {
        DEFAULT: 'var(--sea)',
        hover: 'var(--sea-hover)',
        tint: 'var(--sea-tint)',
        line: 'var(--sea-line)',
      },
      copper: {
        DEFAULT: 'var(--copper)',
        hover: 'var(--copper-hover)',
        tint: 'var(--copper-tint)',
        line: 'var(--copper-line)',
      },
      moss: { DEFAULT: 'var(--moss)', tint: 'var(--moss-tint)', line: 'var(--moss-line)' },
      clay: { DEFAULT: 'var(--clay)', tint: 'var(--clay-tint)', line: 'var(--clay-line)' },
      brick: { DEFAULT: 'var(--brick)', tint: 'var(--brick-tint)', line: 'var(--brick-line)' },
      slate: { DEFAULT: 'var(--slate)', tint: 'var(--slate-tint)', line: 'var(--slate-line)' },

      /* Charts. An ordinal ramp, not a categorical set — see tokens.css. */
      viz: {
        1: 'var(--viz-1)',
        2: 'var(--viz-2)',
        3: 'var(--viz-3)',
        4: 'var(--viz-4)',
        muted: 'var(--viz-muted)',
        grid: 'var(--viz-grid)',
      },
    },

    /* ------------------------------------------------------------------ */
    spacing: {
      0: '0px',
      px: '1px',
      0.5: '0.125rem',
      1: 'var(--s-1)',
      1.5: '0.375rem',
      2: 'var(--s-2)',
      2.5: '0.625rem',
      3: 'var(--s-3)',
      3.5: '0.875rem',
      4: 'var(--s-4)',
      5: 'var(--s-5)',
      6: 'var(--s-6)',
      7: 'var(--s-7)',
      8: 'var(--s-8)',
      9: '2.25rem',
      10: 'var(--s-10)',
      11: '2.75rem',
      12: 'var(--s-12)',
      14: '3.5rem',
      16: 'var(--s-16)',
      20: 'var(--s-20)',
      '1/2': '50%',
      '1/3': '33.333333%',
      '2/3': '66.666667%',
      '1/4': '25%',
      '3/4': '75%',
      full: '100%',
      rail: 'var(--rail-w)',
      topbar: 'var(--topbar-h)',
      row: 'var(--row-h)',
      panel: 'var(--panel-w)',
      'control-sm': 'var(--control-sm)',
      'control-md': 'var(--control-md)',
      'control-lg': 'var(--control-lg)',
      touch: 'var(--touch-min)',

      /* The vertical rhythm lives in `spacing` rather than in `gap`, because
         `space-y-*`, `p-*` and `m-*` all derive from this key and `gap` alone
         does not reach them — `space-y-section` against a gap-only token
         generates no CSS at all and the rhythm silently vanishes. */
      block: 'var(--block-gap)',
      section: 'var(--section-gap)',
    },

    /* Named by ROLE, not by size. `rounded-3` invites picking a corner by eye
       until a card and its table disagree; `rounded-surface` does not. */
    borderRadius: {
      none: '0px',
      chip: 'var(--r-1)',
      control: 'var(--r-2)',
      surface: 'var(--r-3)',
      hero: 'var(--r-4)',
      full: 'var(--r-full)',
    },

    /* Only the two float levels. An in-page panel is a hairline — see the
       `.panel` utility below. */
    boxShadow: {
      none: 'none',
      2: 'var(--shadow-2)',
      3: 'var(--shadow-3)',
    },

    fontFamily: {
      sans: 'var(--font-sans)',
      mono: 'var(--font-mono)',
      display: 'var(--font-display)',
    },

    /* Size, line-height and tracking travel together. Picking a size and
       leaving tracking at zero is how a scale ends up looking untuned. */
    fontSize: {
      hero: ['var(--text-hero)', { lineHeight: 'var(--lh-hero)', letterSpacing: 'var(--ls-hero)' }],
      display: [
        'var(--text-display)',
        { lineHeight: 'var(--lh-display)', letterSpacing: 'var(--ls-display)' },
      ],
      title: [
        'var(--text-title)',
        { lineHeight: 'var(--lh-title)', letterSpacing: 'var(--ls-title)' },
      ],
      lead: ['var(--text-lead)', { lineHeight: 'var(--lh-body)', letterSpacing: 'var(--ls-lead)' }],
      body: ['var(--text-body)', { lineHeight: 'var(--lh-body)', letterSpacing: 'var(--ls-body)' }],
      label: [
        'var(--text-label)',
        { lineHeight: 'var(--lh-tight)', letterSpacing: 'var(--ls-label)' },
      ],
      micro: [
        'var(--text-micro)',
        { lineHeight: 'var(--lh-tight)', letterSpacing: 'var(--ls-micro)' },
      ],
      /* Table column heads only. Pair with `uppercase`. */
      column: [
        'var(--text-micro)',
        { lineHeight: 'var(--lh-tight)', letterSpacing: 'var(--ls-column)' },
      ],
    },

    fontWeight: {
      regular: 'var(--weight-regular)',
      medium: 'var(--weight-medium)',
      semi: 'var(--weight-semi)',
    },

    transitionTimingFunction: {
      out: 'var(--ease-out)',
      'in-out': 'var(--ease-in-out)',
      drawer: 'var(--ease-drawer)',
    },

    transitionDuration: {
      0: '0ms',
      press: 'var(--dur-press)',
      1: 'var(--dur-1)',
      2: 'var(--dur-2)',
      3: 'var(--dur-3)',
      exit: 'var(--dur-exit)',
    },

    /* ------------------------------------------------------------------ */
    extend: {
      maxWidth: { content: 'var(--content-max)', panel: 'var(--panel-w)' },
      width: {
        rail: 'var(--rail-w)',
        panel: 'var(--panel-w)',
        menu: 'var(--menu-w)',
      },
      height: {
        topbar: 'var(--topbar-h)',
        row: 'var(--row-h)',
        head: 'var(--head-h)',
        chart: 'var(--chart-h)',
      },
      minHeight: { touch: 'var(--touch-min)', row: 'var(--row-h)' },
      minWidth: {
        touch: 'var(--touch-min)',
        menu: 'var(--menu-w)',
        'menu-sm': 'var(--menu-w-sm)',
      },
      backdropBlur: { veil: 'var(--blur-veil)' },
      zIndex: { rail: '30', topbar: '40', overlay: '50', palette: '60' },

      keyframes: {
        /* Surfaces materialise: scale and opacity together, never a plain
           fade, and never from scale(0) — nothing in the world appears from
           nothing. */
        'surface-in': {
          from: { opacity: '0', transform: 'scale(0.97)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'surface-out': {
          from: { opacity: '1', transform: 'scale(1)' },
          to: { opacity: '0', transform: 'scale(0.98)' },
        },
        'scrim-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'scrim-out': { from: { opacity: '1' }, to: { opacity: '0' } },
        /* A skeleton breathes rather than sweeps. A sweeping shimmer is
           decoration; a breath just says "still working". */
        breathe: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.55' } },
      },
      animation: {
        'surface-in': 'surface-in var(--dur-2) var(--ease-out)',
        'surface-out': 'surface-out var(--dur-exit) var(--ease-out)',
        'scrim-in': 'scrim-in var(--dur-3) var(--ease-out)',
        'scrim-out': 'scrim-out var(--dur-exit) var(--ease-out)',
        breathe: 'breathe 1.6s var(--ease-in-out) infinite',
      },
    },
  },

  plugins: [
    plugin(({ addVariant, addUtilities }) => {
      /* `hover-only:` gates a hover behind a real pointer. Without this, a tap
         on a phone leaves the row stuck in its hover state. */
      addVariant('hover-only', '@media (hover: hover) and (pointer: fine) { &:hover }');

      /* Radix state variants, so component code stays declarative. */
      addVariant('open', '&[data-state="open"]');
      addVariant('closed', '&[data-state="closed"]');
      addVariant('checked', '&[data-state="checked"]');
      addVariant('row-selected', '&[data-selected="true"]');

      addUtilities({
        /* Tabular figures everywhere a number sits in a column, so digits line
           up and a changing value does not shift its neighbours. */
        '.nums': { fontVariantNumeric: 'tabular-nums' },

        /* Translucent chrome with content scrolling underneath. */
        '.veil': {
          backgroundColor: 'var(--paper-veil)',
          backdropFilter: 'blur(var(--blur-veil)) saturate(180%)',
          WebkitBackdropFilter: 'blur(var(--blur-veil)) saturate(180%)',
        },

        /* Where content meets floating chrome, fade it out instead of drawing
           a rule. A hard divider says "two regions"; a fade says "one surface,
           continuing". */
        '.edge-fade-t': {
          maskImage: 'linear-gradient(to bottom, transparent 0, #000 var(--s-6))',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0, #000 var(--s-6))',
        },

        /* THE in-page surface. Every panel, card, table, toolbar and chart
           uses this and nothing else, so the product's whole surface
           treatment can be changed by editing these three lines.

           A ring rather than a border: a 1px border changes the box's size
           and would knock a 44px table row to 45px. The ring is painted, not
           laid out. No shadow — elevation is reserved for things that float
           away (menus, dialogs, the palette, the bulk bar). */
        '.panel': {
          backgroundColor: 'var(--paper-0)',
          borderRadius: 'var(--r-3)',
          boxShadow: '0 0 0 1px var(--line-1)',
        },
        '.panel-interactive:hover': {
          boxShadow: '0 0 0 1px var(--line-2)',
        },

        /* THE signature device. A teal rule on the leading edge means this
           row is waiting on you. Not "important", not "new", not "selected" —
           waiting on you. At most one contiguous group per view region, or it
           stops carrying meaning. See docs/DESIGN.md. */
        '.decision-rule': {
          boxShadow: 'inset var(--rule-w) 0 0 0 var(--action)',
        },

        /* A strip that scrolls sideways without showing a bar. Only for a
           short strip whose overflow is obvious from content bleeding off the
           edge — never for a region somebody could fail to notice is longer
           than it looks. */
        '.no-scrollbar': {
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        },

        /* A hairline drawn as an inset shadow rather than a border.
           `border-collapse` drops a <tr>'s border underneath a sticky <th>,
           and a border on the cell shifts its height by a pixel. An inset
           shadow does neither. */
        '.rule-b': { boxShadow: 'inset 0 -1px 0 0 var(--line-1)' },

        /* Press feedback. Every pressable thing confirms it heard you, on
           pointer-down rather than on release. */
        '.press': {
          transitionProperty: 'transform',
          transitionDuration: 'var(--dur-press)',
          transitionTimingFunction: 'var(--ease-out)',
        },
        '.press:active': { transform: 'scale(0.97)' },
      });
    }),
  ],
} satisfies Config;
