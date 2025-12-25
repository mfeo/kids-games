/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#FF7A59',
        accent: '#FFD166',
        success: '#06D6A0',
        danger: '#EF476F'
      }
    }
  },
  plugins: []
};
