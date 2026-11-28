/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Poppins', 'system-ui', 'sans-serif'] },
      colors: {
        navy: { DEFAULT: '#0E1B33', 800: '#14274A', 700: '#1D3A68' },
        gold: { DEFAULT: '#F5B82E', 600: '#D9A01A' },
        forest: { DEFAULT: '#123B2E', 700: '#1B5240' },
        cream: { DEFAULT: '#FBF8F2', 200: '#F6EEDD' },
      },
    },
  },
  plugins: [],
};
