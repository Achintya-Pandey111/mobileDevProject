/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0A0F1D',
          900: '#0F172A',
          800: '#1E293B',
          700: '#334155',
          600: '#475569',
        },
        teal: {
          DEFAULT: '#0D9488',
          light: '#14B8A6',
          dark: '#0F766E',
          glow: 'rgba(13, 148, 136, 0.15)',
        },
        cyan: {
          DEFAULT: '#06B6D4',
          light: '#22D3EE',
          dark: '#0891B2',
        },
        milk: {
          white: '#FFFFFF',
          cream: '#FFFDF9',
          surface: '#F8FAFC',
          border: '#E2E8F0',
        },
        risk: {
          low: '#10B981',
          lowBg: '#ECFDF5',
          moderate: '#F59E0B',
          moderateBg: '#FFFBEB',
          high: '#F43F5E',
          highBg: '#FFF1F2',
          inconclusive: '#64748B',
          inconclusiveBg: '#F1F5F9',
        },
      },
      fontFamily: {
        sans: ['System', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
