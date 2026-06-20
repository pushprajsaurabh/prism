/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#edf0f7',
          soft: '#b0bfdb',
          muted: '#68788f',
          subtle: '#3d4a5e',
        },
        canvas: {
          DEFAULT: '#080a0e',
          card: '#0f1218',
          raised: '#161b24',
          elevated: '#1d2330',
        },
        brand: {
          DEFAULT: '#6366f1',
          soft: '#818cf8',
          dim: '#4f46e5',
          glow: 'rgba(99,102,241,0.15)',
        },
        pos: {
          DEFAULT: '#22c55e',
          muted: 'rgba(34,197,94,0.12)',
        },
        neg: {
          DEFAULT: '#ef4444',
          muted: 'rgba(239,68,68,0.12)',
        },
        warn: {
          DEFAULT: '#f59e0b',
          muted: 'rgba(245,158,11,0.12)',
        },
        line: '#1e2535',
        'line-subtle': '#141a24',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.6)',
        'card-hover': '0 4px 16px rgba(0,0,0,0.5)',
        glow: '0 0 20px rgba(99,102,241,0.25)',
        'glow-pos': '0 0 16px rgba(34,197,94,0.2)',
        'glow-neg': '0 0 16px rgba(239,68,68,0.2)',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        slideUp: 'slideUp 0.22s cubic-bezier(0.16,1,0.3,1)',
        fadeIn: 'fadeIn 0.18s ease-out',
        shimmer: 'shimmer 1.4s infinite linear',
        scaleIn: 'scaleIn 0.18s cubic-bezier(0.16,1,0.3,1)',
      },
    },
  },
  plugins: [],
};
