import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        pramuka: {
          merah: "#CC0000",
          kuning: "#FFD700",
          hijau: "#1B5E20",
          "hijau-muda": "#2E7D32",
        },
      },
    },
  },
  plugins: [],
};

export default config;
