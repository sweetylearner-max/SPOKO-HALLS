/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { crypt: '#101014', slab: '#17171d', ember: '#d19a3d', blood: '#8e1b1b', bone: '#e8e0d0', ash: '#8c8a94' },
      fontFamily: { display: ['Cinzel', 'serif'], body: ['"Cormorant Garamond"', 'Georgia', 'serif'] },
    },
  },
  plugins: [],
}
