import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        graphite: "#101214",
        obsidian: "#07090b",
        ember: "#ff6b35",
        signal: "#28d7a0",
        volt: "#d7ff48",
        haze: "#f4f0e8"
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-space)", "Space Grotesk", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 24px 80px rgba(40, 215, 160, 0.24)",
        ember: "0 18px 60px rgba(255, 107, 53, 0.22)"
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateX(-60%)" },
          "100%": { transform: "translateX(160%)" }
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" }
        }
      },
      animation: {
        scan: "scan 2.6s ease-in-out infinite",
        float: "float 5s ease-in-out infinite"
      },
      opacity: {
        8: "0.08",
        12: "0.12",
        14: "0.14",
        16: "0.16",
        18: "0.18",
        22: "0.22",
        24: "0.24",
        38: "0.38",
        46: "0.46",
        48: "0.48",
        52: "0.52",
        58: "0.58",
        62: "0.62",
        64: "0.64",
        68: "0.68",
        72: "0.72",
        74: "0.74",
        76: "0.76",
        78: "0.78",
        86: "0.86"
      }
    }
  },
  plugins: []
};

export default config;
