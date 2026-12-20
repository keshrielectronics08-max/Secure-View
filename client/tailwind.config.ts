import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#0B2545",
          50: "#F2F7FC",
          100: "#E3EEF8",
          200: "#C2DAEE",
          300: "#91BCDF",
          400: "#5896C8",
          500: "#3278AD",
          600: "#215F91",
          700: "#1B4C75",
          800: "#123A5B",
          900: "#0B2545",
          950: "#06172B",
        },
        accent: {
          DEFAULT: "#2D7DD2",
          dark: "#1F63AD",
          light: "#EAF3FC",
        },
        mist: "#F4F8FC",
        cloud: "#E8F1F9",
        ink: "#1C2B3A",
      },
      fontFamily: {
        sans: ["Manrope Variable", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 12px 40px -16px rgba(11,37,69,0.18)",
        soft: "0 4px 24px -10px rgba(11,37,69,0.12)",
        float: "0 30px 70px -24px rgba(11,37,69,0.32)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      animation: {
        "pulse-soft": "pulseSoft 2.8s ease-in-out infinite",
        "float-slow": "floatSlow 6s ease-in-out infinite",
      },
      keyframes: {
        pulseSoft: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: ".6", transform: "scale(.9)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
