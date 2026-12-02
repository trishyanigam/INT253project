/** BEYOND design tokens — warm, cinematic, editorial. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cream: {
          50:  '#FBF7EF',
          100: '#F6EFE0',
          200: '#EEE3CA',
        },
        sand:   { DEFAULT: '#E6D3B3', dark: '#C9B590' },
        olive:  { DEFAULT: '#6C7A4B', dark: '#4A5733', light: '#9AA873' },
        earth:  { DEFAULT: '#8B5E3C', dark: '#5E3F28' },
        char:   { DEFAULT: '#2A2825', soft: '#4A4742' },
        off:    '#FAF7F2',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans:    ['Inter', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        tightish: '-0.02em',
      },
      boxShadow: {
        pill: '0 10px 40px -10px rgba(42,40,37,0.25)',
        soft: '0 1px 3px rgba(0,0,0,0.05), 0 20px 60px -30px rgba(42,40,37,0.25)',
      },
      backdropBlur: { xs: '2px' },
      transitionTimingFunction: {
        'out-soft': 'cubic-bezier(.22,.9,.3,1)',
      },
    },
  },
  plugins: [],
}
