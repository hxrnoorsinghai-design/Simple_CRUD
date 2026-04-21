/** @type {import('tailwindcss').Config} */
export default {
  // darkMode: 'class' enables toggling dark mode via a CSS class on <html>
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Design system — all UI colors come from here
        brand: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          500: '#6366f1',  // Primary indigo
          600: '#4f46e5',
          700: '#4338ca',
        },
        surface: {
          900: '#0f1117',  // Page background
          800: '#1a1d27',  // Card background
          700: '#22263a',  // Elevated card
          600: '#2d3148',  // Input / hover
          500: '#3d4166',  // Border
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
