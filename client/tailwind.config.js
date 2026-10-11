/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: {
            50: '#FFFBEB',
            100: '#FEF3C7',
            200: '#FDE68A',
            400: '#FBBF24',
            500: '#F59E0B', // Core Brand Primary
            600: '#D97706',
            700: '#B45309',
          },
          crimson: {
            100: '#FFE4E6',
            500: '#F43F5E',
            600: '#E11D48', // Mascot Crimson
            700: '#BE123C',
          }
        },
        surface: {
          pitch: '#0B0B0B',
          subtle: '#121214',
          card: '#18181B',
          elevated: '#27272A',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        bengali: ['Hind Siliguri', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
