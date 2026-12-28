/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: {
          950: '#07090f',
          900: '#0b0e17',
          850: '#0f1420',
          800: '#141a29',
          700: '#1d2537',
          600: '#2a3450',
        },
        mint: {
          300: '#7cf5d3',
          400: '#4ee9bf',
          500: '#2dd4a0',
          600: '#1fb887',
        },
        sun: {
          400: '#fbbf24',
          500: '#f59e0b',
        },
        rose: {
          450: '#fb7185',
        },
        sky: {
          450: '#38bdf8',
          550: '#0ea5e9',
        },
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)',
        glow: '0 0 24px rgba(45,212,160,0.25)',
      },
      animation: {
        'fade-up': 'fadeUp 0.4s ease both',
        pop: 'pop 0.25s ease both',
        shimmer: 'shimmer 2.2s linear infinite',
        'pulse-soft': 'pulseSoft 2.4s ease-in-out infinite',
        'story-progress': 'storyProgress linear forwards',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pop: {
          '0%': { opacity: '0', transform: 'scale(0.94)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        storyProgress: {
          '0%': { width: '0%' },
          '100%': { width: '100%' },
        },
      },
    },
  },
  plugins: [],
};
