import type { Config } from "tailwindcss";

/**
 * Tailwind CSS v4 — основной источник токенов: src/shared/styles/globals.css (@theme).
 * Этот файл задаёт content и совместимость с инструментами/плагинами.
 */
const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/widgets/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/entities/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/shared/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#2F5D45",
          hover: "#3E7A5A",
          light: "#5C9B75",
        },
        cream: {
          DEFAULT: "#FBF0DF",
          light: "#FFF8EE",
        },
        surface: "#FFFFFF",
        text: {
          DEFAULT: "#2C2A28",
          secondary: "#5C5652",
        },
        border: "#E8DFD0",
        accent: "#C4A574",
        wood: "#3A2F2A",
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
      },
      boxShadow: {
        card: "0 4px 16px rgba(47, 93, 69, 0.08)",
        soft: "0 2px 8px rgba(44, 42, 40, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
