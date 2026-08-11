import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: "#FFDA33",
          navy: "#1A487A",
          black: "#111111",
        },
      },
    },
  },
  plugins: [],
};

export default config;
