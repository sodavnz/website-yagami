/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          yagami: {
            red: '#DC2626',
            'red-light': '#F87171',
            'red-dark': '#991B1B',
            gold: '#CA8A04',
            'gold-light': '#EAB308',
            cream: '#FEF2F2',
            'cream-dark': '#FEE2E2',
            ink: '#450A0A',
            'ink-light': '#7F1D1D',
          }
        },
        fontFamily: {
          display: ['"Playfair Display SC"', 'serif'],
          body: ['Karla', 'sans-serif'],
        },
        animation: {
          'float-slow': 'float-slow 6s ease-in-out infinite',
          'float-medium': 'float-medium 4s ease-in-out infinite',
          'shimmer': 'shimmer 2.5s ease-in-out infinite',
          'fade-up': 'fade-up 0.8s ease-out forwards',
          'scale-in': 'scale-in 0.5s ease-out forwards',
          'steam': 'steam 3s ease-in-out infinite',
        },
        keyframes: {
          'float-slow': {
            '0%, 100%': { transform: 'translateY(0px)' },
            '50%': { transform: 'translateY(-20px)' },
          },
          'float-medium': {
            '0%, 100%': { transform: 'translateY(0px)' },
            '50%': { transform: 'translateY(-12px)' },
          },
          'shimmer': {
            '0%': { transform: 'translateX(-100%)' },
            '100%': { transform: 'translateX(100%)' },
          },
          'fade-up': {
            from: { opacity: '0', transform: 'translateY(30px)' },
            to: { opacity: '1', transform: 'translateY(0)' },
          },
          'scale-in': {
            from: { opacity: '0', transform: 'scale(0.9)' },
            to: { opacity: '1', transform: 'scale(1)' },
          },
          'steam': {
            '0%': { opacity: '0', transform: 'translateY(0) scale(1)' },
            '50%': { opacity: '0.4' },
            '100%': { opacity: '0', transform: 'translateY(-40px) scale(1.5)' },
          },
        },
      },
    },
    plugins: [],
  }