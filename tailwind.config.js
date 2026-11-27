/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F0F6FF',
          100: '#E0EEFF',
          200: '#BAE0FD',
          600: '#1A4D8F',
          700: '#143C73',
          800: '#0E2952',
          900: '#0A1E3D',
          950: '#051021',
        },
        saffron: {
          50: '#FFF9EB',
          100: '#FEF0C7',
          200: '#FEDF89',
          400: '#FDB022',
          500: '#F79009',
          600: '#DC6803',
          700: '#B54708',
          800: '#93370D',
        },
        gold: {
          400: '#FACC15',
          500: '#EAB308',
          600: '#CA8A04',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Noto Sans Devanagari', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        hindi: ['Noto Sans Devanagari', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 2px 10px rgba(10, 30, 61, 0.05)',
        'elevated': '0 10px 30px -5px rgba(10, 30, 61, 0.12)',
        'card-hover': '0 20px 35px -10px rgba(10, 30, 61, 0.18)',
      }
    },
  },
  plugins: [],
}
