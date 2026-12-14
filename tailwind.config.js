/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#17243A',
        accent: '#4F6BED',
        canvas: '#F7F9FC',
      },
      fontFamily: {
        sans: ['Inter', 'DM Sans', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 10px rgba(28, 46, 79, 0.045)',
      },
    },
  },
  plugins: [],
}
