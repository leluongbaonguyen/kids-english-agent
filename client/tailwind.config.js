/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "!./src/constants/hskExamsDatabase.js",
    "!./src/constants/vocabFunnyExamples.js",
    "!./src/constants/chineseDict/**",
    "!./src/constants/universal2000*.js",
    "!./src/data/videoLessonsDatabase.js",
  ],
  theme: {
    extend: {
      screens: {
        xs: '420px',
      },
      fontFamily: {
        sans: ['var(--font-body)', '"Be Vietnam Pro"', '"Lexend"', '"Noto Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        heading: ['var(--font-heading)', '"Bricolage Grotesque"', '"Be Vietnam Pro"', '"Noto Sans"', 'sans-serif'],
        display: ['var(--font-display)', '"Bricolage Grotesque"', '"Be Vietnam Pro"', '"Noto Sans"', 'sans-serif'],
        serif: ['var(--font-luxury-serif)', '"Playfair Display"', '"Lora"', '"Noto Serif"', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      spacing: {
        13: '3.25rem',
        15: '3.75rem',
        18: '4.5rem',
        22: '5.5rem',
      },
      scale: {
        108: '1.08',
      },
      opacity: {
        88: '0.88',
        92: '0.92',
        96: '0.96',
        98: '0.98',
      },
    },
  },
  plugins: [],
};
