/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Aesthetic pastel palette
        lavender: {
          50: "#F5F0FF",
          100: "#EDE4FF",
          200: "#E0D4FF",
          300: "#C8B6FF",
          400: "#B8A0FF",
          500: "#A48BFF",
          600: "#8B6FEF",
        },
        blush: {
          50: "#FFF0F3",
          100: "#FFE4E9",
          200: "#FFD0DA",
          300: "#FFB3C1",
          400: "#FF9AAE",
          500: "#FF8AA2",
        },
        cream: {
          50: "#FFFBF0",
          100: "#FFF8E7",
          200: "#FFF3D6",
          300: "#FFE9B8",
          400: "#FFDE8A",
        },
        sky: {
          50: "#F0F8FF",
          100: "#E1F0FE",
          200: "#BDE0FE",
          300: "#A2D2FF",
          400: "#8CC5FF",
          500: "#6BB3F9",
        },
        sage: {
          50: "#F0F9F2",
          100: "#E0F4E5",
          200: "#D8F3DC",
          300: "#C7F0CC",
          400: "#A8E6AF",
          500: "#8CD69A",
        },
        warm: {
          50: "#FFF8F0",
          100: "#FFF0E0",
          200: "#FFE4C8",
          300: "#FFD4A8",
          400: "#FFC78A",
        },
        // Text colors
        text: {
          primary: "#2D3436",
          secondary: "#636E72",
          muted: "#B2BEC3",
          light: "#DFE6E9",
        },
      },
      fontFamily: {
        rounded: [
          "Nunito",
          "Quicksand",
          "Varela Round",
          "Comic Sans MS",
          "cursive",
          "sans-serif",
        ],
        sans: [
          "Nunito",
          "Quicksand",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      borderRadius: {
        "xl": "1rem",
        "2xl": "1.25rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      boxShadow: {
        "soft": "0 2px 16px rgba(200, 182, 255, 0.15)",
        "soft-lg": "0 4px 24px rgba(200, 182, 255, 0.2)",
        "pastel": "0 4px 20px rgba(255, 179, 193, 0.2)",
        "glass": "0 8px 32px rgba(31, 38, 135, 0.07)",
        "card": "0 2px 12px rgba(45, 52, 54, 0.06)",
        "card-hover": "0 8px 30px rgba(45, 52, 54, 0.12)",
        "inner-glow": "inset 0 2px 8px rgba(255, 255, 255, 0.5)",
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "float-slow": "float 8s ease-in-out infinite",
        "float-fast": "float 4s ease-in-out infinite",
        "pulse-soft": "pulse-soft 3s ease-in-out infinite",
        "wiggle": "wiggle 1s ease-in-out infinite",
        "bounce-soft": "bounce-soft 2s ease-in-out infinite",
        "spin-slow": "spin 8s linear infinite",
        "fade-in-up": "fadeInUp 0.5s ease-out forwards",
        "scale-in": "scaleIn 0.3s ease-out forwards",
        "slide-in-right": "slideInRight 0.4s ease-out forwards",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-12px) rotate(3deg)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "0.6", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.1)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        "bounce-soft": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.9)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};
