import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Canonical PDF 3 Homies Teal & Warm Ivory Semantic Design Tokens
        primary: {
          DEFAULT: "rgb(var(--homies-primary) / <alpha-value>)",
          deep: "rgb(var(--homies-primary-deep) / <alpha-value>)",
          tint: "rgb(var(--homies-primary-tint) / <alpha-value>)",
          cta: "rgb(var(--homies-cta) / <alpha-value>)",
        },
        canvas: "rgb(var(--homies-bg) / <alpha-value>)",
        surface: "rgb(var(--homies-surface) / <alpha-value>)",
        elevated: "rgb(var(--homies-elevated) / <alpha-value>)",
        line: "rgb(var(--homies-border) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--homies-text) / <alpha-value>)",
          muted: "rgb(var(--homies-text-sec) / <alpha-value>)",
          secondary: "rgb(var(--homies-text-sec) / <alpha-value>)",
        },
        // Mapped backward-compatible aliases so every route inherits Teal & Light/Dark automatically
        fk: {
          blue: "rgb(var(--homies-cta) / <alpha-value>)",
          "blue-dark": "rgb(var(--homies-primary-deep) / <alpha-value>)",
          "blue-light": "rgb(var(--homies-primary-tint) / <alpha-value>)",
          yellow: "#F4B544",
          "yellow-dark": "#D99B26",
          orange: "#F4B544",
          coral: "rgb(var(--homies-cta) / <alpha-value>)",
          green: "rgb(var(--homies-success) / <alpha-value>)",
          "green-light": "rgb(var(--homies-primary-tint) / <alpha-value>)",
          canvas: "rgb(var(--homies-bg) / <alpha-value>)",
          border: "rgb(var(--homies-border) / <alpha-value>)",
          footer: "#101A20",
        },
        brand: {
          black: "rgb(var(--homies-cta) / <alpha-value>)",
          white: "rgb(var(--homies-surface) / <alpha-value>)",
          bg: "rgb(var(--homies-bg) / <alpha-value>)",
          border: "rgb(var(--homies-border) / <alpha-value>)",
        },
        text: {
          primary: "rgb(var(--homies-text) / <alpha-value>)",
          secondary: "rgb(var(--homies-text-sec) / <alpha-value>)",
          muted: "rgb(var(--homies-text-sec) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "#F4B544",
          emerald: "rgb(var(--homies-success) / <alpha-value>)",
          "emerald-light": "rgb(var(--homies-primary-tint) / <alpha-value>)",
          indigo: "rgb(var(--homies-primary) / <alpha-value>)",
          "indigo-light": "rgb(var(--homies-primary-tint) / <alpha-value>)",
          amber: "#F4B544",
          "amber-light": "rgb(var(--homies-amber-tint) / <alpha-value>)",
          red: "rgb(var(--homies-error) / <alpha-value>)",
          "red-light": "rgb(var(--homies-error-tint) / <alpha-value>)",
        },
        status: {
          success: "rgb(var(--homies-success) / <alpha-value>)",
          warning: "rgb(var(--homies-warning) / <alpha-value>)",
          error: "rgb(var(--homies-error) / <alpha-value>)",
          confirmed: "#0F766E",
          assigned: "#0E7490",
          onway: "#D99B26",
          started: "#16835D",
          completed: "#16835D",
          settled: "#64748B",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "var(--font-manrope)", "system-ui", "sans-serif"],
        display: ["var(--font-manrope)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(16, 26, 32, 0.06)",
        "card-hover": "0 8px 20px -4px rgba(15, 118, 110, 0.14), 0 2px 6px -2px rgba(16, 26, 32, 0.06)",
        navbar: "0 2px 8px 0 rgba(16, 26, 32, 0.08)",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-up": "slideUp 0.22s ease-out",
        "slide-in-right": "slideInRight 0.22s ease-out",
        "scale-up": "scaleUp 0.2s ease-out",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(12px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        slideInRight: { from: { opacity: "0", transform: "translateX(100%)" }, to: { opacity: "1", transform: "translateX(0)" } },
        scaleUp: { from: { opacity: "0", transform: "scale(0.97)" }, to: { opacity: "1", transform: "scale(1)" } },
      },
    },
  },
  plugins: [],
};

export default config;
