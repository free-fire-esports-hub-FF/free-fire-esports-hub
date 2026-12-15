import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: { colors: { ink: "#080711", panel: "#12101d", violet: "#9b5cff", neon: "#bd8cff" }, boxShadow: { glow: "0 0 35px rgba(155,92,255,.22)" } } },
  plugins: []
};
export default config;