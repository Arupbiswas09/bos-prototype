import type { Config } from 'tailwindcss';

/**
 * Every value points at a token in src/styles/tokens.css. A raw hex or a magic
 * pixel number in a component is a defect: the design system is the only place
 * colour, spacing, radius, shadow, type and motion are defined.
 */
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--c-bg)',
        surface: 'var(--c-surface)',
        'surface-sunk': 'var(--c-surface-sunk)',
        border: 'var(--c-border)',
        'border-strong': 'var(--c-border-strong)',
        text: 'var(--c-text)',
        'text-2': 'var(--c-text-2)',
        'text-3': 'var(--c-text-3)',
        accent: 'var(--c-accent)',
        'accent-hover': 'var(--c-accent-hover)',
        'accent-sunk': 'var(--c-accent-sunk)',
        success: 'var(--c-success)',
        warning: 'var(--c-warning)',
        danger: 'var(--c-danger)',
      },
      borderRadius: { sm: 'var(--r-sm)', md: 'var(--r-md)', lg: 'var(--r-lg)', xl: 'var(--r-xl)' },
      boxShadow: { 1: 'var(--e-1)', 2: 'var(--e-2)', 3: 'var(--e-3)' },
      fontFamily: { sans: 'var(--font-sans)', mono: 'var(--font-mono)' },
      transitionTimingFunction: { calm: 'var(--m-ease)' },
      spacing: { row: 'var(--row-h)', control: 'var(--control-h)', nav: 'var(--nav-w)' },
    },
  },
  plugins: [],
} satisfies Config;
