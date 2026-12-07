import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff8ff",
          100: "#dff0ff",
          200: "#b8e0ff",
          300: "#78c8ff",
          400: "#22d3ee",
          500: "#0ea5e9",
          600: "#0071e3",
          700: "#0369a1",
          800: "#075985",
          900: "#0c4a6e",
        },
      },
      boxShadow: {
        "apple-sm": "0 1px 3px rgba(0, 0, 0, 0.04), 0 4px 14px rgba(0, 0, 0, 0.04)",
        "apple-md": "0 8px 30px rgba(0, 0, 0, 0.08)",
        "cyber-sm": "0 0 22px -6px rgba(34, 211, 238, 0.25)",
        "cyber-md": "0 0 32px -4px rgba(34, 211, 238, 0.4)",
      },
    },
  },
  plugins: [],
};

export default config;
