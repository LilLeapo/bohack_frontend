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
        "bg-primary": "#FFFFFF",
        "bg-secondary": "#F7F7F7",
        "text-head": "#111827",
        "text-body": "#374151",
        "text-muted": "#6B7280",
        "border-main": "#E5E7EB",
        "accent-purple": "#6D28D9",
        "purple-dark": "#5B21B6",
        "accent-blue": "#2563EB",
        "success-green": "#16A34A",
        "error-red": "#DC2626"
      },
      boxShadow: {
        subtle: "0px 2px 8px rgba(0, 0, 0, 0.05)"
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
