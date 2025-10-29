import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    fontFamily: {
      sans: ["Inter", "Manrope", "ui-sans-serif", "system-ui"]
    },
    extend: {
      colors: {
        "bg-primary": "#030712",
        "bg-secondary": "#0B1120",
        "bg-surface": "#111827",
        "text-head": "#F9FAFB",
        "text-body": "#E2E8F0",
        "text-muted": "#94A3B8",
        "border-main": "#1F2937",
        "accent-purple": "#8B5CF6",
        "purple-dark": "#7C3AED",
        "accent-blue": "#2563EB",
        "success-green": "#22C55E",
        "error-red": "#F87171",
        neutral: {
          950: "#0a0a0a"
        }
      },
      boxShadow: {
        subtle: "0px 18px 40px rgba(8, 13, 35, 0.45)"
      },
      width: {
        content: "1140px"
      },
      maxWidth: {
        container: "1140px",
        "container-lg": "1280px",
        prose: "768px"
      },
      borderRadius: {
        md: "8px",
        lg: "12px"
      },
      spacing: {
        18: "4.5rem"
      }
    }
  },
  plugins: [require("@tailwindcss/forms"), require("@tailwindcss/line-clamp")]
};

export default config;
