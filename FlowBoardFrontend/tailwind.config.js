/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        surface: {
          DEFAULT: 'var(--surface)',
          elevated: 'var(--surface-elevated)',
          muted: 'var(--surface-muted)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          strong: 'var(--border-strong)',
        },
        ink: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(2, 6, 23, 0.35)',
        card: '0 1px 0 0 rgba(255, 255, 255, 0.04) inset, 0 8px 24px -12px rgba(2, 6, 23, 0.45)',
        glow: '0 0 0 1px rgba(139, 92, 246, 0.38), 0 12px 32px -6px rgba(124, 58, 237, 0.28)',
        'glow-cyan': '0 0 0 1px rgba(6, 182, 212, 0.35), 0 12px 28px -8px rgba(6, 182, 212, 0.25)',
      },
    },
  },
  plugins: [],
};
