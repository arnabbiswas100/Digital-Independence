/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'bg-deep': '#020b18',
        'bg-card': '#061524',
        cyan: '#00f5ff',
        green: '#00ff88',
        pink: '#ff0090',
        purple: '#bf00ff',
        orange: '#ff6600',
        yellow: '#ffe600',
        red: '#ff3355',
      },
      fontFamily: {
        orbitron: ['Orbitron', 'monospace'],
        mono: ['Share Tech Mono', 'monospace'],
        exo: ['Exo 2', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
