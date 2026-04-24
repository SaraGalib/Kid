/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fredoka One"', 'cursive'],
        body: ['Nunito', 'sans-serif'],
      },
      colors: {
        sky: '#4FC3F7',
        lime: '#AED581',
        coral: '#FF8A65',
        violet: '#CE93D8',
        mint: '#80CBC4',
        sun: '#FFD54F',
        navy: '#1A1F4B',
      },
    },
  },
  plugins: [],
};
