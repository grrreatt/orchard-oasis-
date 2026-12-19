/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#F3E9D8',
        terra: '#BC5A33',
        terrad: '#A04A27',
        paper: '#F4EADB',
        card: '#FBF5EA',
        sand: '#EADCC8',
        bark: '#2A1F18',
        ink: '#5C4A3E',
        muted: '#7A6657',
        cocoa: '#1a130f',
        cocoa2: '#2a1f18',
        forest: '#3b4a35',
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'serif'],
      },
    },
  },
  plugins: [],
};
