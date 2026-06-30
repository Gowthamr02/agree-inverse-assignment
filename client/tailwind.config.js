/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Brand greens pulled from the UI reference.
        brand: {
          dark: '#0d3b2e',
          DEFAULT: '#15604a',
          light: '#1f7a5e',
        },
        card: '#ffffff',
        surface: '#f3f5f4',
        up: '#16a34a',
        down: '#dc2626',
      },
    },
  },
  plugins: [],
};
