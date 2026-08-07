/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefdf5',
          100: '#d6f9e4',
          200: '#b0f1cc',
          300: '#7be3ac',
          400: '#42cd88',
          500: '#1cb36e',
          600: '#119058',
          700: '#0f7248',
          800: '#105a3b',
          900: '#0e4a32',
          950: '#06291b',
        },
        ink: {
          50: '#f5f7fa',
          100: '#e9edf3',
          200: '#cfd8e3',
          300: '#a7b6c9',
          400: '#7890ab',
          500: '#57708f',
          600: '#425976',
          700: '#374a60',
          800: '#2c3b4d',
          900: '#131b26',
          950: '#0a0f16',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
