import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    fontFamily: {
      sans: ["Inter", "Manrope", "ui-sans-serif", "system-ui"]
    },
    fontSize: {
      xs: ["0.75rem", { lineHeight: "1rem" }],
      sm: ["0.875rem", { lineHeight: "1.25rem" }],
      base: ["1rem", { lineHeight: "1.5rem" }],
      lg: ["1.125rem", { lineHeight: "1.75rem" }],
      xl: ["1.25rem", { lineHeight: "1.75rem" }],
      "2xl": ["1.5rem", { lineHeight: "2rem" }],
      "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
      "4xl": ["2.25rem", { lineHeight: "2.5rem" }],
      "5xl": ["3rem", { lineHeight: "1" }],
      "6xl": ["3.75rem", { lineHeight: "1" }],
      "7xl": ["4.5rem", { lineHeight: "1" }],
      "8xl": ["6rem", { lineHeight: "1" }],
      "9xl": ["8rem", { lineHeight: "1" }],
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
        "blue-dark": "#1D4ED8",
        "success-green": "#22C55E",
        "error-red": "#F87171",
        neutral: {
          100: "#FFFFFF",
          200: "#F8FAFF",
          600: "#6D758F",
          950: "#0a0a0a"
        },
        primary: {
          blue: "#2388FF",
          "blue-light": "#E3EFFF"
        },
        border: {
          light: "#E1E4ED"
        }
      },
      boxShadow: {
        subtle: "0px 18px 40px rgba(8, 13, 35, 0.45)",
        button: "0px 1px 4px 0px rgba(25, 33, 61, 0.08)"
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
  plugins: [require("@tailwindcss/forms")]
};

export default config;