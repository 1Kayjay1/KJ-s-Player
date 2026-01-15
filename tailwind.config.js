/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        accent: 'var(--accent-color)',
        'accent-hover': 'var(--accent-hover)',
        background: '#141414',
        'card-bg': '#1f1f1f',
        'card-hover': '#2a2a2a',
      },
    },
  },
  plugins: [],
}
