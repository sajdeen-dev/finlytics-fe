import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          900: '#0c4a6e',
        },
        /* Zed-style black shell — used across Records, modals, tables */
        surface: {
          DEFAULT: '#000000',
          card:    '#09090b',
          border:  '#27272a',
          muted:   '#71717a',
        },
      },
    },
  },
  plugins: [],
}

export default config