/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefcf4",
          100: "#d6f7e2",
          200: "#b0edc9",
          300: "#7cdcac",
          400: "#45c48b",
          500: "#20a86f",
          600: "#14895a",
          700: "#116d4a",
          800: "#12573d",
          900: "#0f4834",
          950: "#07281d",
        },
        ink: {
          900: "#0b1220",
          800: "#131b2c",
          700: "#1c2740",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px 0 rgb(0 0 0 / 0.06), 0 1px 3px 0 rgb(0 0 0 / 0.08)",
      },
    },
  },
  plugins: [],
};
