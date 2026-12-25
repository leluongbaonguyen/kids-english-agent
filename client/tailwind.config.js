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
        sans: ['"Plus Jakarta Sans"', '"Nunito"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        heading: ['"Outfit"', '"Nunito"', '"Plus Jakarta Sans"', 'sans-serif'],
        display: ['"Outfit"', '"Nunito"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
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
