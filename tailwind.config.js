/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f4fa',
          100: '#dce6f2',
          200: '#bccfe4',
          300: '#8fadcf',
          400: '#5f89b4',
          500: '#3d6c9c',
          600: '#2e5480',
          700: '#264367',
          800: '#223a55',
          900: '#0f172a',
          950: '#0a1120',
        },
        accent: {
          50: '#f6f2ff',
          100: '#ede4ff',
          200: '#dcc8ff',
          300: '#c39fff',
          400: '#a672fb',
          500: '#8b46f5',
          600: '#7c2ee9',
          700: '#6920cd',
          800: '#581ea7',
          900: '#481e86',
          950: '#2c0b57',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.06), 0 8px 24px -8px rgba(15, 23, 42, 0.12)',
        'card-hover': '0 2px 4px rgba(15, 23, 42, 0.08), 0 16px 40px -12px rgba(124, 46, 233, 0.25)',
      },
    },
  },
  plugins: [],
};
