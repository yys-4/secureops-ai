/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // ── Industrial dark palette ─────────────────────────────
        slate: {
          850: '#0f172a',
          950: '#020617',
        },
        // Cyan accent (primary action color)
        cyber: {
          50:  '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
          800: '#155e75',
          900: '#164e63',
        },
        // Threat severity levels
        'threat-critical': '#ef4444', // red-500
        'threat-high':     '#f97316', // orange-500
        'threat-medium':   '#eab308', // yellow-500
        'threat-low':      '#22c55e', // green-500
        // Status / compliance
        'status-ok':      '#10b981', // emerald-500
        'status-warn':    '#f59e0b', // amber-500
        'status-fail':    '#ef4444', // red-500
        'status-unknown': '#6b7280', // gray-500
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      backgroundImage: {
        'grid-pattern': "linear-gradient(rgba(6,182,212,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.05) 1px, transparent 1px)",
        'cyber-gradient': 'linear-gradient(135deg, #0f172a 0%, #0c1a2e 50%, #071a2e 100%)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
      boxShadow: {
        'cyber': '0 0 20px rgba(6, 182, 212, 0.15), 0 0 40px rgba(6, 182, 212, 0.05)',
        'threat-critical': '0 0 20px rgba(239, 68, 68, 0.2)',
        'threat-high': '0 0 20px rgba(249, 115, 22, 0.2)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 2s linear infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        glow: {
          from: { boxShadow: '0 0 5px rgba(6,182,212,0.2)' },
          to: { boxShadow: '0 0 20px rgba(6,182,212,0.6)' },
        },
      },
    },
  },
  plugins: [],
}
