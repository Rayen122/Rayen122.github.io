/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0C0C0C',
        mist: '#D7E2EA',
        violet: '#9C4FE2',
        // Violet lightened until small text passes AA on ink.
        'violet-light': '#B983EE',
        'violet-deep': '#362577',
      },
      fontFamily: {
        sans: ['Hanken Grotesk', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
