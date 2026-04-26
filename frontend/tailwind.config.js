/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#06b6d4", // Cyan 500
        secondary: "#3b82f6", // Blue 500
        accent: "#8b5cf6", // Violet 500
        light: "#f0fdfa", // Teal 50
        dark: "#0f172a", // Slate 900
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
