/** @type {import('tailwindcss').Config} */
const brandRed = {
  50: '#fff1f2',
  100: '#ffe4e6',
  200: '#fecdd3',
  300: '#fda4af',
  400: '#fb7185',
  450: '#f87171',
  500: '#f43f5e',
  550: '#ef4444',
  600: '#dc2626',
  650: '#b91c1c',
  700: '#991b1b',
  800: '#7f1d1d',
  900: '#641220',
};

module.exports = {
  content: ["./src/**/*.{html,js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        blue: brandRed,
        indigo: brandRed,
        sky: brandRed,
        purple: brandRed,
        pink: brandRed,
        rose: brandRed,
        fuchsia: brandRed,
        emerald: brandRed,
        teal: brandRed,
        amber: brandRed,
        yellow: brandRed,
        red: brandRed,
        slate: {
          150: '#e2e8f0',
          205: '#e2e8f0',
          250: '#cbd5e1',
          350: '#94a3b8',
          450: '#64748b',
          550: '#475569',
          650: '#334155',
          750: '#1e293b',
          805: '#0f172a',
          850: '#0f172a',
          955: '#020617',
        }
      }
    },
  },
  plugins: [],
}