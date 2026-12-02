/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F4F1EA',
        'paper-2': '#EAE6DD',
        ink: '#0F0F0F',
        'ink-2': '#2A2A2A',
        muted: '#6B665C',
        line: '#0F0F0F',
        accent: {
          DEFAULT: '#E84A1F',
          dark: '#C93A12',
        },
        success: '#1F6F3F',
        warn: '#B8860B',
        danger: '#A01B1B',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        'display': ['clamp(3rem, 7vw, 5.5rem)', { lineHeight: '0.95', letterSpacing: '-0.03em' }],
        'hero': ['clamp(2.5rem, 5vw, 4rem)', { lineHeight: '1.02', letterSpacing: '-0.025em' }],
        'section': ['clamp(1.75rem, 3vw, 2.5rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
      },
      boxShadow: {
        brutal: '4px 4px 0 #0F0F0F',
        'brutal-sm': '2px 2px 0 #0F0F0F',
        'brutal-lg': '8px 8px 0 #0F0F0F',
        'brutal-xl': '12px 12px 0 #0F0F0F',
      },
      letterSpacing: {
        'ultra': '0.18em',
      },
    },
  },
  plugins: [],
};