/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fdf4f6',
          100: '#fce7eb',
          200: '#f9d2d9',
          300: '#f4b2be',
          400: '#ec869a',
          500: '#e15f7a',
          600: '#ce4160',
          700: '#ac2e49',
          800: '#902840',
          900: '#792539',
        }
      }
    },
  },
  plugins: [],
}
