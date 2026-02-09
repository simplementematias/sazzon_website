import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Sazzón brand colors
        orange: {
          DEFAULT: "#FF6B35", // Primary orange
          50: "#FFF5F2",
          100: "#FFE8E0",
          200: "#FFD1C2",
          300: "#FFB399",
          400: "#FF8A66",
          500: "#FF6B35",
          600: "#E64D1F",
          700: "#CC3A15",
          800: "#B32D0F",
          900: "#99250A",
        },
        olive: {
          DEFAULT: "#6B7F3A", // Olive green
          50: "#F5F7F0",
          100: "#E8EDD8",
          200: "#D1DBB1",
          300: "#BAC985",
          400: "#9BB35C",
          500: "#6B7F3A",
          600: "#5A6B31",
          700: "#495728",
          800: "#38431F",
          900: "#272F16",
        },
        gold: {
          DEFAULT: "#D4AF37", // Gold
          50: "#FAF8F0",
          100: "#F5F0E1",
          200: "#EBE1C3",
          300: "#E1D2A5",
          400: "#D7C387",
          500: "#D4AF37",
          600: "#B8941F",
          700: "#9C7A17",
          800: "#80600F",
          900: "#644607",
        },
      },
    },
  },
  plugins: [],
};
export default config;
