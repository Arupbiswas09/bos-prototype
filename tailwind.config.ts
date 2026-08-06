import type { Config } from "tailwindcss";

/** Every colour resolves through a CSS variable so a single `data-theme` swap
 *  repaints the whole product. `<alpha-value>` keeps `/50` opacity working. */
const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ['variant', '&:is([data-theme="dark"] *)'],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        app: v("app"),
        canvas: v("canvas"),
        surface: {
          DEFAULT: v("surface"),
          subtle: v("surface-subtle"),
          sunken: v("surface-sunken"),
          hover: v("surface-hover"),
          active: v("surface-active"),
        },
        line: {
          faint: v("line-faint"),
          DEFAULT: v("line"),
          strong: v("line-strong"),
        },
        ink: {
          DEFAULT: v("ink"),
          secondary: v("ink-secondary"),
          muted: v("ink-muted"),
          faint: v("ink-faint"),
          inverse: v("ink-inverse"),
        },
        accent: {
          DEFAULT: v("accent"),
          hover: v("accent-hover"),
          soft: v("accent-soft"),
          border: v("accent-border"),
          ink: v("accent-ink"),
        },
        primary: {
          DEFAULT: v("primary"),
          hover: v("primary-hover"),
          ink: v("primary-ink"),
        },
        danger: {
          DEFAULT: v("danger"),
          soft: v("danger-soft"),
          border: v("danger-border"),
          ink: v("danger-ink"),
        },
        warning: {
          DEFAULT: v("warning"),
          soft: v("warning-soft"),
          border: v("warning-border"),
          ink: v("warning-ink"),
        },
        success: {
          DEFAULT: v("success"),
          soft: v("success-soft"),
          border: v("success-border"),
          ink: v("success-ink"),
        },
        info: {
          DEFAULT: v("info"),
          soft: v("info-soft"),
          border: v("info-border"),
          ink: v("info-ink"),
        },
        neutral: {
          soft: v("neutral-soft"),
          border: v("neutral-border"),
          ink: v("neutral-ink"),
        },
        atcon: {
          blue: v("atcon-blue"),
          "blue-deep": v("atcon-blue-deep"),
          sky: v("atcon-sky"),
          teal: v("atcon-teal"),
          green: v("atcon-green"),
          lime: v("atcon-lime"),
          yellow: v("atcon-yellow"),
          navy: v("atcon-ink"),
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        // A tight product scale. The reference UI runs small and dense; these
        // are the exact steps used, nothing in between.
        micro: ["0.625rem", { lineHeight: "0.875rem", letterSpacing: "0.06em" }],
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
        xs: ["0.75rem", { lineHeight: "1.0625rem" }],
        sm: ["0.8125rem", { lineHeight: "1.1875rem" }],
        base: ["0.875rem", { lineHeight: "1.3125rem" }],
        md: ["0.9375rem", { lineHeight: "1.375rem" }],
        lg: ["1.0625rem", { lineHeight: "1.5rem", letterSpacing: "-0.005em" }],
        xl: ["1.25rem", { lineHeight: "1.65rem", letterSpacing: "-0.012em" }],
        "2xl": ["1.5rem", { lineHeight: "1.9rem", letterSpacing: "-0.018em" }],
        "3xl": ["1.75rem", { lineHeight: "2.1rem", letterSpacing: "-0.022em" }],
        "4xl": ["2.25rem", { lineHeight: "2.55rem", letterSpacing: "-0.026em" }],
        "5xl": ["3rem", { lineHeight: "3.2rem", letterSpacing: "-0.03em" }],
      },
      borderRadius: {
        xs: "4px",
        sm: "6px",
        DEFAULT: "8px",
        md: "9px",
        lg: "11px",
        xl: "13px",
        "2xl": "16px",
        "3xl": "20px",
        "4xl": "26px",
      },
      boxShadow: {
        xs: "var(--shadow-xs)",
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        xl: "var(--shadow-xl)",
        drag: "var(--shadow-drag)",
        ring: "var(--ring)",
      },
      backgroundImage: {
        atcon: "var(--atcon-gradient)",
        "atcon-soft": "var(--atcon-gradient-soft)",
        hatch: "var(--hatch)",
      },
      spacing: {
        sidebar: "244px",
        "sidebar-collapsed": "64px",
        topbar: "52px",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.16, 1, 0.3, 1)",
        spring: "cubic-bezier(0.34, 1.4, 0.5, 1)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.97)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "slide-left": {
          from: { opacity: "0", transform: "translateX(12px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        "draw-line": { from: { strokeDashoffset: "1000" }, to: { strokeDashoffset: "0" } },
      },
      animation: {
        "fade-in": "fade-in 160ms cubic-bezier(0.16,1,0.3,1)",
        "fade-up": "fade-up 220ms cubic-bezier(0.16,1,0.3,1) both",
        "scale-in": "scale-in 140ms cubic-bezier(0.16,1,0.3,1)",
        "slide-left": "slide-left 220ms cubic-bezier(0.16,1,0.3,1) both",
        shimmer: "shimmer 1.8s linear infinite",
        "pulse-soft": "pulse-soft 2.4s ease-in-out infinite",
        "draw-line": "draw-line 1.1s cubic-bezier(0.16,1,0.3,1) both",
      },
    },
  },
  plugins: [],
};

export default config;
