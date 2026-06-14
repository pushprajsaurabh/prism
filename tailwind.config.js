/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Neutral, replaceable palette. Swap these tokens to restyle wholesale later.
        ink: {
          DEFAULT: '#0f1115',
          soft: '#1a1d24',
          muted: '#6b7280',
        },
        canvas: {
          DEFAULT: '#0b0d10',
          card: '#15181e',
          raised: '#1c2027',
        },
        brand: {
          DEFAULT: '#6366f1',
          soft: '#818cf8',
          dim: '#4f46e5',
        },
        pos: '#22c55e',
        neg: '#ef4444',
        warn: '#f59e0b',
        line: '#262b34',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
