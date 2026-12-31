/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        carbon: '#111111',
        obsidian: '#08090B',
        pearl: '#F5F3EF',
        champagne: '#C9A76B',
        'warm-gold': '#E8D5B5',
        slate: '#344453',
        navy: '#101722',
      },
      fontFamily: {
        sans: [
          '"SF Pro Display"',
          '"Segoe UI"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
        serif: [
          '"Iowan Old Style"',
          '"Palatino Linotype"',
          '"Book Antiqua"',
          'Didot',
          '"Bodoni MT"',
          'Georgia',
          'serif',
        ],
        display: [
          '"SF Pro Display"',
          '"Segoe UI"',
          '-apple-system',
          '"Helvetica Neue"',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
