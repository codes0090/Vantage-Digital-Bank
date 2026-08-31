/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#081221",
          900: "#0b1d33",
          800: "#122a47",
          700: "#1c3a5e",
          600: "#2a4d78",
        },
        brass: {
          600: "#8a6a35",
          500: "#a6793d",
          400: "#c0975a",
          300: "#d9b787",
        },
        parchment: {
          50: "#faf8f4",
          100: "#f5f1e9",
        },
        sage: {
          600: "#2f6f5e",
          500: "#3d8a73",
        },
        coral: {
          600: "#b0473d",
          500: "#c1554a",
        },
        // Legacy aliases kept so existing components using navy/gold still work
        navy: {
          950: "#081221",
          900: "#0b1d33",
          800: "#122a47",
          700: "#1c3a5e",
        },
        gold: {
          500: "#a6793d",
          400: "#c0975a",
          300: "#d9b787",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Fraunces", "Georgia", "serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
