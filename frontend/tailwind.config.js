/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['DM Serif Display', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        paper: '#F7F4EF',
        ink: '#1A1612',
        receipt: '#FFFDF7',
        amber: {
          warm: '#D97706',
        },
      },
    },
  },
  plugins: [],
};
