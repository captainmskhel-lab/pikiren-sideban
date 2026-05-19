/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{ts,tsx,js,jsx,mdx}",
    "./components/**/*.{ts,tsx,js,jsx,mdx}"
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Surfaces — deep navy / slate
        base: "#0B1220",            // page background
        surface: "#0F172A",          // primary surface
        elevated: "#1A2336",         // cards
        "elevated-2": "#212C44",     // hovered / modal / monogram
        line: "#243248",             // borders
        "line-soft": "#1B253A",      // hairline borders

        // Ink — text scale
        ink: {
          DEFAULT: "#E5EAF2",
          soft: "#A6B0C0",
          mute: "#6E798F",
          faint: "#4A5468"
        },

        // Accent — muted teal
        accent: {
          DEFAULT: "#7CC4D1",
          soft: "#5EA8B6",
          deep: "#3D8190",
          tint: "rgba(124,196,209,0.10)",
          glow: "rgba(124,196,209,0.18)"
        },

        // Calm status accents (override defaults intentionally narrow)
        "amber-soft": "#D4B068",
        "rose-soft": "#D08A8A"
      },

      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "Inter", "sans-serif"],
        serif: ["var(--font-serif)", "ui-serif", "Georgia", "serif"]
      },

      boxShadow: {
        card: "0 1px 0 rgba(255,255,255,0.02) inset, 0 1px 2px rgba(0,0,0,0.25), 0 8px 24px -12px rgba(0,0,0,0.35)",
        soft: "0 1px 2px rgba(0,0,0,0.20)",
        glow: "0 0 0 1px rgba(124,196,209,0.18), 0 6px 24px -8px rgba(124,196,209,0.18)"
      },

      borderRadius: { xl2: "1.25rem" },

      transitionTimingFunction: {
        premium: "cubic-bezier(0.22, 1, 0.36, 1)"
      },

      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" }
        },
        scaleIn: {
          from: { opacity: "0", transform: "translateY(8px) scale(0.985)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" }
        },
        slideInLeft: {
          from: { transform: "translateX(-100%)" },
          to: { transform: "translateX(0)" }
        }
      },

      animation: {
        fadeIn: "fadeIn 180ms cubic-bezier(0.22, 1, 0.36, 1)",
        scaleIn: "scaleIn 220ms cubic-bezier(0.22, 1, 0.36, 1)",
        slideInLeft: "slideInLeft 260ms cubic-bezier(0.22, 1, 0.36, 1)"
      }
    }
  },
  plugins: []
};
