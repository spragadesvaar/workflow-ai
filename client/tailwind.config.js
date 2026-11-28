/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        fp: {
          bg: '#0A0B0E',
          surface: '#11131A',
          'surface-hover': '#161922',
          card: '#131520',
          'card-secondary': '#1A1C2B',
          border: '#232638',
          'border-light': '#2E3249',
          purple: '#7C3AED',
          'purple-light': '#8B5CF6',
          'purple-glow': '#9333EA',
          cyan: '#06B6D4',
          'cyan-dark': '#0891B2',
          emerald: '#10B981',
          amber: '#F59E0B',
          rose: '#F43F5E',
          text: '#F3F4F6',
          'text-muted': '#9CA3AF',
          'text-subtle': '#6B7280',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      },
      boxShadow: {
        'glow-purple': '0 0 25px -5px rgba(124, 58, 237, 0.35)',
        'glow-emerald': '0 0 25px -5px rgba(16, 185, 129, 0.35)',
        'glow-cyan': '0 0 25px -5px rgba(6, 182, 212, 0.35)',
      }
    },
  },
  plugins: [],
};
