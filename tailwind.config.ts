import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: "#0f5b4a",
        cream: "#f3ead8",
        marigold: "#ffd60a",
        canvas: "#f8f6f0",
        ink: "#17251f",
        "ink-muted": "#74817b",
      },
      fontFamily: {
        sans: ["IBM Plex Sans Arabic", "DM Sans", "sans-serif"],
      },
      boxShadow: {
        soft: "0 16px 50px rgba(15, 91, 74, .08)",
      },
    },
  },
  plugins: [],
} satisfies Config;
