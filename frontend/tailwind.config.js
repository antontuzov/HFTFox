/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Bloomberg Terminal dark theme
        terminal: {
          bg: '#0A0A0A',
          panel: '#111111',
          border: '#1a1a1a',
          green: '#00FF88',
          red: '#FF3355',
          yellow: '#FFD700',
          blue: '#00B4D8',
          text: '#e0e0e0',
          muted: '#888888',
        },
        // GitBook light theme
        gitbook: {
          bg: '#ffffff',
          panel: '#f5f5f5',
          border: '#e5e5e5',
          primary: '#3b82f6',
          text: '#1a1a1a',
          muted: '#666666',
        }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'ticker-scroll': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.6s ease-out forwards',
        'ticker-scroll': 'ticker-scroll 30s linear infinite',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
