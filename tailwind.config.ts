import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#07111f",
        panel: "#0b1628",
        panelSoft: "#101f35",
        borderSoft: "rgba(148, 163, 184, 0.16)",
        ink: "#e7edf7",
        muted: "#94a3b8",
        accent: "#34d399",
        accentAlt: "#38bdf8",
        warning: "#f59e0b",
        danger: "#fb7185",
        critical: "#f43f5e"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(52,211,153,0.08), 0 18px 60px rgba(0,0,0,0.35)",
        inset: "inset 0 1px 0 rgba(255,255,255,0.04)"
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(148,163,184,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.07) 1px, transparent 1px)"
      },
      keyframes: {
        pulseSoft: {
          "0%, 100%": { opacity: "0.7" },
          "50%": { opacity: "1" }
        }
      },
      animation: {
        pulseSoft: "pulseSoft 3.2s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
