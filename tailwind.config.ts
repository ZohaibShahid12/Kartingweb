import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#070707",
        panel: "#101010",
        steel: "#A3A3A3",
        race: "#EF2929",
        ember: "#ff5a36",
      },
      boxShadow: { glow: "0 0 40px rgba(239, 41, 41, .18)" },
    },
  },
  plugins: [],
};

export default config;
