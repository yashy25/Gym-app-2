/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefdf4",
          100: "#d6fae4",
          200: "#b0f2cd",
          300: "#78e6ac",
          400: "#3fd186",
          500: "#18b56a",
          600: "#0e9256",
          700: "#0e7448",
          800: "#0f5c3b",
          900: "#0d4c32",
          950: "#052a1b",
        },
        ink: {
          950: "#0b1210",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
