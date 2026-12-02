/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fffbf0',
          100: '#fef5d6',
          200: '#fde7a8',
          300: '#fbd472',
          400: '#f8ba3c',
          500: '#e59e19',
          600: '#ca7d10',
          700: '#a35a0f',
          800: '#844713',
          900: '#6f3b14',
          950: '#411e06',
        },
        brand: {
          gold: '#D4AF37',
          dark: '#0f0f11',
          card: '#18181b',
          accent: '#e67e22',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
